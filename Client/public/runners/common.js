// Shared by every runner. Each runner is a module Web Worker that compiles and
// runs code on the person's own machine, so nothing waits on a server.
//
// Page -> worker:  { type: "run", code, stdin }
// Worker -> page:  { type: "status", text }     loading / compiling progress
//                  { type: "running" }          program started (time limit starts)
//                  { type: "out" | "err", text } program and compiler output
//                  { type: "done", exitCode, phase: "compile" | "run" }

export const post = (msg) => self.postMessage(msg);
export const out = (text) => text && post({ type: "out", text });
export const err = (text) => text && post({ type: "err", text });
export const status = (text) => post({ type: "status", text });

export const errorText = (e) => (e && (e.stack || e.message)) || String(e);

// Serve stdin line by line (input(), readline(), Scanner, cin all read this).
export function lineReader(stdin) {
  const lines = stdin.split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  let i = 0;
  return () => (i < lines.length ? lines[i++] : null);
}

export function serve(run) {
  self.onmessage = async ({ data }) => {
    if (data.type !== "run") return;
    try {
      const result = await run(data.code, data.stdin || "");
      post({ type: "done", exitCode: 0, phase: "run", ...result });
    } catch (e) {
      err(errorText(e) + "\n");
      post({ type: "done", exitCode: 1, phase: "run" });
    }
  };
}
