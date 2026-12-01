import { Box } from "@mui/material";
import CodeSettings from "./CodeSettings";
import Editor from "./Editor";

export default function CodeArea({ spaceId, collab }) {
  return (
    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {/* A new shared document (new epoch) needs a fresh editor. */}
        <Editor key={`${collab.epoch}:${collab.doc.clientID}`} collab={collab} />
      </Box>
      <CodeSettings spaceId={spaceId} />
    </Box>
  );
}
