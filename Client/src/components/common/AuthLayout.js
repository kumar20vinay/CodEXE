import { Box, Typography } from "@mui/material";
import TopBar from "./TopBar";
import ColorModeToggle from "./ColorModeToggle";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <TopBar>
        <ColorModeToggle />
      </TopBar>
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "center",
          px: 2.5,
          py: { xs: 4, sm: 6 },
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 4.5 },
            borderRadius: "14px",
            border: 1,
            borderColor: "divider",
            backgroundColor: "background.paper",
          }}
        >
          <Typography variant="h2" component="h1">
            {title}
          </Typography>
          <Typography sx={{ mt: 1, mb: 3.5, color: "text.secondary" }}>
            {subtitle}
          </Typography>
          {children}
          <Typography variant="body2" sx={{ mt: 3, color: "text.secondary" }}>
            {footer}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
