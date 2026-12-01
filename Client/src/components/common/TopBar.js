import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import BrandMark from "./BrandMark";

// Logo lockup on the left, page-specific controls on the right.
export default function TopBar({ to = "/", children, sx }) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        px: { xs: 2, md: 4 },
        height: 64,
        flexShrink: 0,
        ...sx,
      }}
    >
      <Box
        component={RouterLink}
        to={to}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          color: "text.primary",
          textDecoration: "none",
          borderRadius: 1,
          "&:focus-visible": { outline: "2px solid", outlineColor: "secondary.main" },
        }}
      >
        <BrandMark size={34} />
        <Typography sx={{ fontWeight: 700, fontSize: "1.15rem", letterSpacing: "-0.01em" }}>
          CodEXE
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>{children}</Box>
    </Box>
  );
}
