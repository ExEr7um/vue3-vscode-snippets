import type { ConfigurableSnippet } from "@vue3-snippets/core"

import * as vscode from "vscode"

/** Matches the opening tag of a Vue SFC block. */
const BLOCK = /<(?:script|template|style)[\s>]/

/** Matches the tab stops and variables of a snippet body. */
const SNIPPET_SYNTAX = /\$\{TM_.*?\/\}|\$TM_\w+|\$\{\d+\}/g

/**
 * Registers a completion that inserts a configuration-driven snippet for every
 * language the snippet targets.
 *
 * Vue snippets insert a whole file, so they are not offered once it has blocks.
 *
 * @param context Extension context provided by VS Code.
 * @param snippet Snippet definition to register.
 */
export function registerConfigurableSnippet(
  context: vscode.ExtensionContext,
  snippet: ConfigurableSnippet,
): void {
  for (const language of snippet.languages) {
    context.subscriptions.push(
      vscode.languages.registerCompletionItemProvider(language, {
        provideCompletionItems(document) {
          if (language === "vue" && BLOCK.test(document.getText())) return []

          const configuration = vscode.workspace.getConfiguration(snippet.section, document)

          const body = snippet.buildBody((key, fallback) => configuration.get(key, fallback))

          const item = new vscode.CompletionItem(snippet.prefix, vscode.CompletionItemKind.Snippet)

          item.insertText = new vscode.SnippetString(body)
          item.detail = snippet.detail
          item.documentation = new vscode.MarkdownString(
            `${snippet.detail}. Can be configured with \`${snippet.section}\` settings.\n\`\`\`${language}\n${body.replaceAll(SNIPPET_SYNTAX, "")}\n\`\`\``,
          )

          return [item]
        },
      }),
    )
  }
}
