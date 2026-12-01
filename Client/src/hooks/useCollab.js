import { useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
  removeAwarenessStates,
} from "y-protocols/awareness";
import ACTIONS from "../utils/Actions";
import { userColor } from "../utils/userColor";

const REMOTE = "remote";

// Shared Yjs document for one space, synced through the server.
// Returns { status: "loading" | "ready" | "wrongRegion", session }; session is
// { doc, ytext, awareness, epoch } once the server has sent the document.
// Only changes travel over the socket.
export default function useCollab(socket, spaceId, name) {
  const [session, setSession] = useState(null);
  const [wrongRegion, setWrongRegion] = useState(false);
  const sessionRef = useRef(null);

  useEffect(() => {
    const join = () => socket.emit(ACTIONS.COLLAB_JOIN, { spaceId });

    const start = (epoch, update) => {
      const doc = new Y.Doc();
      Y.applyUpdate(doc, update, REMOTE);
      const awareness = new Awareness(doc);
      const color = userColor(name);
      awareness.setLocalStateField("user", { name, color, colorLight: `${color}33` });

      doc.on("update", (change, origin) => {
        if (origin !== REMOTE) socket.emit(ACTIONS.COLLAB_UPDATE, { spaceId, update: change });
      });
      awareness.on("update", ({ added, updated, removed }, origin) => {
        if (origin === REMOTE) return;
        const clients = added.concat(updated, removed);
        socket.emit(ACTIONS.COLLAB_AWARENESS, {
          spaceId,
          update: encodeAwarenessUpdate(awareness, clients),
        });
      });

      const next = { doc, ytext: doc.getText("code"), awareness, epoch };
      sessionRef.current = next;
      setSession(next);
    };

    const stop = () => {
      const current = sessionRef.current;
      if (!current) return;
      removeAwarenessStates(current.awareness, [current.doc.clientID], "local");
      current.awareness.destroy();
      current.doc.destroy();
      sessionRef.current = null;
    };

    const onInit = ({ epoch, update, stateVector }) => {
      const current = sessionRef.current;
      if (current && current.epoch === epoch) {
        // Reconnected to the same document: merge both ways, keeping any
        // edits made while the connection was down.
        Y.applyUpdate(current.doc, new Uint8Array(update), REMOTE);
        const missing = Y.encodeStateAsUpdate(current.doc, new Uint8Array(stateVector));
        socket.emit(ACTIONS.COLLAB_UPDATE, { spaceId, update: missing });
        return;
      }
      // First load, or the server started a fresh copy: replace ours.
      stop();
      start(epoch, new Uint8Array(update));
    };

    const onUpdate = (update) => {
      const current = sessionRef.current;
      if (current) Y.applyUpdate(current.doc, new Uint8Array(update), REMOTE);
    };

    const onAwareness = (update) => {
      const current = sessionRef.current;
      if (current) applyAwarenessUpdate(current.awareness, new Uint8Array(update), REMOTE);
    };

    // This server doesn't host the space (stale app version or config).
    const onError = () => setWrongRegion(true);

    const onAwarenessQuery = () => {
      const current = sessionRef.current;
      if (!current) return;
      socket.emit(ACTIONS.COLLAB_AWARENESS, {
        spaceId,
        update: encodeAwarenessUpdate(current.awareness, [current.doc.clientID]),
      });
    };

    socket.on(ACTIONS.COLLAB_INIT, onInit);
    socket.on(ACTIONS.COLLAB_UPDATE, onUpdate);
    socket.on(ACTIONS.COLLAB_AWARENESS, onAwareness);
    socket.on(ACTIONS.COLLAB_AWARENESS_QUERY, onAwarenessQuery);
    socket.on(ACTIONS.COLLAB_ERROR, onError);
    // Re-join on every (re)connect: a new socket is not in the room yet.
    socket.on("connect", join);
    if (socket.connected) join();

    return () => {
      socket.off(ACTIONS.COLLAB_INIT, onInit);
      socket.off(ACTIONS.COLLAB_UPDATE, onUpdate);
      socket.off(ACTIONS.COLLAB_AWARENESS, onAwareness);
      socket.off(ACTIONS.COLLAB_AWARENESS_QUERY, onAwarenessQuery);
      socket.off(ACTIONS.COLLAB_ERROR, onError);
      socket.off("connect", join);
      stop();
      setSession(null);
    };
  }, [socket, spaceId, name]);

  return { status: wrongRegion ? "wrongRegion" : session ? "ready" : "loading", session };
}
