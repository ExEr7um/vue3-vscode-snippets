import type { ConfigurableSnippet, SettingSchema, SnippetDefinition } from "./types"

/**
 * Erases the configuration type of a snippet definition.
 *
 * The configuration shape only matters while the snippet is being declared:
 * everything downstream — the settings schema, the ready-made variants and the
 * completion — works the same for every snippet. Erasing the type here lets
 * them all be handled by a single list instead of one branch per snippet.
 *
 * @template TConfig Configuration of the snippet.
 * @param definition Snippet declaration to erase.
 * @returns The snippet with its configuration resolved and its variants built.
 */
export function defineSnippet<TConfig extends object>(
  definition: SnippetDefinition<TConfig>,
): ConfigurableSnippet {
  const { buildBody, defaults, normalize } = definition

  const build = (config: TConfig): string => buildBody(normalize ? normalize(config) : config)

  return {
    buildBody: (read) =>
      build(
        Object.fromEntries(
          definition.settings.map((setting) => [
            setting.key,
            resolveSetting(setting, read(setting.key, defaults[setting.key]), defaults),
          ]),
        ) as TConfig,
      ),
    detail: definition.detail,
    languages: definition.languages,
    prefix: definition.prefix,
    section: definition.section,
    settings: definition.settings.map((setting) => ({
      ...setting,
      default: defaults[setting.key],
    })),
    variants: Object.fromEntries(
      definition.variants.map((variant) => [
        variant.name,
        {
          body: build({ ...defaults, ...variant.config }).split("\n"),
          description: variant.description,
          prefix: `${definition.prefix}-${variant.suffix}`,
        },
      ]),
    ),
  }
}

/**
 * Falls back to the default when a setting holds a value it does not accept.
 *
 * Editors report whatever is written in the settings file, so a `null` or a
 * misspelled value would otherwise break the completion or leak into the body.
 * List items are left to the `normalize` step of the snippet.
 *
 * @template TConfig Configuration of the snippet.
 * @param setting Schema of the setting.
 * @param value Value reported by the editor.
 * @param defaults Default configuration of the snippet.
 * @returns The reported value, or the default when it is not valid.
 */
function resolveSetting<TConfig extends object>(
  setting: SettingSchema<TConfig>,
  value: unknown,
  defaults: TConfig,
): unknown {
  const fallback = defaults[setting.key]

  if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback
  if (typeof value !== typeof fallback) return fallback
  if (setting.enum && !setting.enum.includes(value as string)) return fallback

  return value
}
