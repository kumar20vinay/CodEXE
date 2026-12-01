import React from "react";
import { Avatar, AvatarGroup, Box, Tooltip, Typography } from "@mui/material";
import { userColor } from "../../utils/userColor";

export default function ActiveUsers({ activeUsers }) {
  const names = activeUsers.map((u) => u.name);
  const summary =
    names.length === 1 ? "Only you are here" : `${names.length} people here`;

  return (
    <Tooltip
      title={
        <Box component="ul" sx={{ m: 0, p: 0.5, listStyle: "none" }}>
          {names.map((name, i) => (
            <Box component="li" key={i} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.25 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: userColor(name) }} />
              {name}
            </Box>
          ))}
        </Box>
      }
    >
      <Box
        tabIndex={0}
        aria-label={`${summary}: ${names.join(", ")}`}
        sx={{ display: "flex", alignItems: "center", gap: 1, borderRadius: 1, cursor: "default" }}
      >
        <AvatarGroup
          max={4}
          sx={{
            "& .MuiAvatar-root": {
              width: 28,
              height: 28,
              fontSize: "0.78rem",
              fontWeight: 700,
              borderColor: "background.paper",
            },
          }}
        >
          {activeUsers.map((user, i) => (
            <Avatar
              key={user._id || i}
              sx={{ bgcolor: userColor(user.name), color: "#0E1022" }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
          ))}
        </AvatarGroup>
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", display: { xs: "none", lg: "block" } }}
        >
          {summary}
        </Typography>
      </Box>
    </Tooltip>
  );
}
