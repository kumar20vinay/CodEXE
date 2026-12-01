import { serve, out, err, lineReader, errorText, post } from "./common.js";

const format = (value) => {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.stack || String(value);
  if (typeof value === "function" || typeof value === "symbol" || typeof value === "bigint") {
    return String(value) + (typeof value === "bigint" ? "n" : "");
  }
  try {
    const json = JSON.stringify(value, (_, v) => (typeof v === "bigint" ? `${v}n` : v));
    return json === undefined ? String(value) : json;
  } catch {
    return String(value);
  }
};
const line = (args) => args.map(format).join(" ") + "\n";

const AsyncFunction = (async () => {}).constructor;

serve(async (code, stdin) => {
  const readline = lineReader(stdin);
  const console = {
    log: (...a) => out(line(a)),
    info: (...a) => out(line(a)),
    debug: (...a) => out(line(a)),
    table: (...a) => out(line(a)),
    warn: (...a) => err(line(a)),
    error: (...a) => err(line(a)),
  };
  // Node-style stdin for judge-style programs: fs.readFileSync(0) or "/dev/stdin".
  const require = (name) => {
    if (name === "fs") {
      return {
        readFileSync: (fd) => {
          if (fd === 0 || fd === "/dev/stdin") return stdin;
          throw new Error(`Only stdin can be read here (got ${fd})`);
        },
      };
    }
    throw new Error(`Cannot find module '${name}' (only "fs" for stdin is available)`);
  };
  const process = { stdout: { write: (s) => out(String(s)) }, stderr: { write: (s) => err(String(s)) } };

  post({ type: "running" });
  try {
    await new AsyncFunction("console", "readline", "prompt", "require", "process", "input", code)(
      console, readline, readline, require, process, stdin
    );
    return { exitCode: 0 };
  } catch (e) {
    err(errorText(e) + "\n");
    return { exitCode: 1 };
  }
});
