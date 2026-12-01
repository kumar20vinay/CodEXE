import { Box, Skeleton } from "@mui/material";

export default function LoadingCard() {
  return (
    <Box
      aria-busy="true"
      aria-label="Loading spaces"
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: "14px",
        overflow: "hidden",
        backgroundColor: "background.paper",
      }}
    >
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 3,
            py: 2.5,
            borderTop: i ? 1 : 0,
            borderColor: "divider",
          }}
        >
          <Box sx={{ width: "40%" }}>
            <Skeleton variant="text" sx={{ fontSize: "1.1rem" }} />
            <Skeleton variant="text" width="60%" />
          </Box>
          <Skeleton variant="rounded" width={96} height={36} />
        </Box>
      ))}
    </Box>
  );
}
