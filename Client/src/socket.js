import { io } from "socket.io-client";
import { serverFor } from "./utils/serverUrl";

const options = {
  reconnect_attempt: "Infinity",
  autoConnect: false,
  transports: ["websocket"],
};

const sockets = {};

// One socket per region. A space's live editing must use its own region's
// server so everyone in the space shares one document.
export const getSocket = (region) => {
  if (!sockets[region]) sockets[region] = io(serverFor(region), options);
  return sockets[region];
};
