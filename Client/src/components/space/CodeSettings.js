import React from "react";
import { Box, IconButton, ListSubheader, MenuItem, Select, Tooltip, Typography } from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { useDispatch, useSelector } from "react-redux";
import { useSpaceSocket } from "../../context/SpaceSocketContext";
import ACTIONS from "../../utils/Actions";
import useAuth from "../../hooks/useAuth";
import { LANGUAGES, EDITOR_THEMES } from "../../utils/editorOptions";
import { fonts } from "../../theme";

const MIN_FONT = 12;
const MAX_FONT = 22;

const compactSelect = {
  fontSize: "0.85rem",
  color: "text.secondary",
  "& .MuiSelect-select": { py: 0.5, pl: 1, pr: "28px !important" },
  "& .MuiOutlinedInput-notchedOutline": { border: "none" },
  backgroundColor: "transparent !important",
  "&:hover": { color: "text.primary" },
};

// The editor's status bar: cursor position, language, font size and theme.
export default function CodeSettings({ spaceId }) {
  const { auth } = useAuth();
  const dispatch = useDispatch();
  const socket = useSpaceSocket();
  const state = useSelector((state) => state.spaceReducer);
  const [line, col] = String(state.cursorPosition).split(":");

  const changeLanguage = (fileLang) => {
    socket.emit(ACTIONS.FILE_METADATA_CHANGE, {
      spaceId,
      fileLang,
      fileName: state.currentData?.fileName,
    });
    dispatch({ type: "updateLanguage", payload: fileLang });
    dispatch({ type: "patchCurrentData", payload: { fileLang } });
  };

  const setFont = (size) =>
    dispatch({
      type: "updateFontSize",
      payload: Math.min(MAX_FONT, Math.max(MIN_FONT, size)),
    });

  return (
    <Box
      component="footer"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        px: { xs: 1, md: 2 },
        minHeight: 36,
        flexShrink: 0,
        borderTop: 1,
        borderColor: "divider",
        backgroundColor: "background.paper",
        overflowX: "auto",
      }}
    >
      <Typography
        aria-live="polite"
        sx={{ fontFamily: fonts.code, fontSize: "0.78rem", color: "text.secondary", whiteSpace: "nowrap" }}
      >
        Ln {line}, Col {col}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0, md: 1 } }}>
        <Tooltip title={auth ? "File language" : "Log in to change the language"}>
          <span>
            <Select
              size="small"
              value={state.language}
              disabled={!auth}
              onChange={(e) => changeLanguage(e.target.value)}
              inputProps={{ "aria-label": "File language" }}
              sx={compactSelect}
            >
              {LANGUAGES.map((l) => (
                <MenuItem key={l.value} value={l.value}>
                  {l.label}
                </MenuItem>
              ))}
            </Select>
          </span>
        </Tooltip>

        <Box sx={{ display: "flex", alignItems: "center" }} role="group" aria-label="Font size">
          <IconButton
            size="small"
            aria-label="Smaller text"
            disabled={state.fontSize <= MIN_FONT}
            onClick={() => setFont(state.fontSize - 1)}
          >
            <RemoveIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <Typography
            sx={{ fontFamily: fonts.code, fontSize: "0.78rem", color: "text.secondary", minWidth: 36, textAlign: "center" }}
          >
            {state.fontSize}px
          </Typography>
          <IconButton
            size="small"
            aria-label="Larger text"
            disabled={state.fontSize >= MAX_FONT}
            onClick={() => setFont(state.fontSize + 1)}
          >
            <AddIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        <Select
          size="small"
          value={state.theme}
          onChange={(e) => dispatch({ type: "updateTheme", payload: e.target.value })}
          inputProps={{ "aria-label": "Editor theme" }}
          sx={compactSelect}
        >
          {Object.entries(EDITOR_THEMES).flatMap(([group, themes]) => [
            <ListSubheader key={group}>{group}</ListSubheader>,
            ...themes.map((t) => (
              <MenuItem key={t.value} value={t.value}>
                {t.label}
              </MenuItem>
            )),
          ])}
        </Select>
      </Box>
    </Box>
  );
}
