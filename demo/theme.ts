import vitesse from "shiki/themes/vitesse-dark.mjs"

/** Vitesse Dark with brighter tags, on the green background of the demo. */
export const THEME = {
  ...(JSON.parse(
    JSON.stringify(vitesse)
      .replaceAll(/#4d9375/gi, "#4cc38f")
      .replaceAll("#666666", "#82978f"),
  ) as typeof vitesse),
  colors: {
    "editor.background": "#111d1a",
    "editor.foreground": "#dbe7e1",
    "editor.lineHighlightBackground": "#16251f",
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": "#1f5040",
    "editor.snippetFinalTabstopHighlightBorder": "#00000000",
    "editor.snippetTabstopHighlightBackground": "#42b88333",
    "editorCursor.foreground": "#42b883",
    "editorLineNumber.activeForeground": "#8fb3a5",
    "editorLineNumber.foreground": "#3d574e",
    "editorSuggestWidget.background": "#172722",
    "editorSuggestWidget.border": "#2f4a41",
    "editorSuggestWidget.focusHighlightForeground": "#5fdba4",
    "editorSuggestWidget.foreground": "#cfe0d8",
    "editorSuggestWidget.highlightForeground": "#42b883",
    "editorSuggestWidget.selectedBackground": "#24443a",
    "editorSuggestWidget.selectedForeground": "#ffffff",
    focusBorder: "#00000000",
    "symbolIcon.snippetForeground": "#42b883",
    "widget.shadow": "#00000066",
  },
  name: "demo",
}
