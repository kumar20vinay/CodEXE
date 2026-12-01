import { createTheme, alpha } from "@mui/material/styles";

// Palette is drawn from the logo: its navy backdrop and the cyan -> indigo
// gradient of the mark. Light mode keeps the hues but deepens them for contrast.
export const brand = {
  dark: {
    ink: "#0E1022",
    surface: "#171A36",
    raised: "#1F2345",
    line: "#2A2F57",
    tide: "#34E2D0",
    iris: "#8391FF",
    text: "#E8EAFF",
    muted: "#A3A8D6",
  },
  light: {
    ink: "#F3F4FB",
    surface: "#FFFFFF",
    raised: "#ECEEF9",
    line: "#D9DCF0",
    tide: "#0B7F77",
    iris: "#4655D6",
    text: "#14163A",
    muted: "#555A85",
  },
};

export const fonts = {
  ui: '"Familjen Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
  code: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
};

export function getTheme(mode) {
  const c = brand[mode];

  return createTheme({
    palette: {
      mode,
      primary: {
        main: c.tide,
        contrastText: mode === "dark" ? "#06201D" : "#FFFFFF",
      },
      secondary: { main: c.iris },
      background: { default: c.ink, paper: c.surface },
      text: { primary: c.text, secondary: c.muted },
      divider: c.line,
      error: { main: mode === "dark" ? "#FF7A8A" : "#C2304A" },
      success: { main: mode === "dark" ? "#5BE49B" : "#1E8A50" },
    },
    brand: c,
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: fonts.ui,
      fontSize: 15,
      h1: {
        fontSize: "clamp(2.6rem, 5.2vw, 4.25rem)",
        fontWeight: 600,
        lineHeight: 1.02,
        letterSpacing: "-0.03em",
      },
      h2: {
        fontSize: "1.75rem",
        fontWeight: 600,
        lineHeight: 1.2,
        letterSpacing: "-0.015em",
      },
      h3: { fontSize: "1.2rem", fontWeight: 600, lineHeight: 1.3 },
      body1: { fontSize: "1rem", lineHeight: 1.6 },
      body2: { fontSize: "0.9rem", lineHeight: 1.55 },
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: "antialiased" },
          "::selection": { background: alpha(c.iris, 0.35) },
        },
      },
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 8,
            paddingInline: 18,
            minHeight: 40,
            "&:focus-visible": {
              outline: `2px solid ${c.iris}`,
              outlineOffset: 2,
            },
          },
          sizeLarge: { minHeight: 48, fontSize: "1rem" },
          outlined: { borderColor: c.line },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            color: c.muted,
            "&:hover": { color: c.text, backgroundColor: alpha(c.iris, 0.12) },
            "&:focus-visible": {
              outline: `2px solid ${c.iris}`,
              outlineOffset: 1,
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: mode === "dark" ? c.ink : c.surface,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: c.line },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: c.muted,
            },
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            border: `1px solid ${c.line}`,
            backgroundColor: c.surface,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { border: `1px solid ${c.line}`, backgroundColor: c.raised },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: c.raised,
            color: c.text,
            border: `1px solid ${c.line}`,
            fontSize: "0.8rem",
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: { textTransform: "none", fontWeight: 600, minHeight: 56 },
        },
      },
    },
  });
}
