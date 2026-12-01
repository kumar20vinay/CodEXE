import { Box } from "@mui/material";
import CodeSettings from "./CodeSettings";
import Editor from "./Editor";
import RunPanel from "./RunPanel";

// Editor beside the run panel on wide screens, above it on narrow ones.
export default function CodeArea({ spaceId, collab }) {
  return (
    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: { xs: "column", md: "row" } }}>
      <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Box sx={{ flex: 1, minHeight: 0 }}>
          {/* A new shared document (new epoch) needs a fresh editor. */}
          <Editor key={`${collab.epoch}:${collab.doc.clientID}`} collab={collab} />
        </Box>
        <CodeSettings spaceId={spaceId} />
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          width: { xs: "100%", md: "38%" },
          minWidth: { md: 340 },
          maxWidth: { md: 560 },
          height: { xs: "45%", md: "auto" },
          borderLeft: { md: 1 },
          borderTop: { xs: 1, md: 0 },
          borderColor: { xs: "divider", md: "divider" },
          "& > section": { flex: 1 },
        }}
      >
        <RunPanel spaceId={spaceId} collab={collab} />
      </Box>
    </Box>
  );
}
