import React, { useState, useEffect, useReducer, useCallback } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import { useNavigate } from "react-router-dom";
import UserSpaces from "../components/Dashboard/UserSpaces";
import UserSettings from "../components/Dashboard/UserSettings";
import UserMenu from "../components/Dashboard/UserMenu";
import TopBar from "../components/common/TopBar";
import ColorModeToggle from "../components/common/ColorModeToggle";
import Toast from "../components/common/Toast";
import { useAxios } from "../hooks/useAxios";
import useAuth from "../hooks/useAuth";
import useLocalStorage from "../hooks/useLocalStorage";

const initialState = {
  tab: 0,
  spaces: undefined, // undefined while loading
  dialog: null, // "create" | "join" | null
};

function reducer(state, action) {
  switch (action.type) {
    case "setTab":
      return { ...state, tab: action.payload };
    case "setSpaces":
      return { ...state, spaces: action.payload };
    case "openDialog":
      return { ...state, dialog: action.payload };
    case "closeDialog":
      return { ...state, dialog: null };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function Dashboard() {
  const { auth, setAuth } = useAuth();
  const [localUser, setLocalUser] = useLocalStorage("user", null);
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [toast, setToast] = useState(null);
  const { response, error: responseError } = useAxios({
    method: "GET",
    url: "/spaces",
    headers: { Authorization: `Bearer ${auth.token}` },
  });

  const notify = useCallback(
    (severity, title, text) => setToast({ severity, title, text }),
    []
  );

  useEffect(() => {
    document.title = "Your spaces | CodEXE";
  }, []);

  useEffect(() => {
    if (!localUser) setLocalUser(auth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localUser]);

  useEffect(() => {
    if (responseError !== undefined) {
      dispatch({ type: "setSpaces", payload: [] });
      notify("error", "Couldn't load your spaces", "Refresh the page to try again.");
      return;
    }
    if (response !== undefined) {
      dispatch({ type: "setSpaces", payload: response.data });
    }
  }, [response, responseError, notify]);

  const handleLogout = () => {
    setAuth(null);
    localStorage.setItem("user", null);
    navigate("/", { replace: true });
  };

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        <TopBar to="/dashboard">
          <ColorModeToggle />
          <UserMenu user={auth.user} onLogout={handleLogout} />
        </TopBar>
        <Tabs
          value={state.tab}
          onChange={(_, value) => dispatch({ type: "setTab", payload: value })}
          sx={{ px: { xs: 1, md: 3 }, minHeight: 44, "& .MuiTab-root": { minHeight: 44 } }}
        >
          <Tab label="Spaces" id="tab-0" aria-controls="tabpanel-0" />
          <Tab label="Settings" id="tab-1" aria-controls="tabpanel-1" />
        </Tabs>
      </Box>

      <Box
        component="main"
        role="tabpanel"
        id={`tabpanel-${state.tab}`}
        aria-labelledby={`tab-${state.tab}`}
        sx={{
          flex: 1,
          width: "100%",
          maxWidth: 1080,
          mx: "auto",
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 5 },
        }}
      >
        {state.tab === 0 ? (
          <UserSpaces
            loggedInUser={auth}
            spaces={state.spaces}
            dialog={state.dialog}
            dispatch={dispatch}
            notify={notify}
          />
        ) : (
          <UserSettings loggedInUser={auth} setLoggedInUser={setAuth} notify={notify} />
        )}
      </Box>
    </Box>
  );
}

export default Dashboard;
