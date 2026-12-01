import { serve, out, err, status, lineReader, post } from "./common.js";

// The full distribution, so imported packages (numpy, …) can be fetched too.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
let pyodide;

serve(async (code, stdin) => {
  if (!pyodide) {
    status("Loading Python (first run only)…");
    const { loadPyodide } = await import(PYODIDE + "pyodide.mjs");
    pyodide = await loadPyodide({ indexURL: PYODIDE });
  }

  const decoder = new TextDecoder();
  const writer = (send) => ({
    write: (buffer) => {
      send(decoder.decode(buffer));
      return buffer.length;
    },
  });
  pyodide.setStdout(writer(out));
  pyodide.setStderr(writer(err));
  const readline = lineReader(stdin);
  pyodide.setStdin({
    stdin: () => {
      const l = readline();
      return l === null ? undefined : l + "\n";
    },
  });

  // Packages the code imports (numpy, …) are fetched on first use.
  await pyodide.loadPackagesFromImports(code, { messageCallback: status, errorCallback: () => {} });

  const globals = pyodide.globals.get("dict")();
  globals.set("__name__", "__main__");
  post({ type: "running" });
  try {
    await pyodide.runPythonAsync(code, { globals, filename: "main.py" });
    return { exitCode: 0 };
  } catch (e) {
    // Python's own traceback, without the Pyodide frames above the user code.
    const message = String(e.message || e);
    const start = message.indexOf('  File "main.py"');
    err(start === -1 ? message : "Traceback (most recent call last):\n" + message.slice(start));
    return { exitCode: 1 };
  } finally {
    globals.destroy();
  }
});
