import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, IconButton, Tooltip, Typography, TextField } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { copySpaceId } from "../../utils/copySpaceId";
import axiosConfig from "../../utils/axiosConfig";
import { fonts } from "../../theme";

const REGION_NAMES = { eu: "Europe", us: "US" };

const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// One row in the spaces list. Rename and delete happen inline in the row.
export default function SpaceCard({ item, loggedInUser, dispatch, notify }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("view"); // "view" | "rename" | "confirmDelete"
  const [spaceName, setSpaceName] = useState(item.spaceName);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await axiosConfig.delete(`/spaces/${item.spaceId}`, {
        headers: { Authorization: `Bearer ${loggedInUser.token}` },
      });
      dispatch({ type: "setSpaces", payload: res.data });
      notify("success", `Deleted "${item.spaceName}"`);
    } catch {
      notify("error", "Couldn't delete the space", "Please try again.");
      setBusy(false);
      setMode("view");
    }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    const name = spaceName.trim();
    if (!name || name === item.spaceName) return setMode("view");
    setBusy(true);
    try {
      const res = await axiosConfig.put(`/spaces/${item.spaceId}`, {
        field: "name",
        name,
      });
      dispatch({ type: "setSpaces", payload: res.data });
      notify("success", `Renamed to "${name}"`);
      setMode("view");
    } catch {
      notify("error", "Couldn't rename the space", "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const goToSpace = () =>
    navigate(`/space/${item.spaceId}`, {
      state: {
        spaceId: item.spaceId,
        name: loggedInUser.user.name,
        email: loggedInUser.user.email,
      },
    });

  const handleCopy = () => {
    const { message } = copySpaceId(item.spaceId);
    notify("success", message.title, message.data);
  };

  return (
    <Box
      component="li"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" },
        alignItems: "center",
        gap: 2,
        px: { xs: 2, sm: 3 },
        py: 2,
        "& + &": { borderTop: 1, borderColor: "divider" },
        backgroundColor: mode === "confirmDelete" ? "rgba(255, 122, 138, 0.07)" : "transparent",
      }}
    >
      {mode === "rename" ? (
        <Box component="form" onSubmit={handleRename} sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <TextField
            autoFocus
            size="small"
            label="Space name"
            value={spaceName}
            onChange={(e) => setSpaceName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setMode("view")}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <Button type="submit" variant="contained" disabled={busy || !spaceName.trim()}>
            Save
          </Button>
          <Button
            color="inherit"
            onClick={() => {
              setSpaceName(item.spaceName);
              setMode("view");
            }}
          >
            Cancel
          </Button>
        </Box>
      ) : (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            sx={{ fontWeight: 600, fontSize: "1.1rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {item.spaceName}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.25, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <span>Created {dateFormat.format(new Date(item.createdAt))}</span>
            <span title="Where this space's live editing is hosted">
              {REGION_NAMES[item.region] || REGION_NAMES.eu}
            </span>
            <Box
              component="span"
              sx={{ fontFamily: fonts.code, fontSize: "0.8rem", opacity: 0.85 }}
              title={item.spaceId}
            >
              {item.spaceId.slice(0, 8)}
            </Box>
          </Typography>
        </Box>
      )}

      {mode === "confirmDelete" ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="body2" sx={{ mr: 1 }}>
            Delete this space and its code?
          </Typography>
          <Button variant="contained" color="error" onClick={handleDelete} disabled={busy}>
            Delete
          </Button>
          <Button color="inherit" onClick={() => setMode("view")} disabled={busy}>
            Cancel
          </Button>
        </Box>
      ) : (
        mode === "view" && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Tooltip title="Copy invite ID">
              <IconButton onClick={handleCopy} aria-label={`Copy invite ID for ${item.spaceName}`}>
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Rename">
              <IconButton onClick={() => setMode("rename")} aria-label={`Rename ${item.spaceName}`}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton
                onClick={() => setMode("confirmDelete")}
                aria-label={`Delete ${item.spaceName}`}
                sx={{ "&:hover": { color: "error.main" } }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Button variant="contained" onClick={goToSpace} sx={{ ml: 1 }}>
              Open
            </Button>
          </Box>
        )
      )}
    </Box>
  );
}
