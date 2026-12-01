import { createContext, useContext } from "react";

// The socket for the space currently open (its region's server).
export const SpaceSocketContext = createContext(null);

export const useSpaceSocket = () => useContext(SpaceSocketContext);
