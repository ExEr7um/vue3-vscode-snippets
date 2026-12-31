import { compileTemplate, parse } from "@vue/compiler-sfc"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import { describe, expect, test } from "vite-plus/test"

import type { SnippetEntry } from "../src/types"

import { GENERATED_FILES } from "../src/generate"
import { SNIPPET_LANGUAGES } from "../src/languages"
import { PSTORE } from "../src/pstore"
import { VBASE } from "../src/vbase"

/** Directory holding the hand-written snippet files. */
const SNIPPETS = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "..",
  "snippets",
)

/**
 * Contexts a script snippet can be meant for, from a whole file to an object
 * member. The snippet replaces `%s`.
 */
const SCRIPT_CONTEXTS = [
  "%s",
  "const value = %s",
  "const value = {%s}",
  "const value = [%s]",
  "type Value = {%s}",
]

/** Matches a template snippet made of attributes rather than elements. */
const ATTRIBUTE = /^[:@]/

/** Matches a tab stop that lost its `$` and would be inserted as plain text. */
const BROKEN_TAB_STOP = /(?<!\$)\{\d+[:|}]/

/**
 * Drops the default text of every placeholder, as if the user had replaced it.
 *
 * Syntax caught inside a placeholder disappears with it, so a snippet relying
 * on such syntax stops being valid.
 *
 * @param body Snippet body.
 * @returns The body with bare tab stops.
 */
function dropPlaceholders(body: string): string {
  return body.replaceAll(/\$\{(\d+):(?:\\.|[^\\}])*\}/g, "$${$1}")
}

/**
 * Expands a snippet body the way an editor would for an untouched insertion.
 *
 * Tab stops without a placeholder become a `value` identifier, so that spots
 * left for the user to fill do not count as syntax errors. A choice becomes its
 * first option.
 *
 * @param body Snippet body.
 * @returns The inserted text.
 */
function expand(body: string): string {
  return body
    .replaceAll(/\$\{TM_\w+\/(?:\\.|[^/])*\/(?:\$\{[^}]*\})?\/\w*\}/g, "Name")
    .replaceAll(/\$\{?TM_\w+\}?/g, "Name")
    .replaceAll(/\$\{\d+:((?:\\.|[^\\}])*)\}/g, "$1")
    .replaceAll(/\$\{\d+\|(\w+),[\w,]*\|\}/g, "$1")
    .replaceAll(/\$\{\d+\}|\$\d+/g, "value")
    .replaceAll(/\\([$\\}])/g, "$1")
}

/**
 * Collects the syntax errors of a script snippet.
 *
 * @param code Expanded snippet.
 * @returns The errors, or an empty list when any of the contexts accepts it.
 */
function findScriptErrors(code: string): string[] {
  const results = SCRIPT_CONTEXTS.map((context) =>
    (
      ts.transpileModule(
        context.replace("%s", () => code),
        {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
          reportDiagnostics: true,
        },
      ).diagnostics ?? []
    ).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")),
  )

  return results.some((errors) => errors.length === 0) ? [] : (results[0] ?? [])
}

/**
 * Collects the syntax errors of a template snippet or a whole Vue SFC.
 *
 * @param code Expanded snippet.
 * @returns The errors reported by the Vue compiler.
 */
function findTemplateErrors(code: string): string[] {
  const { descriptor, errors } = parse(wrapTemplate(code))

  const compiled = compileTemplate({
    filename: "Snippet.vue",
    id: "snippet",
    source: descriptor.template?.content ?? "",
  })

  return [...errors, ...compiled.errors].map(String)
}

/**
 * Collects every snippet with the languages it is offered for.
 *
 * @returns The snippets as `[prefix, languages, body]` rows.
 */
async function readSnippets(): Promise<[string, string[], string][]> {
  const entries = await readdir(SNIPPETS, { recursive: true, withFileTypes: true })

  const files = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
      .map(async (entry) => {
        const file = path.join(entry.parentPath, entry.name)
        const contents = await readFile(file, "utf8")

        return [
          path.relative(SNIPPETS, file).replace(".json", ""),
          JSON.parse(contents) as Record<string, SnippetEntry>,
        ] as const
      }),
  )

  const defaults = [PSTORE, VBASE].map(
    ({ buildBody, languages, prefix }): [string, string[], string] => [
      prefix,
      languages,
      buildBody((_, fallback) => fallback),
    ],
  )

  return [
    ...defaults,
    ...[...files, ...Object.entries(GENERATED_FILES)].flatMap(([name, snippets]) =>
      Object.values(snippets).map((snippet): [string, string[], string] => [
        snippet.prefix,
        SNIPPET_LANGUAGES[name] ?? [],
        snippet.body.join("\n"),
      ]),
    ),
  ]
}

/**
 * Places a template snippet where the user would insert it: attributes go on an
 * element and named slots inside a component.
 *
 * @param code Expanded snippet.
 * @returns A Vue SFC containing the snippet.
 */
function wrapTemplate(code: string): string {
  if (code.startsWith("<script")) return code
  if (ATTRIBUTE.test(code)) return `<template><div ${code} /></template>`
  if (code.startsWith("<template #")) return `<template><Parent>${code}</Parent></template>`

  return `<template>${code}</template>`
}

const snippets = await readSnippets()

describe("snippet syntax", () => {
  test.each(snippets.filter(([, languages]) => languages.includes("typescript")))(
    "%s is a valid script",
    (_prefix, _languages, body) => {
      expect(findScriptErrors(expand(body))).toStrictEqual([])
    },
  )

  test.each(
    snippets.filter(([, languages]) => languages.includes("html") || languages.includes("vue")),
  )("%s is a valid template", (_prefix, _languages, body) => {
    expect(findTemplateErrors(expand(body))).toStrictEqual([])
  })

  test.each(snippets.filter(([, languages]) => !languages.includes("css")))(
    "%s stays valid once its placeholders are filled in",
    (_prefix, languages, body) => {
      const isTemplate = languages.includes("html") || languages.includes("vue")
      const code = expand(dropPlaceholders(body))

      expect(isTemplate ? findTemplateErrors(code) : findScriptErrors(code)).toStrictEqual([])
    },
  )

  test.each(snippets)("%s has no tab stop missing its `$`", (_prefix, _languages, body) => {
    expect(body).not.toMatch(BROKEN_TAB_STOP)
  })
})
