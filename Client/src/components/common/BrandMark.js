import { Box } from "@mui/material";

// The logo image is used as-is. "mark" crops to the symbol for tight bars;
// "full" shows the symbol with its CODEXE wordmark.
export default function BrandMark({ variant = "mark", size = 40, sx }) {
  const isMark = variant === "mark";
  // logo1.png is 418x361; the symbol occupies roughly the top 76%.
  const width = size * (418 / 361) * (isMark ? 1 / 0.76 : 1);

  return (
    <Box
      role="img"
      aria-label="CodEXE"
      sx={{
        width,
        height: size,
        overflow: "hidden",
        flexShrink: 0,
        ...sx,
      }}
    >
      <Box
        component="img"
        src="/logo1.png"
        alt=""
        sx={{ width: "100%", display: "block" }}
      />
    </Box>
  );
}
