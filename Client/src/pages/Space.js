import { useEffect, useState } from "react";
import { Navigate, useLocation, useParams, Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { keyframes } from "@mui/system";
import { useDispatch, useSelector } from "react-redux";
import { useAxios } from "../hooks/useAxios";
import SpaceHeader from "../components/space/SpaceHeader";
import CodeArea from "../components/space/CodeArea";
import BrandMark from "../components/common/BrandMark";
import useAuth from "../hooks/useAuth";
import useLocalStorage from "../hooks/useLocalStorage";
import useCollab from "../hooks/useCollab";
import { getSocket } from "../socket";
import { SpaceSocketContext } from "../context/SpaceSocketContext";
import ACTIONS from "../utils/Actions";
import { DEFAULT_REGION } from "../utils/serverUrl";

// Who is joining: from the page that navigated here, or the logged-in user.
// Someone opening a shared link without either is sent home to enter a name.
function Space() {
  const { auth } = useAuth();
  const location = useLocation();
  const { spaceId } = useParams();

  const identity = location.state?.name
    ? { name: location.state.name, email: location.state.email ?? null }
    : auth
    ? { name: auth.user.name, email: auth.user.email }
    : null;

  if (!identity) {
    return <Navigate to={`/?space=${encodeURIComponent(spaceId)}`} replace />;
  }
  return <SpaceRoom spaceId={spaceId} identity={identity} />;
}

const pulse = keyframes`50% { opacity: 0.45; transform: scale(0.96); }`;

function SpaceStatus({ title, text, action }) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 1.5,
        px: 3,
      }}
    >
      <BrandMark
        size={64}
        sx={action ? { mb: 2 } : { mb: 2, animation: `${pulse} 1.8s ease-in-out infinite` }}
      />
      <Typography variant="h3" component="h1" role="status">
        {title}
      </Typography>
      {text && <Typography sx={{ color: "text.secondary", maxWidth: "42ch" }}>{text}</Typography>}
      {action}
    </Box>
  );
}

// Loads the space's details (from the nearest server), including which
// region's server hosts its live editing.
function SpaceRoom({ spaceId, identity }) {
  const { auth } = useAuth();
  const dispatch = useDispatch();
  const spaceName = useSelector((s) => s.spaceReducer.spaceName);
  const theme = useSelector((s) => s.spaceReducer.theme);
  const [region, setRegion] = useState(null);
  const [slow, setSlow] = useState(false);
  // eslint-disable-next-line
  const [localUser, setLocalUser] = useLocalStorage("user", null);

  const { response, error } = useAxios({ method: "GET", url: `/spaces/${spaceId}` });

  useEffect(() => {
    document.title = spaceName ? `${spaceName} | CodEXE` : "Opening space… | CodEXE";
  }, [spaceName]);

  // The free server sleeps when idle; say so if the first load is slow.
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    dispatch({ type: "updateTheme", payload: localUser?.user?.theme || theme });
    if (response === undefined) return;

    const { spaceName, spaceData } = response.data;
    dispatch({ type: "updateSpaceName", payload: spaceName });
    dispatch({ type: "updateSpaceData", payload: spaceData });
    dispatch({ type: "updateCurrentData", payload: spaceData[0] });
    dispatch({ type: "updateLanguage", payload: spaceData[0].fileLang });
    setRegion(response.data.region || DEFAULT_REGION);
    // eslint-disable-next-line
  }, [response]);

  if (error !== undefined) {
    return (
      <SpaceStatus
        title="This space couldn't be opened"
        text={
          error?.response
            ? "The invite ID may be wrong, or the space was deleted."
            : "Couldn't reach the server. Check your connection and try again."
        }
        action={<BackButton auth={auth} />}
      />
    );
  }

  const opening = (
    <SpaceStatus
      title="Opening space…"
      text={slow ? "The server is waking up after being idle. This can take up to a minute." : null}
    />
  );

  if (!region) return opening;
  return (
    <LiveSpace
      spaceId={spaceId}
      identity={identity}
      region={region}
      auth={auth}
      opening={opening}
    />
  );
}

function BackButton({ auth }) {
  return (
    <Button component={RouterLink} to={auth ? "/dashboard" : "/"} variant="contained" sx={{ mt: 2 }}>
      {auth ? "Back to your spaces" : "Back to home"}
    </Button>
  );
}

// Live editing over the socket of the space's own region, so everyone in the
// space shares one document wherever they are.
function LiveSpace({ spaceId, identity, region, auth, opening }) {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.spaceReducer);
  const socket = getSocket(region);
  // Declared before the socket effect: its cleanup then runs while the socket
  // is still connected, and it re-joins on every (re)connect.
  const { status, session: collab } = useCollab(socket, spaceId, identity.name);

  useEffect(() => {
    // Join on every (re)connect: the server only counts connected people.
    const onConnect = () =>
      socket.emit(ACTIONS.JOIN, { spaceId, name: identity.name, email: identity.email });
    socket.on("connect", onConnect);
    socket.connect();

    const onUsers = (activeUsers) =>
      dispatch({ type: "updateActiveUsers", payload: activeUsers });
    const onMeta = ({ fileLang, fileName }) => {
      dispatch({ type: "patchCurrentData", payload: { fileLang, fileName } });
      dispatch({ type: "updateLanguage", payload: fileLang });
    };
    const onLeft = ({ activeUsers }) =>
      dispatch({ type: "updateActiveUsers", payload: activeUsers });

    socket.on(ACTIONS.JOINED, onUsers);
    socket.on(ACTIONS.SYNC_FILE_METADATA, onMeta);
    socket.on(ACTIONS.LEFT, onLeft);

    return () => {
      socket.off("connect", onConnect);
      socket.off(ACTIONS.JOINED, onUsers);
      socket.off(ACTIONS.SYNC_FILE_METADATA, onMeta);
      socket.off(ACTIONS.LEFT, onLeft);
      socket.disconnect();
    };
    // eslint-disable-next-line
  }, [socket, spaceId]);

  // The live text may be newer than MongoDB's; mirror it into what Save sends.
  useEffect(() => {
    if (collab) {
      dispatch({ type: "patchCurrentData", payload: { fileData: collab.ytext.toString() } });
    }
    // eslint-disable-next-line
  }, [collab]);

  useEffect(() => {
    if (state.currentData) {
      const ind = state.spaceData.findIndex((item) => item._id === state.currentData._id);
      if (ind === -1) return;
      const newSpaceData = [...state.spaceData];
      newSpaceData[ind] = state.currentData;
      dispatch({ type: "updateSpaceData", payload: newSpaceData });
    }
    // eslint-disable-next-line
  }, [state.currentData]);

  if (status === "wrongRegion") {
    return (
      <SpaceStatus
        title="This space couldn't connect"
        text="Its server didn't accept the connection. Refresh the page to load the latest version of CodEXE."
        action={<BackButton auth={auth} />}
      />
    );
  }

  if (!collab) return opening;

  return (
    <SpaceSocketContext.Provider value={socket}>
      <Box sx={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
        <SpaceHeader loggedInUser={auth} spaceId={spaceId} identity={identity} />
        <CodeArea spaceId={spaceId} collab={collab} />
      </Box>
    </SpaceSocketContext.Provider>
  );
}

export default Space;
