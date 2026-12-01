import { useCallback, useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { keymap } from "@codemirror/view";
import { yCollab, yUndoManagerKeymap } from "y-codemirror.next";
import { pythonLanguage } from "@codemirror/lang-python";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { cppLanguage } from "@codemirror/lang-cpp";
import { javaLanguage } from "@codemirror/lang-java";
import { LanguageSupport } from "@codemirror/language";
import { xcodeLight, xcodeDark } from "@uiw/codemirror-theme-xcode";
import { githubLight, githubDark } from "@uiw/codemirror-theme-github";
import { dracula } from "@uiw/codemirror-theme-dracula";
import { aura } from "@uiw/codemirror-theme-aura";
import { tokyoNight } from "@uiw/codemirror-theme-tokyo-night";
import { tokyoNightStorm } from "@uiw/codemirror-theme-tokyo-night-storm";
import { tokyoNightDay } from "@uiw/codemirror-theme-tokyo-night-day";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { useDispatch, useSelector } from "react-redux";

const languageExtensions = {
  javascript: [new LanguageSupport(javascriptLanguage)],
  python: [new LanguageSupport(pythonLanguage)],
  cpp: [new LanguageSupport(cppLanguage)],
  java: [new LanguageSupport(javaLanguage)],
};

const themeExtensions = {
  xcodeLight,
  xcodeDark,
  githubDark,
  githubLight,
  dracula,
  aura,
  tokyoNight,
  tokyoNightStorm,
  tokyoNightDay,
  vscodeDark,
};

// CodeMirror's own undo would also undo other people's edits; the Yjs undo
// manager (from yCollab) only undoes yours.
const basicSetup = { history: false, historyKeymap: false };

export default function Editor({ collab }) {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.spaceReducer.theme);
  const language = useSelector((s) => s.spaceReducer.language);
  const fontSize = useSelector((s) => s.spaceReducer.fontSize);

  // Yjs owns the text. The editor starts from the shared document and is
  // never handed a new `value` afterwards, so nothing overwrites live edits.
  const initialText = useMemo(() => collab.ytext.toString(), [collab]);
  const collabExtensions = useMemo(
    () => [yCollab(collab.ytext, collab.awareness), keymap.of(yUndoManagerKeymap)],
    [collab]
  );
  const extensions = useMemo(
    () => [...(languageExtensions[language] || languageExtensions.javascript), ...collabExtensions],
    [language, collabExtensions]
  );

  // Stable handlers: the editor reconfigures itself whenever onChange changes.
  // onChange keeps the copy that Save sends in step with the shared text.
  const onChange = useCallback(
    (value) => dispatch({ type: "patchCurrentData", payload: { fileData: value } }),
    [dispatch]
  );
  const onStatistics = useCallback(
    (data) =>
      dispatch({
        type: "updateCursorPosition",
        payload: `${data.line.number}:${data.selectionAsSingle.head - data.line.from + 1}`,
      }),
    [dispatch]
  );

  return (
    <CodeMirror
      value={initialText}
      autoFocus
      height="100%"
      style={{ height: "100%", fontSize }}
      basicSetup={basicSetup}
      theme={themeExtensions[theme] || aura}
      extensions={extensions}
      onChange={onChange}
      onStatistics={onStatistics}
    />
  );
}
