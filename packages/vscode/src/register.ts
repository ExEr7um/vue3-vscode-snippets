import type { ConfigurableSnippet } from "@vue3-snippets/core"

import { buildPreview, isInsideBlock } from "@vue3-snippets/core"
import * as vscode from "vscode"

/**
 * Registers a completion that inserts a configuration-driven snippet for every
 * language the snippet targets.
 *
 * In Vue files the snippet is only offered at the top level, like the static
 * snippets VS Code filters by the language of the block.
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
        provideCompletionItems(document, position) {
          const textBefore = document.getText().slice(0, document.offsetAt(position))

          if (language === "vue" && isInsideBlock(textBefore)) return []

          const configuration = vscode.workspace.getConfiguration(snippet.section, document)

          const body = snippet.buildBody((key, fallback) => configuration.get(key, fallback))

          const item = new vscode.CompletionItem(snippet.prefix, vscode.CompletionItemKind.Snippet)

          item.insertText = new vscode.SnippetString(body)
          item.detail = snippet.detail
          item.documentation = new vscode.MarkdownString(
            `${snippet.detail}. Can be configured with \`${snippet.section}\` settings.\n\`\`\`${language}\n${buildPreview(body)}\n\`\`\``,
          )

          return [item]
        },
      }),
    )
  }
}
