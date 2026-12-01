// Stable, clearly distinct colour per person for avatars and cursors.
// All are light enough for the dark ink initials drawn on top of them.
const PRESENCE = [
  "#34E2D0", // tide
  "#F2A4E0", // orchid
  "#F2C27A", // amber
  "#9AA6FF", // iris
  "#7FD4FF", // sky
  "#B6E36B", // lime
  "#FF9E8A", // coral
];

export const userColor = (name = "") => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PRESENCE[hash % PRESENCE.length];
};
