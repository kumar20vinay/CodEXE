import { useEffect, useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { keyframes } from "@mui/system";
import { brand, fonts } from "../../theme";

// A staged two-person editing session: the product's core moment, shown
// rather than described. Always rendered with the dark palette, like an editor.
const c = brand.dark;

const LINES = [
  "function mergeIntervals(list) {",
  "  list.sort((a, b) => a[0] - b[0]);",
  "  const out = [list[0]];",
  "  for (const [start, end] of list.slice(1)) {",
  "    const last = out[out.length - 1];",
  "    if (start <= last[1]) last[1] = Math.max(last[1], end);",
  "    else out.push([start, end]);",
  "  }",
  "  return out;",
  "}",
];
const TYPED_LINE = 5;
const STILL_LINE = 8;
const PEOPLE = {
  typing: { name: "Ana", color: "#34E2D0" },
  still: { name: "Ravi", color: "#F2A4E0" },
};

const blink = keyframes`50% { opacity: 0; }`;

const TOKEN =
  /(\b(?:function|const|for|of|if|else|return)\b)|(\b\d+\b)|([A-Za-z_]\w*(?=\())|([{}()[\];,.=<>+-]+)/g;

function highlight(text) {
  const out = [];
  let last = 0;
  text.replace(TOKEN, (match, kw, num, call, punct, index) => {
    if (index > last) out.push({ t: text.slice(last, index) });
    const color = kw ? c.iris : num ? "#F2C27A" : call ? c.tide : c.muted;
    out.push({ t: match, color });
    last = index + match.length;
    return match;
  });
  if (last < text.length) out.push({ t: text.slice(last) });
  return out.map((p, i) => (
    <span key={i} style={p.color ? { color: p.color } : undefined}>
      {p.t}
    </span>
  ));
}

function Caret({ person }) {
  return (
    <Box component="span" sx={{ position: "relative", display: "inline-block" }}>
      <Box
        component="span"
        sx={{
          position: "absolute",
          left: 0,
          top: "-1.25em",
          px: 0.6,
          fontFamily: fonts.ui,
          fontSize: "0.68rem",
          fontWeight: 600,
          lineHeight: 1.5,
          color: "#0E1022",
          backgroundColor: person.color,
          borderRadius: "4px 4px 4px 0",
          whiteSpace: "nowrap",
        }}
      >
        {person.name}
      </Box>
      <Box
        component="span"
        sx={{
          display: "inline-block",
          width: "2px",
          height: "1.25em",
          verticalAlign: "text-bottom",
          backgroundColor: person.color,
          animation: `${blink} 1.1s steps(1) infinite`,
        }}
      />
    </Box>
  );
}

export default function LiveEditorPreview() {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const full = LINES[TYPED_LINE];
  const indent = full.length - full.trimStart().length;
  const [typed, setTyped] = useState(full.length);

  useEffect(() => {
    if (reduceMotion) {
      setTyped(full.length);
      return;
    }
    setTyped(indent);
    let pause = 0;
    const id = setInterval(() => {
      setTyped((n) => {
        if (n < full.length) return n + 1;
        // Hold the finished line for a moment, then start the line again.
        pause += 1;
        if (pause > 40) {
          pause = 0;
          return indent;
        }
        return n;
      });
    }, 65);
    return () => clearInterval(id);
  }, [reduceMotion, full.length, indent]);

  return (
    <Box
      aria-label="Preview: two people editing the same file"
      role="img"
      sx={{
        width: "100%",
        maxWidth: 640,
        borderRadius: "14px",
        border: `1px solid ${c.line}`,
        backgroundColor: c.ink,
        boxShadow: `0 30px 80px -30px rgba(52, 226, 208, 0.25), 0 0 0 1px rgba(131, 145, 255, 0.08)`,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.25,
          borderBottom: `1px solid ${c.line}`,
          backgroundColor: c.surface,
          fontFamily: fonts.ui,
          fontSize: "0.85rem",
          color: c.muted,
        }}
      >
        <span>
          <span style={{ color: c.text, fontWeight: 600 }}>Interview prep</span>
          {"  /  "}merge-intervals.js
        </span>
        <Box sx={{ display: "flex", gap: 0.75 }}>
          {Object.values(PEOPLE).map((p) => (
            <Box
              key={p.name}
              title={`${p.name} is editing`}
              sx={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "#0E1022",
                backgroundColor: p.color,
              }}
            >
              {p.name[0]}
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        component="pre"
        sx={{
          m: 0,
          py: 2.5,
          fontFamily: fonts.code,
          fontSize: { xs: "0.72rem", sm: "0.84rem" },
          lineHeight: 1.85,
          color: c.text,
          overflowX: "auto",
        }}
      >
        {LINES.map((line, i) => {
          const isTyped = i === TYPED_LINE;
          const text = isTyped ? line.slice(0, typed) : line;
          return (
            <Box
              key={i}
              sx={{
                display: "flex",
                pr: 2,
                backgroundColor: isTyped ? "rgba(52, 226, 208, 0.06)" : "transparent",
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 44,
                  flexShrink: 0,
                  textAlign: "right",
                  pr: 2,
                  color: "#4A5084",
                  userSelect: "none",
                }}
              >
                {i + 1}
              </Box>
              <span style={{ whiteSpace: "pre" }}>
                {highlight(text)}
                {isTyped && <Caret person={PEOPLE.typing} />}
                {i === STILL_LINE && <Caret person={PEOPLE.still} />}
              </span>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
