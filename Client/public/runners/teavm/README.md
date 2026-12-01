# Java compiler for the browser

These files compile and run Java entirely in the browser: OpenJDK's `javac`
and [TeaVM](https://teavm.org), both compiled to JavaScript/WebAssembly by the
[teavm-javac](https://github.com/konsoletyper/teavm-javac) project.

They are copied unchanged from
[petrpravda/teavm-compilation-example](https://github.com/petrpravda/teavm-compilation-example/tree/c1a40116a32f6da23f6d0470da0026996fea41dc/public/vendor/teavm-javac)
at commit `c1a40116a32f6da23f6d0470da0026996fea41dc`, whose `teavm-javac.js`
wrapper adds a small stdio API. License: Apache 2.0 (see `LICENSE`).

To update, replace all six files from a newer commit together and check that
Java still compiles and runs from the editor.
