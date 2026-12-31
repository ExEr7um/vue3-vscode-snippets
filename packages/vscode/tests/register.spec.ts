import type { ConfigurableSnippet } from "@vue3-snippets/core"
import type { CompletionItem, CompletionItemProvider } from "vscode"

import { defineSnippet } from "@vue3-snippets/core"
import { beforeEach, describe, expect, test } from "vite-plus/test"

import { registerConfigurableSnippet } from "../src/register"
import { languages, setSettings, workspace } from "./mocks/vscode"

const snippet: ConfigurableSnippet = defineSnippet<{ loud: boolean; what: string }>({
  buildBody: (config) => `${config.what}${config.loud ? "!" : ""}`,
  defaults: { loud: false, what: "BODY" },
  detail: "Fake snippet",
  languages: ["vue", "typescript"],
  normalize: (config) => ({ ...config, what: config.what.toUpperCase() }),
  prefix: "fake",
  section: "vueSnippets.fake",
  settings: [
    { key: "loud", markdownDescription: "Shout." },
    { key: "what", markdownDescription: "What to say." },
  ],
  variants: [
    {
      config: { loud: true },
      description: "A loud fake snippet",
      name: "Fake Loud",
      suffix: "loud",
    },
  ],
})

/**
 * Collects the completion items offered in a document.
 *
 * @param text Contents of the document.
 * @param language Language of the document.
 * @returns The items offered by the provider of the language.
 */
function complete(text = "", language = "vue"): CompletionItem[] {
  const provider = register().find(([registered]) => registered === language)?.[1]

  return provider?.provideCompletionItems(
    { getText: () => text } as never,
    undefined as never,
    undefined as never,
    undefined as never,
  ) as CompletionItem[]
}

/**
 * Reads the body the only offered completion item inserts.
 *
 * @returns The inserted snippet body.
 */
function insert(): string {
  const [item] = complete()

  return (item?.insertText as { value: string }).value
}

/**
 * Registers {@link snippet} and returns the recorded provider registrations.
 *
 * @returns The `[language, provider]` pairs passed to VS Code.
 */
function register(): [string, CompletionItemProvider][] {
  const subscriptions: unknown[] = []

  registerConfigurableSnippet({ subscriptions } as never, snippet)

  return languages.registerCompletionItemProvider.mock.calls as [string, CompletionItemProvider][]
}

describe("registerConfigurableSnippet", () => {
  beforeEach(() => {
    languages.registerCompletionItemProvider.mockClear()
    setSettings({})
  })

  test("registers a provider for every language", () => {
    const languagesRegistered = register().map(([language]) => language)

    expect(languagesRegistered).toStrictEqual(["vue", "typescript"])
  })

  test("builds a completion item from the snippet definition", () => {
    const [item] = complete()

    expect(item?.label).toBe("fake")
    expect(item?.detail).toBe("Fake snippet")
    expect((item?.documentation as { value: string }).value).toContain("vueSnippets.fake")
  })

  test("falls back to the defaults when nothing is configured", () => {
    expect(insert()).toBe("BODY")
  })

  test("reads every setting of the section", () => {
    setSettings({ loud: true, what: "hello" })

    expect(insert()).toBe("HELLO!")
  })

  test("reads the settings of the folder the document belongs to", () => {
    complete()

    expect(workspace.getConfiguration).toHaveBeenLastCalledWith(
      "vueSnippets.fake",
      expect.objectContaining({ getText: expect.any(Function) as unknown }),
    )
  })

  test("leaves the snippet syntax out of the preview", () => {
    setSettings({
      what: "use${TM_FILENAME_BASE/(.*)/${1:/pascalcase}/}Store($TM_FILENAME_BASE)${0}",
    })

    const [item] = complete()

    expect((item?.documentation as { value: string }).value).toContain("\nUSESTORE()\n")
  })

  test("offers nothing in a Vue file that has blocks", () => {
    expect(complete("fake")).toHaveLength(1)
    expect(complete("<script setup>\nfake\n</script>\n")).toStrictEqual([])
  })

  test("offers the snippet in any other file", () => {
    expect(complete("const template = `<template>`\n", "typescript")).toHaveLength(1)
  })
})
