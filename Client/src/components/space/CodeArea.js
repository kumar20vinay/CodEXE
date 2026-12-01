import { Box } from "@mui/material";
import CodeSettings from "./CodeSettings";
import Editor from "./Editor";

export default function CodeArea({ spaceId }) {
  return (
    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <Editor spaceId={spaceId} />
      </Box>
      <CodeSettings spaceId={spaceId} />
    </Box>
  );
}
