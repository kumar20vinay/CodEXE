import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { useNavigate } from "react-router-dom";
import axiosConfig from "../../utils/axiosConfig";
import { serverErrorText } from "../common/Toast";

export default function JoinSpace({ open, loggedInUser, dispatch }) {
  const navigate = useNavigate();
  const [spaceId, setSpaceId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setSpaceId("");
      setError("");
    }
  }, [open]);

  const close = () => dispatch({ type: "closeDialog" });

  const handleJoin = async (e) => {
    e.preventDefault();
    const id = spaceId.trim();
    if (!id || loading) return;
    setLoading(true);
    try {
      await axiosConfig.get(`/spaces/${id}`);
      close();
      navigate(`/space/${id}`, {
        state: {
          spaceId: id,
          name: loggedInUser.user.name,
          email: loggedInUser.user.email,
        },
      });
    } catch (err) {
      setError(serverErrorText(err, "Check the invite ID and try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <Box component="form" onSubmit={handleJoin} noValidate>
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.35rem" }}>
          Join with invite ID
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Invite ID"
            value={spaceId}
            error={Boolean(error)}
            helperText={error || "Paste the ID someone shared with you."}
            onChange={(e) => {
              setSpaceId(e.target.value);
              setError("");
            }}
            inputProps={{ spellCheck: false, style: { fontFamily: '"JetBrains Mono", monospace' } }}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button color="inherit" onClick={close}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            variant="contained"
            loading={loading}
            disabled={!spaceId.trim()}
          >
            Join space
          </LoadingButton>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
