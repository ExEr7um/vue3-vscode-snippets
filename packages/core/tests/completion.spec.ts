import { describe, expect, test } from "vite-plus/test"

import { buildPreview, isInsideBlock } from "../src/completion"
import { PSTORE } from "../src/pstore"
import { VBASE } from "../src/vbase"

describe("buildPreview", () => {
  test.each([PSTORE, VBASE])("leaves no snippet syntax in $prefix", (snippet) => {
    expect(buildPreview(snippet.buildBody((_, fallback) => fallback))).not.toContain("$")
  })

  test("replaces the file name", () => {
    expect(buildPreview(PSTORE.buildBody((_, fallback) => fallback))).toContain(
      'export const useNameStore = defineStore("name", () => {',
    )
  })

  test("keeps escaped characters", () => {
    expect(buildPreview(String.raw`<div\$1>`)).toBe("<div$1>")
  })
})

describe("isInsideBlock", () => {
  test.each([
    ["an empty file", ""],
    ["a typed prefix", "vb"],
    ["a closed block", "<script setup>\n</script>\n\n"],
    ["nested templates", "<template>\n<template #a></template>\n</template>\n"],
    ["a self-closing template", '<template>\n<template v-if="a > b" />\n</template>\n'],
    ["an external block", '<script src="./a.ts" />\n'],
  ])("is false after %s", (_, text) => {
    expect(isInsideBlock(text)).toBe(false)
  })

  test.each([
    ["the script", '<script setup lang="ts" generic="T extends Set<string>">\n'],
    ["the template", "<template>\n\t<div>\n"],
    ["the template after a nested one", "<template>\n<template #a></template>\n"],
    ["the style", "<template>\n</template>\n\n<style scoped>\n"],
    ["an unfinished tag", "<script setup "],
  ])("is true in %s", (_, text) => {
    expect(isInsideBlock(text)).toBe(true)
  })
})
