/** Matches the tags of the root blocks of a Vue SFC, even a tag still being typed. */
const BLOCK_TAG = /<(\/?)(?:script|style|template)(?![\w-])(?:"[^"]*"|'[^']*'|[^"'>])*>?/g

/**
 * Builds the text shown as a preview of a snippet.
 *
 * Tab stops are dropped, and `name` stands for the name of the file.
 *
 * @param body Snippet body.
 * @returns The text without the snippet syntax.
 */
export function buildPreview(body: string): string {
  return body
    .replaceAll(/\$\{TM_\w+\/(?:\\.|[^/])*\/\$\{\d+:\/\w+\}\/\}/g, "Name")
    .replaceAll(/\$TM_\w+/g, "name")
    .replaceAll(/\$\{\d+\}/g, "")
    .replaceAll(/\\([$\\}])/g, "$1")
}

/**
 * Checks whether a position in a Vue SFC is inside one of its blocks.
 *
 * @param text Contents of the file before the position.
 * @returns `false` at the top level of the file.
 */
export function isInsideBlock(text: string): boolean {
  let depth = 0

  for (const [tag, slash] of text.matchAll(BLOCK_TAG)) {
    if (slash) depth -= 1
    else if (!tag.endsWith("/>")) depth += 1
  }

  return depth > 0
}
