import React, { useState, useEffect } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Box, TextField, Link } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import isEmail from "validator/lib/isEmail";
import axiosConfig from "../utils/axiosConfig";
import useAuth from "../hooks/useAuth";
import AuthLayout from "../components/common/AuthLayout";
import Toast, { serverErrorText } from "../components/common/Toast";

const LOGIN_URL = "/users/login";

function Login() {
  const { setAuth } = useAuth();
  const [user, setUser] = useState({ email: "", password: "" });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Log in | CodEXE";
  }, []);

  const emailInvalid = user.email !== "" && !isEmail(user.email);
  const canSubmit = isEmail(user.email) && user.password;

  const login = async (e) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      const res = await axiosConfig.post(LOGIN_URL, user);
      setAuth(res.data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setToast({
        severity: "error",
        title: "Couldn't log in",
        text: serverErrorText(err, "Check your email and password."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Log in"
      subtitle="Pick up where you left off in your spaces."
      footer={
        <>
          New to CodEXE?{" "}
          <Link component={RouterLink} to="/register" color="secondary">
            Create an account
          </Link>
        </>
      }
    >
      <Toast toast={toast} onClose={() => setToast(null)} />
      <Box
        component="form"
        onSubmit={login}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          autoFocus
          label="Email"
          type="email"
          autoComplete="email"
          value={user.email}
          error={emailInvalid}
          helperText={emailInvalid ? "Enter a valid email address." : " "}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={user.password}
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />
        <LoadingButton
          type="submit"
          size="large"
          variant="contained"
          loading={loading}
          disabled={!canSubmit}
          sx={{ mt: 1 }}
        >
          Log in
        </LoadingButton>
      </Box>
    </AuthLayout>
  );
}

export default Login;
