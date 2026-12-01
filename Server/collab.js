const crypto = require("crypto");
const Y = require("yjs");
const ACTIONS = require("./Actions");
const Space = require("./models/spaceSchema");

// Live editing with Yjs. The server keeps one shared document per space,
// seeded from MongoDB when the first person joins. Clients send only their
// changes; the server merges each one and relays it to the rest of the room.
// Cursor/selection state ("awareness") is relayed without being stored.
//
// Each in-memory document has an epoch. A client reconnecting to the same
// epoch merges with it (keeping edits made while offline); a client that sees
// a new epoch replaces its copy, so text is never duplicated.
//
// With more than one server, each space belongs to one region and only that
// region's server hosts its live document; set REGION ("eu" or "us") on each
// server. Joining a space from the wrong server is refused, so a space can
// never be split into two copies that overwrite each other on Save.

const IDLE_MS = 10 * 60 * 1000;
const SERVER_REGION = process.env.REGION; // unset: single-server setup, no check
const docs = new Map(); // spaceId -> Promise<{ doc, epoch, lastActive }>

function loadDoc(spaceId) {
    if (!docs.has(spaceId)) {
        const entry = (async () => {
            const space = await Space.findOne({ spaceId }).select("spaceData region");
            if (!space) throw new Error("No space found with this spaceId!");
            if (SERVER_REGION && space.region !== SERVER_REGION) {
                const err = new Error(`Space is hosted in region "${space.region}"`);
                err.region = space.region;
                throw err;
            }
            const doc = new Y.Doc();
            const text = space.spaceData?.[0]?.fileData || "";
            if (text) doc.getText("code").insert(0, text);
            return { doc, epoch: crypto.randomUUID(), lastActive: Date.now() };
        })();
        entry.catch(() => docs.delete(spaceId));
        docs.set(spaceId, entry);
    }
    return docs.get(spaceId);
}

function attachCollab(io) {
    // Free memory for spaces nobody has used for a while. Their text is in
    // MongoDB as of the last Save, which is where the next session starts.
    setInterval(async () => {
        for (const [spaceId, entry] of docs) {
            const live = await entry.catch(() => null);
            const empty = !io.sockets.adapter.rooms.get(spaceId)?.size;
            if (live && empty && Date.now() - live.lastActive > IDLE_MS) {
                live.doc.destroy();
                docs.delete(spaceId);
            }
        }
    }, 60 * 1000).unref();

    io.on("connection", (socket) => {
        socket.on(ACTIONS.COLLAB_JOIN, async ({ spaceId }) => {
            try {
                const live = await loadDoc(spaceId);
                live.lastActive = Date.now();
                socket.join(spaceId);
                socket.emit(ACTIONS.COLLAB_INIT, {
                    epoch: live.epoch,
                    update: Y.encodeStateAsUpdate(live.doc),
                    stateVector: Y.encodeStateVector(live.doc),
                });
                // Ask everyone already here to share their cursor with the newcomer.
                socket.broadcast.to(spaceId).emit(ACTIONS.COLLAB_AWARENESS_QUERY);
            } catch (e) {
                if (e.region) {
                    socket.emit(ACTIONS.COLLAB_ERROR, { region: e.region });
                } else {
                    console.log(e);
                }
            }
        });

        socket.on(ACTIONS.COLLAB_UPDATE, async ({ spaceId, update }) => {
            try {
                const live = await docs.get(spaceId);
                if (!live) return;
                Y.applyUpdate(live.doc, new Uint8Array(update));
                live.lastActive = Date.now();
                socket.broadcast.to(spaceId).emit(ACTIONS.COLLAB_UPDATE, update);
            } catch (e) {
                console.log(e);
            }
        });

        socket.on(ACTIONS.COLLAB_AWARENESS, ({ spaceId, update }) => {
            socket.broadcast.to(spaceId).emit(ACTIONS.COLLAB_AWARENESS, update);
        });
    });
}

module.exports = { attachCollab };
