import { io } from "socket.io-client";
import { SERVER_URL } from "./utils/serverUrl";

const options = {
  reconnect_attempt: "Infinity",
  // timeout: 10000,
  autoConnect: false,
  transports: ["websocket"],
};

export const socket = io(SERVER_URL, options);
