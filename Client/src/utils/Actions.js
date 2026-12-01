const ACTIONS = {
  JOIN: "join",
  JOINED: "joined",
  DISCONNECTED: "disconnected",
  LEAVE: "leave",
  SPACEDATA_CHANGE: "spaceData-change",
  LEFT: "left",
  FILE_METADATA_CHANGE: "file-metadata-change",
  SYNC_FILE_METADATA: "sync-file-metadata",
  // Yjs live editing
  COLLAB_JOIN: "collab:join",
  COLLAB_INIT: "collab:init",
  COLLAB_UPDATE: "collab:update",
  COLLAB_AWARENESS: "collab:awareness",
  COLLAB_AWARENESS_QUERY: "collab:awareness-query",
  COLLAB_ERROR: "collab:error",
  // Code runs in the runner's browser; the space sees who ran it and the output.
  RUN_START: "run:start",
  RUN_RESULT: "run:result",
};

module.exports = ACTIONS;
