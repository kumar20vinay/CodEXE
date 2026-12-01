// Backend servers, inlined at build time. With one server, set only
// REACT_APP_SERVER_URL. With one per region, set REACT_APP_SERVER_URL_EU and
// REACT_APP_SERVER_URL_US (e.g. https://codexe-server-eu.onrender.com).
const fallback = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

export const SERVERS = {
  eu: process.env.REACT_APP_SERVER_URL_EU || fallback,
  us: process.env.REACT_APP_SERVER_URL_US || fallback,
};

export const DEFAULT_REGION = "eu";

// The server that hosts a space's live editing (spaces store their region).
export const serverFor = (region) => SERVERS[region] || SERVERS[DEFAULT_REGION];

let nearest;

// The region whose server answers first from this browser, measured once per
// page load with a tiny request to each. Used for ordinary API calls and as
// the home region of spaces this person creates. No location permission needed.
export function nearestRegion() {
  if (!nearest) {
    const regions = Object.keys(SERVERS);
    nearest =
      new Set(Object.values(SERVERS)).size === 1
        ? Promise.resolve(DEFAULT_REGION)
        : Promise.any(
            regions.map((region) =>
              fetch(`${SERVERS[region]}/`, { cache: "no-store" }).then((res) => {
                if (!res.ok) throw new Error(res.statusText);
                return region;
              })
            )
          ).catch(() => DEFAULT_REGION);
  }
  return nearest;
}
