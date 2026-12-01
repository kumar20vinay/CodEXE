import { useState } from "react";
import { Avatar, Box, Divider, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { userColor } from "../../utils/userColor";

export default function UserMenu({ user, onLogout }) {
  const [anchor, setAnchor] = useState(null);
  const name = user?.name || "You";

  return (
    <>
      <IconButton
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        sx={{ p: 0.5 }}
      >
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: "0.9rem",
            fontWeight: 700,
            color: "#0E1022",
            bgcolor: userColor(name),
          }}
        >
          {name.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ px: 2, py: 1, minWidth: 220 }}>
          <Typography sx={{ fontWeight: 600 }}>{name}</Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={onLogout} sx={{ gap: 1.5, mt: 0.5 }}>
          <LogoutIcon fontSize="small" />
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}
