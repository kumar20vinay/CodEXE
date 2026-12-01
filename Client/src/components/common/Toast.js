import { Snackbar, Alert, AlertTitle } from "@mui/material";

// One notification component for the whole app.
// `toast` is { severity: "success" | "error", title, text } or null.
export default function Toast({ toast, onClose }) {
  return (
    <Snackbar
      open={Boolean(toast)}
      onClose={(_, reason) => reason !== "clickaway" && onClose()}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      autoHideDuration={toast?.severity === "error" ? 5000 : 2500}
    >
      {toast ? (
        <Alert
          variant="filled"
          severity={toast.severity}
          onClose={onClose}
          sx={{ minWidth: 300, alignItems: "center" }}
        >
          {toast.text ? <AlertTitle sx={{ mb: 0 }}>{toast.title}</AlertTitle> : toast.title}
          {toast.text}
        </Alert>
      ) : (
        <span />
      )}
    </Snackbar>
  );
}

export const serverErrorText = (err, fallback) =>
  err?.response?.data?.error ||
  (err?.response
    ? fallback
    : "Couldn't reach the server. Check your connection and try again.");
