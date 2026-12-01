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
import { socket } from "../socket";
import ACTIONS from "../utils/Actions";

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

function SpaceRoom({ spaceId, identity }) {
  const { auth } = useAuth();
  const dispatch = useDispatch();
  const state = useSelector((state) => state.spaceReducer);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  // eslint-disable-next-line
  const [localUser, setLocalUser] = useLocalStorage("user", null);

  const { response, error } = useAxios({ method: "GET", url: `/spaces/${spaceId}` });
  const collab = useCollab(spaceId, identity.name);

  useEffect(() => {
    document.title = state.spaceName ? `${state.spaceName} | CodEXE` : "Opening space… | CodEXE";
  }, [state.spaceName]);

  // The free server sleeps when idle; say so if the first load is slow.
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    socket.connect();
    socket.emit(ACTIONS.JOIN, { spaceId, name: identity.name, email: identity.email });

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
      socket.off(ACTIONS.JOINED, onUsers);
      socket.off(ACTIONS.SYNC_FILE_METADATA, onMeta);
      socket.off(ACTIONS.LEFT, onLeft);
      socket.disconnect();
    };
    // eslint-disable-next-line
  }, [spaceId]);

  useEffect(() => {
    dispatch({
      type: "updateTheme",
      payload: localUser?.user?.theme || state.theme,
    });
    if (response === undefined) return;

    const { spaceName, spaceData, activeUsers } = response.data;
    dispatch({ type: "updateSpaceName", payload: spaceName });
    dispatch({ type: "updateSpaceData", payload: spaceData });
    dispatch({ type: "updateActiveUsers", payload: activeUsers });
    dispatch({ type: "updateCurrentData", payload: spaceData[0] });
    dispatch({ type: "updateLanguage", payload: spaceData[0].fileLang });
    setLoaded(true);
    // eslint-disable-next-line
  }, [response]);

  useEffect(() => {
    if (loaded && collab) {
      dispatch({ type: "patchCurrentData", payload: { fileData: collab.ytext.toString() } });
    }
    // eslint-disable-next-line
  }, [loaded, collab]);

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

  if (error !== undefined) {
    return (
      <SpaceStatus
        title="This space couldn't be opened"
        text={
          error?.response
            ? "The invite ID may be wrong, or the space was deleted."
            : "Couldn't reach the server. Check your connection and try again."
        }
        action={
          <Button
            component={RouterLink}
            to={auth ? "/dashboard" : "/"}
            variant="contained"
            sx={{ mt: 2 }}
          >
            {auth ? "Back to your spaces" : "Back to home"}
          </Button>
        }
      />
    );
  }

  if (!loaded || !collab) {
    return (
      <SpaceStatus
        title="Opening space…"
        text={slow ? "The server is waking up after being idle. This can take up to a minute." : null}
      />
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
      <SpaceHeader loggedInUser={auth} spaceId={spaceId} identity={identity} />
      <CodeArea spaceId={spaceId} collab={collab} />
    </Box>
  );
}

export default Space;
