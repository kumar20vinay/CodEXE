import { useMemo } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import Home from "./pages/Home";
import Space from "./pages/Space";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import useAuth from "./hooks/useAuth";
import useLocalStorage from "./hooks/useLocalStorage";
import { ColorModeContext } from "./context/ColorModeContext";
import { getTheme } from "./theme";

function App() {
  const { auth } = useAuth();
  const [mode, setMode] = useLocalStorage("colorMode", "dark");
  const theme = useMemo(() => getTheme(mode), [mode]);

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () =>
        setMode((prev) => (prev === "light" ? "dark" : "light")),
    }),
    [setMode]
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <Routes>
          {auth && <Route path="dashboard" element={<Dashboard />} />}

          {!auth && (
            <>
              <Route path="/" element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </>
          )}

          <Route path="space/:spaceId" element={<Space />} />

          <Route
            path="*"
            element={<Navigate to={auth ? "/dashboard" : "/"} replace />}
          />
        </Routes>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
