import { Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import React from "react";
import LoadingCard from "./LoadingCard";
import SpaceCard from "./SpaceCard";

function ListSpaces({ spaces, isFiltered, loggedInUser, dispatch, notify }) {
  if (spaces === undefined) return <LoadingCard />;

  if (spaces.length === 0) {
    return (
      <Box
        sx={{
          border: 1,
          borderStyle: "dashed",
          borderColor: "divider",
          borderRadius: "14px",
          px: 3,
          py: 7,
          textAlign: "center",
        }}
      >
        {isFiltered ? (
          <Typography sx={{ color: "text.secondary" }}>
            No spaces match your search.
          </Typography>
        ) : (
          <>
            <Typography variant="h3" component="p">
              No spaces yet
            </Typography>
            <Typography sx={{ color: "text.secondary", mt: 1, mb: 3 }}>
              Create a space, then share its invite ID to code with others.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => dispatch({ type: "openDialog", payload: "create" })}
            >
              New space
            </Button>
          </>
        )}
      </Box>
    );
  }

  return (
    <Box
      component="ul"
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
        border: 1,
        borderColor: "divider",
        borderRadius: "14px",
        overflow: "hidden",
        backgroundColor: "background.paper",
      }}
    >
      {spaces.map((item) => (
        <SpaceCard
          key={item.spaceId}
          item={item}
          loggedInUser={loggedInUser}
          dispatch={dispatch}
          notify={notify}
        />
      ))}
    </Box>
  );
}

export default ListSpaces;
