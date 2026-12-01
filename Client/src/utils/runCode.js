// Runs code on this person's own machine: each language has a Web Worker in
// public/runners that compiles (C++, Java) and runs the program, so a run
// never waits on a server. Workers stay alive between runs to keep their
// compiler loaded; a stopped or timed-out run kills its worker.

export const TIME_LIMIT_MS = 10000; // for the program itself, not loading or compiling
export const MAX_OUTPUT = 64 * 1024; // characters kept (and shared with the space)

const workers = {};
let active = null;

function workerFor(language) {
  if (!workers[language]) {
    workers[language] = new Worker(`${process.env.PUBLIC_URL}/runners/${language}.js`, {
      type: "module",
    });
  }
  return workers[language];
}

function kill(language) {
  workers[language]?.terminate();
  delete workers[language];
}

// Output as [{ stream: "out" | "err", text }], merging runs of the same stream.
function appendOutput(chunks, stream, text, size) {
  const room = MAX_OUTPUT - size;
  if (room <= 0) return 0;
  const piece = text.length > room ? text.slice(0, room) + "\n… output cut off here\n" : text;
  const last = chunks[chunks.length - 1];
  if (last && last.stream === stream) last.text += piece;
  else chunks.push({ stream, text: piece });
  return Math.min(text.length, room);
}

/**
 * Resolves with { chunks, exitCode, phase, outcome, timeMs } where outcome is
 * "ok" | "error" | "compileError" | "timeout" | "stopped".
 * onUpdate({ status, chunks }) reports progress and output as it arrives.
 */
export function runCode({ language, code, stdin, onUpdate }) {
  stopRun();
  const worker = workerFor(language);
  const chunks = [];
  let size = 0;
  let status = "Starting…";
  let startedAt = null;
  let timer = null;

  return new Promise((resolve) => {
    const finish = (result) => {
      clearTimeout(timer);
      worker.onmessage = worker.onerror = null;
      active = null;
      const timeMs = startedAt === null ? 0 : Math.round(performance.now() - startedAt);
      resolve({ chunks, exitCode: null, phase: "run", timeMs, ...result });
    };
    const update = () => onUpdate?.({ status, chunks });

    active = {
      stop: (outcome) => {
        kill(language);
        finish({ outcome });
      },
    };

    worker.onmessage = ({ data }) => {
      if (data.type === "status") {
        status = data.text;
      } else if (data.type === "running") {
        status = "Running…";
        startedAt = performance.now();
        timer = setTimeout(() => active?.stop("timeout"), TIME_LIMIT_MS);
      } else if (data.type === "out" || data.type === "err") {
        size += appendOutput(chunks, data.type, data.text, size);
      } else if (data.type === "done") {
        const outcome =
          data.phase === "compile" ? "compileError" : data.exitCode === 0 ? "ok" : "error";
        finish({ exitCode: data.exitCode, phase: data.phase, outcome });
        return;
      }
      update();
    };
    worker.onerror = (e) => {
      e.preventDefault?.();
      kill(language);
      appendOutput(chunks, "err", `Couldn't start the ${language} runner. Check your connection and try again.\n`, size);
      finish({ outcome: "error" });
    };

    update();
    worker.postMessage({ type: "run", code, stdin });
  });
}

export function stopRun() {
  active?.stop("stopped");
}
