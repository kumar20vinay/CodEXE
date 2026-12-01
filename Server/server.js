const express = require("express");
const cors = require("cors");
const moment = require("moment");
const simpleGit = require("simple-git");
const colors = require("colors");
const socketio = require("socket.io");
const ACTIONS = require("./Actions");
const dotenv = require("dotenv").config();
const http = require("http");
const errorHandler = require("./middleware/errorMiddleware");
const connectDB = require("./config/db");
const Space = require("./models/spaceSchema");
const { attachCollab } = require("./collab");
connectDB();

const port = process.env.PORT || 5000;
// Browser origins allowed to call the API and open sockets: the production
// client (or a comma-separated CLIENT_URL list) plus this project's Vercel
// preview deployments, e.g. cod-exe-client-git-<branch>-<team>.vercel.app.
const clientOrigins = (process.env.CLIENT_URL || "https://cod-exe-client.vercel.app")
    .split(",")
    .map((origin) => origin.trim());
const previewOrigin = /^https:\/\/cod-exe-client-[a-z0-9-]+-vinay-kumars-projects-f08428fa\.vercel\.app$/;
const allowOrigin = (origin, callback) =>
    callback(null, !origin || clientOrigins.includes(origin) || previewOrigin.test(origin));
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors(
    {
        origin: allowOrigin,
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true
    }
));
app.get("/", (req, res) => res.json({ status: "ok" }));
app.use("/spaces", require("./routes/spaceRoutes"));
app.use("/users", require("./routes/userRoutes"));
app.use(errorHandler);

const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: allowOrigin,
    },
});
// const Date = moment().format();
attachCollab(io);

// Who is in a space is worked out from the sockets connected to it right now,
// not stored, so a refresh or a closed tab can never leave a stale entry.
// One person with several tabs open counts once. All of a space's sockets are
// on its region's server, so this server sees everyone in the space.
async function usersIn(spaceId) {
    const sockets = await io.in(spaceId).fetchSockets();
    const users = new Map();
    for (const s of sockets) {
        const user = s.data.user;
        if (user) users.set(user.email || user.name, user);
    }
    return [...users.values()];
}

io.on("connection", (socket) => {
    console.log(`${socket.id} connected`);

    // User joins to space (sent again after every reconnect)
    socket.on(ACTIONS.JOIN, async({ spaceId, email, name }) => {
        try {
            socket.data.user = { name, email };
            socket.data.spaceId = spaceId;
            socket.join(spaceId);
            io.to(spaceId).emit(ACTIONS.JOINED, await usersIn(spaceId));
        } catch (e) {
            console.log(e);
        }
    });

    const leave = async () => {
        const { spaceId, user } = socket.data;
        if (!spaceId) return;
        socket.data.spaceId = undefined;
        socket.leave(spaceId);
        try {
            socket.broadcast
                .to(spaceId)
                .emit(ACTIONS.LEFT, { activeUsers: await usersIn(spaceId), name: user.name });
        } catch (e) {
            console.log(e);
        }
    };

    // User leaves with the Leave button, or by refreshing / closing the tab
    socket.on(ACTIONS.LEAVE, leave);
    socket.on("disconnect", leave);

    socket.on(
        ACTIONS.FILE_METADATA_CHANGE,
        async({ spaceId, fileLang, fileName }) => {
            const res = await Space.findOne({ spaceId });
            res.spaceData[0].fileLang = fileLang;
            res.spaceData[0].fileName = fileName;
            await res.save();

            socket.broadcast
                .to(spaceId)
                .emit(ACTIONS.SYNC_FILE_METADATA, { fileName, fileLang });
        }
    );
});

// Run a long-lived server locally; on Vercel the exported app is the handler.
if (require.main === module) {
    server.listen(port, () => {
        console.log(`Server listening on port ${port}`);
    });
}

module.exports = app;

// simpleGit().add(["./Action.js"]).commit(Date, { "--date": Date });
