import "@fontsource-variable/inter"
import "@fontsource-variable/jetbrains-mono"
import { shikiToMonaco } from "@shikijs/monaco"
import * as monaco from "monaco-editor"
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker"
import { createHighlighter } from "shiki"

import type { SnippetEntry } from "../packages/core/src/index"

import {
  CONFIGURABLE_SNIPPETS,
  GENERATED_FILES,
  SNIPPET_LANGUAGES,
} from "../packages/core/src/index"
import { THEME } from "./theme"

/** Window of the demo: `left` is only visible in the split view. */
type Side = "left" | "right"

interface Snippet {
  buildBody: () => string
  detail: string
  languages: string[]
  prefix: string
}

const VUE_ICON = `<svg viewBox="0 0 256 221"><path fill="#42b883" d="M204.8 0H256L128 220.8 0 0h97.92L128 51.2 157.44 0h47.36Z"/><path fill="#42b883" d="m0 0 128 220.8L256 0h-51.2L128 132.48 50.56 0H0Z"/><path fill="#35495e" d="M50.56 0 128 133.12 204.8 0h-47.36L128 51.2 97.92 0H50.56Z"/></svg>`

/** Tab icons, keyed by the language of the file. */
const ICONS: Record<string, string> = {
  jsonc: `<svg viewBox="0 0 16 16"><text x="8" y="12" font-size="13" font-weight="700" text-anchor="middle" fill="#e6c07b" font-family="JetBrains Mono Variable">{}</text></svg>`,
  typescript: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#3178c6"/><text x="8.4" y="12.4" font-size="8.6" font-weight="800" text-anchor="middle" fill="#fff" font-family="Inter Variable">TS</text></svg>`,
  vue: VUE_ICON,
}

/** Matches the tags opening and closing the blocks of a Vue file. */
const BLOCK_TAG = /^<\/?(?:script|style|template)/

/** Libraries listed on the title card. */
const LIBRARIES = ["Vue", "Vue Router", "Nuxt", "Pinia", "Vitest", "Histoire"]

/** Extension settings, filled from the `settings.json` shown in the demo. */
const settings: Record<string, unknown> = {}

const snippets = collectSnippets()

Object.assign(globalThis, { MonacoEnvironment: { getWorker: () => new EditorWorker() } })

const highlighter = await createHighlighter({
  langs: ["css", "jsonc", "postcss", "scss", "typescript", "vue"],
  themes: [THEME],
})

for (const id of ["jsonc", "typescript", "vue"]) monaco.languages.register({ id })
shikiToMonaco(highlighter, monaco)

// Only the editor is needed, not the TypeScript language service
monaco.typescript.typescriptDefaults.setModeConfiguration({})

monaco.languages.registerCompletionItemProvider(["typescript", "vue"], {
  provideCompletionItems(model, position) {
    const { endColumn, startColumn, word } = model.getWordUntilPosition(position)

    if (!word) return { suggestions: [] }

    const language = getLanguageAt(model, position.lineNumber)

    return {
      suggestions: snippets
        .filter(({ languages, prefix }) => languages.includes(language) && prefix[0] === word[0])
        .map(({ buildBody, detail, prefix }) => ({
          insertText: buildBody(),
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          kind: monaco.languages.CompletionItemKind.Snippet,
          label: { description: detail, label: prefix },
          range: new monaco.Range(position.lineNumber, startColumn, position.lineNumber, endColumn),
        })),
    }
  },
})

await Promise.all([
  document.fonts.load('500 14px "JetBrains Mono Variable"'),
  document.fonts.load('600 14px "Inter Variable"'),
])

const editors = { left: createEditor("left", 13), right: createEditor("right", 14.5) }

monaco.editor.remeasureFonts()

const chips = LIBRARIES.map((name) => `<span>${name}</span>`).join("")

find("#card").innerHTML = [
  VUE_ICON,
  `<h1>${Math.floor(snippets.length / 100) * 100}+ snippets for Vue 3</h1>`,
  `<div class="chips">${chips}</div>`,
].join("")

