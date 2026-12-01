import React, { useEffect, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Box, TextField, Link } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import isEmail from "validator/lib/isEmail";
import axiosConfig from "../utils/axiosConfig";
import useAuth from "../hooks/useAuth";
import AuthLayout from "../components/common/AuthLayout";
import Toast, { serverErrorText } from "../components/common/Toast";

const REGISTER_URL = "/users/register";

function Register() {
  const [user, setUser] = useState({ name: "", email: "", password: "" });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  useEffect(() => {
    document.title = "Create account | CodEXE";
  }, []);

  const emailInvalid = user.email !== "" && !isEmail(user.email);
  const canSubmit = isEmail(user.email) && user.name.trim() && user.password;

  const register = async (e) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      const res = await axiosConfig.post(REGISTER_URL, user);
      setAuth(res.data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setToast({
        severity: "error",
        title: "Couldn't create your account",
        text: serverErrorText(err, "Please try again."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Save spaces, rename files and come back to your code later."
      footer={
        <>
          Already have an account?{" "}
          <Link component={RouterLink} to="/login" color="secondary">
            Log in
          </Link>
        </>
      }
    >
      <Toast toast={toast} onClose={() => setToast(null)} />
      <Box
        component="form"
        onSubmit={register}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          autoFocus
          label="Name"
          autoComplete="name"
          value={user.name}
          helperText="Shown to others in your spaces."
          onChange={(e) => setUser({ ...user, name: e.target.value })}
        />
        <TextField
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
          autoComplete="new-password"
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
          Create account
        </LoadingButton>
      </Box>
    </AuthLayout>
  );
}

export default Register;
