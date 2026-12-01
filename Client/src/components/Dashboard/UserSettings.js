import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  ListSubheader,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import axiosConfig from "../../utils/axiosConfig";
import useLocalStorage from "../../hooks/useLocalStorage";
import { LANGUAGES, EDITOR_THEMES } from "../../utils/editorOptions";

function Section({ title, description, children, onSubmit }) {
  return (
    <Box
      component="form"
      onSubmit={onSubmit}
      noValidate
      sx={{
        p: { xs: 2.5, sm: 3.5 },
        border: 1,
        borderColor: "divider",
        borderRadius: "14px",
        backgroundColor: "background.paper",
        display: "flex",
        flexDirection: "column",
        gap: 2.5,
      }}
    >
      <Box>
        <Typography variant="h3" component="h2">
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          {description}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}

function UserSettings({ loggedInUser, setLoggedInUser, notify }) {
  return (
    <>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        Settings
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        <Preferences
          loggedInUser={loggedInUser}
          setLoggedInUser={setLoggedInUser}
          notify={notify}
        />
        <PasswordChange loggedInUser={loggedInUser} notify={notify} />
      </Box>
    </>
  );
}

const Preferences = ({ loggedInUser, setLoggedInUser, notify }) => {
  const saved = {
    name: loggedInUser.user.name,
    language: loggedInUser.user.language || "javascript",
    theme: loggedInUser.user.theme || "aura",
  };
  const [name, setName] = useState(saved.name);
  const [language, setLanguage] = useState(saved.language);
  const [theme, setTheme] = useState(saved.theme);
  const [loading, setLoading] = useState(false);
  const [localUser, setLocalUser] = useLocalStorage("user", null);

  const dirty =
    name !== saved.name || language !== saved.language || theme !== saved.theme;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!dirty || !name.trim() || loading) return;
    setLoading(true);
    const changes = { theme, language, name: name.trim() };
    try {
      await axiosConfig.put("/users/update", changes, {
        headers: { Authorization: `Bearer ${loggedInUser.token}` },
      });
      setLocalUser({ ...localUser, user: { ...localUser.user, ...changes } });
      setLoggedInUser({ ...loggedInUser, user: { ...loggedInUser.user, ...changes } });
      setName(changes.name);
      notify("success", "Profile saved");
    } catch {
      notify("error", "Couldn't save your profile", "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setName(saved.name);
    setLanguage(saved.language);
    setTheme(saved.theme);
  };

  return (
    <Section
      title="Profile"
      description="Your name is shown to others in a space. Defaults apply to new files and the editor."
      onSubmit={handleSave}
    >
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <TextField
        select
        label="Favourite language"
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
      >
        {LANGUAGES.map((l) => (
          <MenuItem key={l.value} value={l.value}>
            {l.label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Editor theme"
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
      >
        {Object.entries(EDITOR_THEMES).flatMap(([group, themes]) => [
          <ListSubheader key={group}>{group}</ListSubheader>,
          ...themes.map((t) => (
            <MenuItem key={t.value} value={t.value}>
              {t.label}
            </MenuItem>
          )),
        ])}
      </TextField>
      <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
        <Button color="inherit" onClick={reset} disabled={!dirty || loading}>
          Discard changes
        </Button>
        <LoadingButton
          type="submit"
          variant="contained"
          loading={loading}
          disabled={!dirty || !name.trim()}
        >
          Save changes
        </LoadingButton>
      </Box>
    </Section>
  );
};

const PasswordChange = ({ loggedInUser, notify }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const mismatch = confirmPassword !== "" && confirmPassword !== newPassword;
  const canSubmit = currentPassword && newPassword && confirmPassword && !mismatch;

  const handlePassword = async (e) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      await axiosConfig.put(
        "/users/change-password",
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${loggedInUser.token}` } }
      );
      notify("success", "Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      notify(
        "error",
        "Couldn't change your password",
        err?.response?.data?.data || "Check your current password and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section
      title="Password"
      description="Choose a password you don't use on other sites."
      onSubmit={handlePassword}
    >
      <TextField
        type="password"
        label="Current password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />
      <TextField
        type="password"
        label="New password"
        autoComplete="new-password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <TextField
        type="password"
        label="Confirm new password"
        autoComplete="new-password"
        value={confirmPassword}
        error={mismatch}
        helperText={mismatch ? "Passwords don't match." : " "}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <LoadingButton type="submit" variant="contained" loading={loading} disabled={!canSubmit}>
          Change password
        </LoadingButton>
      </Box>
    </Section>
  );
};

export default UserSettings;
