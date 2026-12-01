import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, CircularProgress, TextField, Tooltip, Typography } from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import { useSelector } from "react-redux";
import { useSpaceSocket } from "../../context/SpaceSocketContext";
import ACTIONS from "../../utils/Actions";
import { LANGUAGES } from "../../utils/editorOptions";
import { runCode, stopRun, TIME_LIMIT_MS } from "../../utils/runCode";
import { fonts } from "../../theme";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const SHORTCUT = isMac ? "⌘ Enter" : "Ctrl+Enter";
const languageName = (value) => LANGUAGES.find((l) => l.value === value)?.label || value;
const duration = (ms) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`);

function summary({ outcome, exitCode, timeMs }) {
  switch (outcome) {
    case "ok":
      return `Finished in ${duration(timeMs)}`;
    case "compileError":
      return "Didn't compile. The errors are below.";
    case "timeout":
      return `Stopped after ${TIME_LIMIT_MS / 1000} s. Is there an endless loop?`;
    case "stopped":
      return "Stopped";
    default:
      return exitCode === null ? "Crashed" : `Exited with code ${exitCode} after ${duration(timeMs)}`;
  }
}

const label = { fontSize: "0.8rem", fontWeight: 600, color: "text.secondary", mb: 0.75 };

// Run the file on this person's machine and show the output to the whole space.
export default function RunPanel({ spaceId, collab }) {
  const socket = useSpaceSocket();
  const language = useSelector((s) => s.spaceReducer.language);
  const [stdin, setStdin] = useState(() => localStorage.getItem(`codexe:stdin:${spaceId}`) || "");
  // { by: name | null, language, busy, status, chunks, result }
  const [view, setView] = useState(null);
  const running = useRef(false);
  const frame = useRef(0);
  const outputEnd = useRef(null);

  useEffect(() => {
    localStorage.setItem(`codexe:stdin:${spaceId}`, stdin);
  }, [spaceId, stdin]);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    const base = { by: null, language, busy: true, status: "Starting…", chunks: [] };
    setView(base);
    socket.emit(ACTIONS.RUN_START, { language });

    const result = await runCode({
      language,
      code: collab.ytext.toString(),
      stdin,
      // Output can arrive thousands of times a second; draw once per frame.
      onUpdate: ({ status, chunks }) => {
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() =>
          setView({ ...base, status, chunks: chunks.map((c) => ({ ...c })) })
        );
      },
    });
    cancelAnimationFrame(frame.current);
    running.current = false;
    setView({ by: null, language, busy: false, chunks: result.chunks, result });
    socket.emit(ACTIONS.RUN_RESULT, { language, ...result });
  }, [collab, language, socket, stdin]);

  // Runs by others in the space (ours take priority while one is going).
  useEffect(() => {
    const onStart = ({ name: by, language: lang }) => {
      if (running.current) return;
      setView({ by, language: lang, busy: true, status: `${by} is running ${languageName(lang)}…`, chunks: [] });
    };
    const onResult = ({ name: by, ...result }) => {
      if (running.current) return;
      setView({ by, language: result.language, busy: false, chunks: result.chunks, result });
    };
    socket.on(ACTIONS.RUN_START, onStart);
    socket.on(ACTIONS.RUN_RESULT, onResult);
    return () => {
      socket.off(ACTIONS.RUN_START, onStart);
      socket.off(ACTIONS.RUN_RESULT, onResult);
    };
  }, [socket]);

  // Cmd/Ctrl+Enter runs from anywhere, including inside the editor.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        run();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [run]);

  useEffect(() => () => stopRun(), []);

  useEffect(() => {
    outputEnd.current?.scrollIntoView({ block: "end" });
  }, [view]);

  const localBusy = view?.busy && !view.by;
  let status;
  if (!view) status = `Runs on your computer. ${SHORTCUT} also runs it.`;
  else if (view.busy) status = view.status;
  else status = (view.by ? `${view.by} ran ${languageName(view.language)}. ` : "") + summary(view.result);
  const failed = view && !view.busy && !["ok", "stopped"].includes(view.result.outcome);

  return (
    <Box
      component="section"
      aria-label="Run code"
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        minWidth: 0,
        backgroundColor: "background.paper",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2,
          minHeight: 52,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        {localBusy ? (
          <Button
            variant="outlined"
            color="error"
            startIcon={<StopRoundedIcon />}
            onClick={stopRun}
            sx={{ minHeight: 34, flexShrink: 0 }}
          >
            Stop
          </Button>
        ) : (
          <Tooltip title={`Run ${languageName(language)} (${SHORTCUT})`}>
            <Button
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              onClick={run}
              sx={{ minHeight: 34, flexShrink: 0 }}
            >
              Run
            </Button>
          </Tooltip>
        )}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          {view?.busy && <CircularProgress size={14} thickness={5} sx={{ flexShrink: 0 }} />}
          <Typography
            role="status"
            aria-live="polite"
            variant="body2"
            sx={{
              color: failed ? "error.main" : "text.secondary",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {status}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: 2, pt: 1.5 }}>
        <Typography component="label" htmlFor="run-stdin" sx={{ ...label, display: "block" }}>
          Input
        </Typography>
        <TextField
          id="run-stdin"
          multiline
          fullWidth
          minRows={2}
          maxRows={6}
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
          placeholder="What your program reads (stdin), one value per line"
          InputProps={{ sx: { fontFamily: fonts.code, fontSize: "0.85rem", py: 1 } }}
        />
      </Box>

      <Box sx={{ px: 2, pt: 1.5, pb: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <Typography sx={label}>Output</Typography>
        <Box
          component="pre"
          tabIndex={0}
          aria-label="Program output"
          sx={{
            m: 0,
            flex: 1,
            minHeight: 80,
            overflow: "auto",
            p: 1.5,
            borderRadius: 1,
            border: 1,
            borderColor: "divider",
            backgroundColor: "background.default",
            fontFamily: fonts.code,
            fontSize: "0.85rem",
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            "&:focus-visible": { outline: (t) => `2px solid ${t.palette.secondary.main}` },
          }}
        >
          {!view?.chunks.length ? (
            <Box component="span" sx={{ color: "text.secondary", fontFamily: fonts.ui }}>
              {view?.busy
                ? ""
                : view
                ? "The program printed nothing."
                : "Press Run to try this file. Everyone in the space sees the output."}
            </Box>
          ) : (
            view.chunks.map((c, i) => (
              <Box component="span" key={i} sx={c.stream === "err" ? { color: "error.main" } : undefined}>
                {c.text}
              </Box>
            ))
          )}
          <span ref={outputEnd} />
        </Box>
      </Box>
    </Box>
  );
}
