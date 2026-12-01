import React, { useMemo, useState } from "react";
import { Box, Typography, Button, TextField, InputAdornment } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ListSpaces from "./ListSpaces";
import CreateSpace from "./CreateSpace";
import JoinSpace from "./JoinSpace";

function UserSpaces({ loggedInUser, spaces, dialog, dispatch, notify }) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    if (!spaces || !query.trim()) return spaces;
    const q = query.trim().toLowerCase();
    return spaces.filter(
      (s) => s.spaceId.includes(q) || s.spaceName.toLowerCase().includes(q)
    );
  }, [spaces, query]);

  const hasSpaces = spaces && spaces.length > 0;

  return (
    <>
      <CreateSpace
        open={dialog === "create"}
        loggedInUser={loggedInUser}
        dispatch={dispatch}
        notify={notify}
      />
      <JoinSpace
        open={dialog === "join"}
        loggedInUser={loggedInUser}
        dispatch={dispatch}
      />

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h2" component="h1">
            Your spaces
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
            {spaces === undefined
              ? "Loading…"
              : spaces.length === 1
              ? "1 space"
              : `${spaces.length} spaces`}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => dispatch({ type: "openDialog", payload: "join" })}
          >
            Join with invite ID
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => dispatch({ type: "openDialog", payload: "create" })}
          >
            New space
          </Button>
        </Box>
      </Box>

      {hasSpaces && (
        <TextField
          size="small"
          placeholder="Search by name or invite ID"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          inputProps={{ "aria-label": "Search spaces" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2, width: { xs: "100%", sm: 360 } }}
        />
      )}

      <ListSpaces
        spaces={visible}
        isFiltered={Boolean(query.trim())}
        loggedInUser={loggedInUser}
        dispatch={dispatch}
        notify={notify}
      />
    </>
  );
}

export default UserSpaces;
