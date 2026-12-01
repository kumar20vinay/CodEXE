import { serve, out, err, status, post } from "./common.js";

// javac and TeaVM compiled to run in the browser (teavm/README.md). javac
// turns the source into class files; TeaVM turns those into WebAssembly.
const TEAVM = new URL("./teavm/teavm-javac.js", import.meta.url).href;

let compiler;
async function load() {
  if (!compiler) {
    compiler = (async () => {
      const teavm = await import(TEAVM);
      return { teavm, instance: await teavm.createCompiler({ backend: "js" }) };
    })();
    compiler.catch(() => (compiler = null));
  }
  return compiler;
}

// The class to run: the public class (javac requires the file to be named
// after it), else the class declaring main.
function mainClass(code) {
  const pkg = code.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
  const name =
    code.match(/public\s+(?:final\s+|abstract\s+)*class\s+(\w+)/)?.[1] ||
    code.match(/class\s+(\w+)[^{]*\{[\s\S]*?static\s+void\s+main\s*\(/)?.[1] ||
    "Main";
  return {
    className: pkg ? `${pkg}.${name}` : name,
    path: `${name}.java`,
  };
}

const describe = (d) =>
  `${d.fileName ? `${d.fileName.split("/").pop()}:${d.lineNumber}: ` : ""}${d.severity}: ${d.message}\n`;

serve(async (code, stdin) => {
  status("Loading the Java compiler (first run only)…");
  const { teavm, instance } = await load();

  status("Compiling…");
  const { className, path } = mainClass(code);
  const diagnostics = [];
  const subscription = instance.onDiagnostic((d) => diagnostics.push(d));
  let result;
  try {
    instance.clearSources();
    instance.clearClassFiles(); // drop classes from the previous run
    instance.addSource(path, code);
    if (instance.compile()) {
      // Prefer the compiler's own answer for which class has main().
      const found = instance.findMainClasses().map((c) => c.replace(/\//g, "."));
      const main = found.includes(className) ? className : found[0] || className;
      result = instance.emitWasm({ mainClass: main, optimization: "simple", fastGlobalAnalysis: true });
    }
  } finally {
    subscription?.dispose?.();
  }
  const messages = diagnostics.filter((d) => d.severity !== "other").map(describe).join("");
  if (!result?.ok || !result.bytes) {
    err(messages || "Compilation failed\n");
    return { exitCode: 1, phase: "compile" };
  }
  err(messages); // warnings

  const program = await teavm.createJavaProgram(result.bytes, {
    stdio: { stdout: out, stderr: err, stdin },
    fs: false,
  });
  post({ type: "running" });
  try {
    await program.execute();
    return { exitCode: 0 };
  } catch (e) {
    err(`Exception in main: ${e?.message || e}\n`);
    return { exitCode: 1 };
  }
});