/** Controls of the page, called by `render.ts`. */
const demo = {
  // Reads the extension settings from the left window.
  applySettings() {
    Object.assign(settings, JSON.parse(editors.left.getValue()))
  },
  // Moves the current line of the left window up.
  moveLineUp() {
    editors.left.trigger("demo", "editor.action.moveLinesUpAction", undefined)
  },
  // Opens a new file in one of the windows.
  open(side: Side, name: string, language: string, value = "") {
    const uri = monaco.Uri.parse(`file:///${side}/${name}`)

    monaco.editor.getModel(uri)?.dispose()
    editors[side].setModel(monaco.editor.createModel(value, language, uri))
    editors[side].focus()
    find(`#${side} .tab`).innerHTML = `${ICONS[language] ?? ""}${name}`
  },
  // Selects a part of a line, or places the cursor when there is no end.
  select(side: Side, line: number, start: number, end = start) {
    editors[side].setSelection(new monaco.Selection(line, start, line, end))
    editors[side].focus()
  },
  // Shows the pressed keys.
  setKeys(keys: string[]) {
    find("#keys").innerHTML = keys
      .map((key) => `<kbd class="${key.length > 1 ? "accent" : ""}">${key}</kbd>`)
      .join("")
  },
  // Shows both windows side by side.
  setSplit() {
    document.body.classList.add("split")
    editors.right.updateOptions({ fontSize: 13 })
  },
  // Sets inline styles of an element.
  setStyle(selector: string, style: Partial<CSSStyleDeclaration>) {
    Object.assign(find(selector).style, style)
  },
  // Sets the caption above the windows.
  setTitle(title: string) {
    find("#title").textContent = title
  },
}

export type Demo = typeof demo

Object.assign(globalThis, { demo })
document.body.dataset.ready = "true"

/**
 * Collects the snippets of the extension from the sources of the repository.
 *
 * @returns The configurable, generated and hand-written snippets.
 */
function collectSnippets(): Snippet[] {
  const files = Object.entries(
    import.meta.glob<Record<string, SnippetEntry>>("../snippets/**/*.json", {
      eager: true,
      import: "default",
    }),
  ).map(
    ([file, entries]) => [file.replace("../snippets/", "").replace(".json", ""), entries] as const,
  )

  return [
    ...CONFIGURABLE_SNIPPETS.map(({ buildBody, detail, languages, prefix, section }) => ({
      buildBody: () => buildBody((key, fallback) => settings[`${section}.${key}`] ?? fallback),
      detail,
      languages,
      prefix,
    })),
    ...[...files, ...Object.entries(GENERATED_FILES)].flatMap(([file, entries]) =>
      Object.values(entries).map(({ body, description, prefix }) => ({
        buildBody: () => body.join("\n"),
        detail: description,
        languages: SNIPPET_LANGUAGES[file] ?? [],
        prefix,
      })),
    ),
  ]
}

/**
 * Creates the editor of a window, set up to look the same in every frame.
 *
 * @param side Window to create the editor in.
 * @param fontSize Font size of the editor.
 * @returns The created editor.
 */
function createEditor(side: Side, fontSize: number): monaco.editor.IStandaloneCodeEditor {
  return monaco.editor.create(find(`#${side} .editor`), {
    autoClosingBrackets: "never",
    autoClosingQuotes: "never",
    automaticLayout: true,
    bracketPairColorization: { enabled: false },
    contextmenu: false,
    cursorBlinking: "solid",
    cursorWidth: 2,
    detectIndentation: false,
    folding: false,
    fontFamily: "JetBrains Mono Variable",
    fontSize,
    guides: { indentation: false },
    hideCursorInOverviewRuler: true,
    lineDecorationsWidth: 10,
    lineHeight: 21.5,
    lineNumbersMinChars: 3,
    links: false,
    matchBrackets: "never",
    minimap: { enabled: false },
    occurrencesHighlight: "off",
    overviewRulerLanes: 0,
    quickSuggestions: { comments: true, other: true, strings: true },
    quickSuggestionsDelay: 0,
    scrollbar: { horizontal: "hidden", vertical: "hidden" },
    scrollBeyondLastLine: false,
    selectionHighlight: false,
    stickyScroll: { enabled: false },
    suggest: { snippetsPreventQuickSuggestions: false },
    tabSize: 2,
    theme: "demo",
    wordBasedSuggestions: "off",
  })
}

/**
 * Finds an element that is known to be on the page.
 *
 * @param selector CSS selector of the element.
 * @returns The found element.
 */
function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)

  if (!element) throw new Error(`There is no ${selector} on the page`)

  return element
}

/**
 * Finds the language VS Code would offer snippets for at a line of a file.
 *
 * @param model Opened file.
 * @param line Line of the cursor.
 * @returns The language of the surrounding block, or of the file itself.
 */
function getLanguageAt(model: monaco.editor.ITextModel, line: number): string {
  if (model.getLanguageId() !== "vue") return model.getLanguageId()

  const block = model
    .getLinesContent()
    .slice(0, line - 1)
    .findLast((content) => BLOCK_TAG.test(content))

  if (block?.startsWith("<script")) return "typescript"
  if (block?.startsWith("<style")) return "scss"
  if (block?.startsWith("<template")) return "html"

  return "vue"
}
