import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, TextField, Link, Button } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { useNavigate, useSearchParams, Link as RouterLink } from "react-router-dom";
import axiosConfig from "../utils/axiosConfig";
import TopBar from "../components/common/TopBar";
import ColorModeToggle from "../components/common/ColorModeToggle";
import Toast, { serverErrorText } from "../components/common/Toast";
import LiveEditorPreview from "../components/home/LiveEditorPreview";

function Home() {
  const [searchParams] = useSearchParams();
  const invited = searchParams.get("space") || "";
  const [spaceId, setSpaceId] = useState(invited);
  const [name, setName] = useState("");
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "CodEXE: code together, live";
    if (invited) nameRef.current?.focus();
  }, [invited]);

  const canJoin = spaceId.trim() && name.trim();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!canJoin || loading) return;
    const id = spaceId.trim();
    setLoading(true);
    try {
      await axiosConfig.get(`/spaces/${id}`);
      navigate(`/space/${id}`, { state: { name: name.trim(), email: null } });
    } catch (err) {
      setToast({
        severity: "error",
        title: "Couldn't join that space",
        text: serverErrorText(err, "Check the invite ID and try again."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <TopBar>
        <ColorModeToggle />
        <Button component={RouterLink} to="/login" color="inherit">
          Log in
        </Button>
        <Button
          component={RouterLink}
          to="/register"
          variant="outlined"
          sx={{ display: { xs: "none", sm: "inline-flex" } }}
        >
          Create account
        </Button>
      </TopBar>

      <Box
        component="main"
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 5fr) minmax(0, 6fr)" },
          alignItems: "center",
          gap: { xs: 6, md: 8 },
          px: { xs: 2.5, md: 6, lg: 10 },
          py: { xs: 4, md: 6 },
          maxWidth: 1440,
          width: "100%",
          mx: "auto",
        }}
      >
        <Box sx={{ maxWidth: 480 }}>
          <Typography variant="h1" component="h1">
            Code together,
            <br />
            in one file.
          </Typography>
          <Typography
            sx={{ mt: 2.5, mb: 4, color: "text.secondary", fontSize: "1.125rem", maxWidth: "38ch" }}
          >
            Share an invite ID and everyone edits the same code, live. Joining
            doesn't need an account.
          </Typography>

          <Box
            component="form"
            onSubmit={handleJoin}
            noValidate
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            {invited && (
              <Typography variant="body2" sx={{ color: "primary.main" }}>
                You've been invited to a space. Enter your name to join.
              </Typography>
            )}
            <TextField
              label="Invite ID"
              value={spaceId}
              onChange={(e) => setSpaceId(e.target.value)}
              autoFocus={!invited}
              autoComplete="off"
              inputProps={{ spellCheck: false, style: { fontFamily: '"JetBrains Mono", monospace' } }}
            />
            <TextField
              label="Your name"
              value={name}
              inputRef={nameRef}
              onChange={(e) => setName(e.target.value)}
              helperText="Shown to others in the space."
              autoComplete="given-name"
            />
            <LoadingButton
              type="submit"
              size="large"
              variant="contained"
              loading={loading}
              disabled={!canJoin}
            >
              Join space
            </LoadingButton>
          </Box>

          <Typography variant="body2" sx={{ mt: 3, color: "text.secondary" }}>
            To create and save your own spaces,{" "}
            <Link component={RouterLink} to="/login" color="secondary">
              log in
            </Link>{" "}
            or{" "}
            <Link component={RouterLink} to="/register" color="secondary">
              create an account
            </Link>
            .
          </Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: { xs: "center", md: "flex-end" } }}>
          <LiveEditorPreview />
        </Box>
      </Box>
    </Box>
  );
}

export default Home;
