import { serve, out, err, status, post } from "./common.js";

// Clang/LLD built for WebAssembly (YoWASP). About 20 MB the first time, then
// served from the browser cache. Pinned so the compiler never changes under us.
const CLANG = "https://cdn.jsdelivr.net/npm/@yowasp/clang@22.0.0-git20695-13/gen/bundle.js";
const WASI_SHIM = "https://cdn.jsdelivr.net/npm/@bjorn3/browser_wasi_shim@0.4.2/dist/index.js";

// libc++ has no <bits/stdc++.h> (a GCC header many people use); provide one.
const STDCXX = [
  "algorithm", "array", "bit", "bitset", "cassert", "cctype", "chrono", "climits",
  "cmath", "complex", "cstdint", "cstdio", "cstdlib", "cstring", "deque",
  "functional", "iomanip", "iostream", "iterator", "limits", "list", "map",
  "memory", "numeric", "optional", "queue", "random", "set", "sstream", "stack",
  "string", "string_view", "tuple", "unordered_map", "unordered_set", "utility",
  "variant", "vector",
].map((h) => `#include <${h}>`).join("\n");

// This libc++ is built without exception support. These stand-ins let code that
// uses try/throw compile; a throw ends the program, as an uncaught one would.
const RUNTIME = `#include <cstdio>
#include <cstdlib>
#include <typeinfo>
extern "C" {
void* __cxa_allocate_exception(unsigned long n) noexcept { return std::malloc(n); }
void __cxa_free_exception(void* p) noexcept { std::free(p); }
[[noreturn]] void __cxa_throw(void*, std::type_info* t, void (*)(void*)) {
  std::fflush(stdout);
  std::fprintf(stderr, "terminate called after throwing an exception of type %s\\n", t ? t->name() : "unknown");
  std::abort();
}
}`;

const FLAGS = ["-std=c++20", "-O2", "-Iinclude", "-Wl,-z,stack-size=8388608"];

let toolchain;
async function load() {
  if (!toolchain) {
    toolchain = (async () => {
      const [{ runClang }, shim] = await Promise.all([import(CLANG), import(WASI_SHIM)]);
      const quiet = { stderr: null, fetchProgress: progress };
      const { "runtime.o": runtimeObject } = await runClang(
        ["clang++", ...FLAGS, "-c", "runtime.cpp", "-o", "runtime.o"],
        { "runtime.cpp": RUNTIME, include: { bits: { "stdc++.h": STDCXX } } },
        quiet
      );
      return { runClang, shim, runtimeObject };
    })();
    toolchain.catch(() => (toolchain = null));
  }
  return toolchain;
}

let shown = -1;
function progress({ totalLength, doneLength }) {
  const pct = totalLength ? Math.floor((doneLength / totalLength) * 100) : 0;
  if (pct !== shown && pct < 100) {
    shown = pct;
    status(`Downloading the C++ compiler (first run only)… ${pct}%`);
  }
}

serve(async (code, stdin) => {
  status("Loading the C++ compiler…");
  const { runClang, shim, runtimeObject } = await load();

  status("Compiling…");
  const decoder = new TextDecoder();
  let diagnostics = "";
  let wasm;
  try {
    const files = await runClang(
      ["clang++", ...FLAGS, "main.cpp", "runtime.o", "-o", "main.wasm"],
      { "main.cpp": code, "runtime.o": runtimeObject, include: { bits: { "stdc++.h": STDCXX } } },
      { stderr: (bytes) => bytes && (diagnostics += decoder.decode(bytes, { stream: true })) }
    );
    wasm = files["main.wasm"];
  } catch (e) {
    err(diagnostics || String(e.message || e));
    return { exitCode: e.code ?? 1, phase: "compile" };
  }
  err(diagnostics); // warnings

  const { WASI, File, OpenFile, ConsoleStdout } = shim;
  const stdoutDecoder = new TextDecoder();
  const stderrDecoder = new TextDecoder();
  const wasi = new WASI(["main"], [], [
    new OpenFile(new File(new TextEncoder().encode(stdin))),
    new ConsoleStdout((b) => out(stdoutDecoder.decode(b, { stream: true }))),
    new ConsoleStdout((b) => err(stderrDecoder.decode(b, { stream: true }))),
  ]);
  const instance = await WebAssembly.instantiate(await WebAssembly.compile(wasm), {
    wasi_snapshot_preview1: wasi.wasiImport,
  });

  post({ type: "running" });
  try {
    return { exitCode: wasi.start(instance) };
  } catch (e) {
    // abort(), a failed assert or an uncaught throw traps the program.
    err(`Program crashed (${e.message})\n`);
    return { exitCode: 134 };
  }
});
