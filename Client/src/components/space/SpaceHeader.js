import React, { useEffect, useState, useCallback } from "react";
import { Box, Button, IconButton, TextField, Tooltip, Typography } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axiosConfig from "../../utils/axiosConfig";
import { copySpaceId } from "../../utils/copySpaceId";
import { useSpaceSocket } from "../../context/SpaceSocketContext";
import ACTIONS from "../../utils/Actions";
import ActiveUsers from "./ActiveUsers";
import BrandMark from "../common/BrandMark";
import ColorModeToggle from "../common/ColorModeToggle";
import Toast from "../common/Toast";

function FileName({ canEdit, spaceId }) {
  const dispatch = useDispatch();
  const socket = useSpaceSocket();
  const currentData = useSelector((s) => s.spaceReducer.currentData);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const start = () => {
    setDraft(currentData?.fileName || "");
    setEditing(true);
  };

  const commit = (e) => {
    e.preventDefault();
    const fileName = draft.trim();
    if (fileName && fileName !== currentData?.fileName) {
      socket.emit(ACTIONS.FILE_METADATA_CHANGE, {
        spaceId,
        fileLang: currentData?.fileLang,
        fileName,
      });
      dispatch({ type: "patchCurrentData", payload: { fileName } });
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <Box component="form" onSubmit={commit} sx={{ display: "flex" }}>
        <TextField
          autoFocus
          size="small"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          inputProps={{ "aria-label": "File name", style: { paddingBlock: 4 } }}
          sx={{ width: 180 }}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
      <Typography sx={{ color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {currentData?.fileName}
      </Typography>
      {canEdit && (
        <Tooltip title="Rename file">
          <IconButton size="small" onClick={start} aria-label="Rename file" sx={{ ml: 0.25 }}>
            <EditOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

function SpaceHeader({ loggedInUser, spaceId, identity }) {
  const navigate = useNavigate();
  const state = useSelector((state) => state.spaceReducer);
  const dispatch = useDispatch();
  const socket = useSpaceSocket();
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await axiosConfig.put(`/spaces/${spaceId}`, { spaceData: state.spaceData });
      setToast({ severity: "success", title: "Saved" });
    } catch {
      setToast({
        severity: "error",
        title: "Couldn't save",
        text: "Your changes are still here. Try again in a moment.",
      });
    } finally {
      setSaving(false);
    }
  }, [spaceId, state.spaceData]);

  // Cmd/Ctrl+S saves, as in any editor.
  useEffect(() => {
    if (!loggedInUser) return;
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loggedInUser, handleSave]);

  const handleCopy = () => {
    const { message } = copySpaceId(spaceId);
    setToast({ severity: "success", title: message.title, text: message.data });
  };

  const handleLeave = () => {
    socket.emit(ACTIONS.LEAVE, { spaceId, name: identity.name, email: identity.email });
    dispatch({ type: "resetSpaceState" });
    navigate(loggedInUser ? "/dashboard" : "/");
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 1, md: 2 },
          px: { xs: 1.5, md: 2.5 },
          height: 56,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        <Box
          component={RouterLink}
          to={loggedInUser ? "/dashboard" : "/"}
          onClick={(e) => {
            e.preventDefault();
            handleLeave();
          }}
          aria-label="Leave space and go back"
          sx={{ display: "flex", borderRadius: 1 }}
        >
          <BrandMark size={30} />
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0, flex: 1 }}>
          <Typography
            component="h1"
            sx={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {state.spaceName}
          </Typography>
          <Typography aria-hidden sx={{ color: "divider", display: { xs: "none", sm: "block" } }}>
            /
          </Typography>
          <Box sx={{ display: { xs: "none", sm: "flex" }, minWidth: 0 }}>
            <FileName canEdit={Boolean(loggedInUser)} spaceId={spaceId} />
          </Box>
        </Box>

        <ActiveUsers activeUsers={state.activeUsers} />

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Tooltip title="Copy invite ID">
            <Button
              color="inherit"
              onClick={handleCopy}
              startIcon={<ContentCopyIcon fontSize="small" />}
              aria-label="Copy invite ID"
              sx={{
                minWidth: 0,
                px: { xs: 1, md: 1.75 },
                "& .MuiButton-startIcon": { mr: { xs: 0, md: 1 } },
              }}
            >
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
                Invite
              </Box>
            </Button>
          </Tooltip>
          {loggedInUser && (
            <Tooltip title="Save (Ctrl+S / ⌘S)">
              <LoadingButton variant="outlined" color="inherit" onClick={handleSave} loading={saving}>
                Save
              </LoadingButton>
            </Tooltip>
          )}
          <ColorModeToggle />
          <Button variant="contained" onClick={handleLeave} sx={{ ml: 0.5 }}>
            Leave
          </Button>
        </Box>
      </Box>
    </>
  );
}

export default SpaceHeader;
