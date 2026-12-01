import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { v4 as uuidv4 } from "uuid";
import axiosConfig from "../../utils/axiosConfig";
import { copySpaceId } from "../../utils/copySpaceId";
import { nearestRegion } from "../../utils/serverUrl";
import { serverErrorText } from "../common/Toast";
import { fonts } from "../../theme";

export default function CreateSpace({ open, loggedInUser, dispatch, notify }) {
  const [spaceId, setSpaceId] = useState("");
  const [spaceName, setSpaceName] = useState("");
  const [loading, setLoading] = useState(false);

  // Each time the dialog opens, start fresh with a new invite ID.
  useEffect(() => {
    if (open) {
      setSpaceId(uuidv4());
      setSpaceName("");
    }
  }, [open]);

  const close = () => dispatch({ type: "closeDialog" });

  const handleCreate = async (e) => {
    e.preventDefault();
    const name = spaceName.trim();
    if (!name || loading) return;
    setLoading(true);
    try {
      // The space lives on the creator's nearest server; everyone who opens it
      // later connects there, so they share one live document.
      const region = await nearestRegion();
      const res = await axiosConfig.post(
        "/spaces",
        { spaceId, spaceName: name, region },
        { headers: { Authorization: `Bearer ${loggedInUser.token}` } }
      );
      dispatch({ type: "setSpaces", payload: res.data });
      close();
      notify("success", `Created "${name}"`, "Copy its invite ID from the list to share it.");
    } catch (err) {
      notify("error", "Couldn't create the space", serverErrorText(err, "Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const { message } = copySpaceId(spaceId);
    notify("success", message.title, message.data);
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <Box component="form" onSubmit={handleCreate} noValidate>
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.35rem", pb: 0.5 }}>
          New space
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "text.secondary", mb: 3 }}>
            Everyone with the invite ID can open and edit this space.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label="Space name"
            placeholder="e.g. Interview prep"
            value={spaceName}
            onChange={(e) => setSpaceName(e.target.value)}
          />
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 3, mb: 0.75 }}>
            Invite ID
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              pl: 1.5,
              py: 0.5,
              borderRadius: 1,
              border: 1,
              borderColor: "divider",
              backgroundColor: "background.default",
            }}
          >
            <Typography sx={{ fontFamily: fonts.code, fontSize: "0.82rem", overflow: "hidden", textOverflow: "ellipsis" }}>
              {spaceId}
            </Typography>
            <Tooltip title="Copy invite ID">
              <IconButton onClick={handleCopy} aria-label="Copy invite ID">
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button color="inherit" onClick={close}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            variant="contained"
            loading={loading}
            disabled={!spaceName.trim()}
          >
            Create space
          </LoadingButton>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
