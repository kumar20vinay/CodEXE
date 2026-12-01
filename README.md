# CodEXE

**Live app:** https://cod-exe-client.vercel.app  
**API servers:** https://codexe-server-eu.onrender.com (Frankfurt), https://codexe-server.onrender.com (Oregon)

### Introduction
Introducing **CodEXE**, an online code collaboration platform. Multiple users can work in the same space and see each other's edits live. With an intuitive interface and a robust backend, it makes coding together smooth and efficient.

### Features
1. **JWT Authentication:**
   Users sign in with JSON Web Tokens (JWTs), a secure way to authorize requests and exchange data.

2. **Real-time Updates:**
   Code edits sync live to everyone in the same space.

3. **Responsive Web Design:**
   The app adapts to different screen sizes and devices, and supports light and dark themes.

4. **Private Space:**
   Every user gets their own dashboard showing the spaces they created and the ones they have joined.

5. **Registration Not Compulsory:**
   Anyone with an invitation ID can join a space without registering.

6. **Run Code:**
   Press **Run** (or Ctrl/⌘+Enter) to compile and run the file, with your own input (stdin). Everyone in the space sees who ran it and the output. Code runs on the computer of whoever pressed Run, inside the browser, so there is no server queue and nobody's code can reach the server:
   - **JavaScript:** a Web Worker. `readline()` / `prompt()` and `require("fs").readFileSync(0)` read the input.
   - **Python:** [Pyodide](https://pyodide.org) (CPython in WebAssembly). Packages it ships, such as numpy, load on import.
   - **C++:** [YoWASP Clang](https://github.com/YoWASP/clang) compiles to WebAssembly (C++20, `-O2`, `<bits/stdc++.h>` available). Exceptions are not supported: a `throw` ends the program.
   - **Java:** OpenJDK's `javac` plus [TeaVM](https://teavm.org), in `Client/public/runners/teavm/`. TeaVM supports most of the standard library, not all of it.

   The first run of a language downloads its toolchain once (Python about 6 MB, Java about 7 MB, C++ about 20 MB); after that the browser cache serves it. A program may run for 10 seconds, and output is capped at 64 KB.

### Future Development
1. **Chat and Voice Call Integration:**
   A chat sidebar and voice calls, so collaborators can talk while they code.

2. **Local File Download:**
   Download the code file without copying and pasting it.

### Technologies
- Database: MongoDB (Atlas)
- Backend: Express.js & Node.js
- Frontend: React.js with Material UI
- Real-time messages: Socket.io
- Code Editor: CodeMirror
- Hosting: Vercel (client), Render (server)

### Project Structure
```
CodEXE/
├── Client/        React app (Create React App)
│   └── public/runners/   Web Workers that compile and run code in the browser
├── Server/        Express + Socket.io API
└── render.yaml    Render deployment config for the server
```

### Run Locally
You need Node.js 18+ and a MongoDB connection string (e.g. a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

1. Clone the repo
    ```
    git clone https://github.com/kumar20vinay/CodEXE.git
    cd CodEXE
    ```

2. Set up the server (in one terminal)
    ```
    cd Server
    npm install
    ```
    Create `Server/.env`:
    ```
    MONGO_SERVER_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>
    JWT_SECRET=<any long random string, e.g. from: openssl rand -hex 64>
    CLIENT_URL=http://localhost:3000
    PORT=5000
    ```
    Start it:
    ```
    npm run server:dev
    ```
    You should see `Server listening on port 5000` and `MongoDB Connected`.

3. Set up the client (in a second terminal)
    ```
    cd Client
    npm install
    npm start
    ```
    The app opens at http://localhost:3000 and talks to the server at `http://localhost:5000` by default. To use a different server, create `Client/.env` with:
    ```
    REACT_APP_SERVER_URL=http://localhost:5000
    ```

### Environment Variables

| Where | Variable | Purpose |
|---|---|---|
| Server | `MONGO_SERVER_URI` | MongoDB connection string |
| Server | `JWT_SECRET` | Secret used to sign login tokens |
| Server | `CLIENT_URL` | Client origin(s) allowed by CORS and Socket.io, comma-separated (default: `https://cod-exe-client.vercel.app`). Vercel preview deployments of `cod-exe-client` are always allowed. |
| Server | `REGION` | `eu` or `us`: which spaces this server hosts live editing for. Leave unset with a single server. |
| Server | `PORT` | Server port (default: `5000`; set automatically on Render) |
| Client | `REACT_APP_SERVER_URL_EU`, `REACT_APP_SERVER_URL_US` | Server URL for each region. Unset regions fall back to `REACT_APP_SERVER_URL`. |
| Client | `REACT_APP_SERVER_URL` | Single-server URL (default: `http://localhost:5000`) |

Never commit `.env` files; they are in `.gitignore`.

### Deployment
**Server → Render.** The server needs a long-running process for WebSockets, so it runs on Render, not Vercel.
- In Render, choose **New → Blueprint**, select this repo and the `main` branch. `render.yaml` configures the service (root `Server`, build `npm ci`, start `node server.js`).
- Enter `MONGO_SERVER_URI` when prompted. `JWT_SECRET` is generated automatically.
- In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` (Render has no fixed IPs).
- The free plan sleeps after ~15 minutes of inactivity, so the first request afterwards takes 30–60 seconds.

**Two regions.** Each space is hosted in one region (`eu` or `us`), chosen when it is created: the region whose server answers the creator first. Everyone who opens a space connects to its region's server for live editing, so collaborators always share one document. Other API calls go to the nearest server. Both servers must use the same `MONGO_SERVER_URI` and `JWT_SECRET`, and each sets its own `REGION`. Spaces created before regions existed are `eu`.

**Client → Vercel.**
- Root Directory: `Client` (Create React App preset).
- Environment variables: `REACT_APP_SERVER_URL_EU=https://codexe-server-eu.onrender.com` and `REACT_APP_SERVER_URL_US=https://codexe-server.onrender.com`. They are baked in at build time, so redeploy after changing them.
- Vercel builds with `CI=true`, so ESLint warnings (e.g. unused imports) fail the build. Run `CI=true npm run build` locally to check before pushing.

Thank You!
