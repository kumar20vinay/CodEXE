import { useCallback } from "react";
import CodeMirror from "@uiw/react-codemirror";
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
import { socket } from "../../socket";
import ACTIONS from "../../utils/Actions";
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

export default function Editor({ spaceId }) {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.spaceReducer);

  const onChange = useCallback(
    (value) => {
      dispatch({ type: "patchCurrentData", payload: { fileData: value } });
      socket.emit(ACTIONS.CODE_CHANGE, { spaceId, change: value });
    },
    [dispatch, spaceId]
  );

  return (
    <CodeMirror
      value={state.currentData?.fileData}
      autoFocus
      height="100%"
      style={{ height: "100%", fontSize: state.fontSize }}
      theme={themeExtensions[state.theme] || aura}
      extensions={languageExtensions[state.language] || languageExtensions.javascript}
      onChange={onChange}
      onStatistics={(data) =>
        dispatch({
          type: "updateCursorPosition",
          payload: `${data.line.number}:${data.selectionAsSingle.head - data.line.from + 1}`,
        })
      }
    />
  );
}
