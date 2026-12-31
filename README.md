# Vue 3 VS Code Snippets

100+ snippets for Vue 3, Vue Router, Pinia, Nuxt, Vitest and Histoire.

[![VS Marketplace version](https://vsmarketplacebadges.dev/version-short/exer7um.vue-3-vscode-snippets.svg?labelColor=18181B&color=4FC08D)](https://marketplace.visualstudio.com/items?itemName=exer7um.vue-3-vscode-snippets)
[![VS Marketplace installs](https://vsmarketplacebadges.dev/installs-short/exer7um.vue-3-vscode-snippets.svg?labelColor=18181B&color=4FC08D)](https://marketplace.visualstudio.com/items?itemName=exer7um.vue-3-vscode-snippets)
[![VS Marketplace rating](https://vsmarketplacebadges.dev/rating-short/exer7um.vue-3-vscode-snippets.svg?labelColor=18181B&color=4FC08D)](https://marketplace.visualstudio.com/items?itemName=exer7um.vue-3-vscode-snippets&ssr=false#review-details)
[![Open VSX downloads](https://img.shields.io/open-vsx/dt/exer7um/vue-3-vscode-snippets?labelColor=18181B&color=4FC08D&label=Open%20VSX%20downloads)](https://open-vsx.org/extension/exer7um/vue-3-vscode-snippets)
[![License](https://img.shields.io/github/license/ExEr7um/vue3-vscode-snippets?labelColor=18181B&color=4FC08D)](https://github.com/ExEr7um/vue3-vscode-snippets/blob/main/LICENSE)

![Typing vbase, vfor, vdefineprops and pstore, then changing what vbase inserts in the settings](images/demo.gif)

- **Made for Vue 3 only**: `<script setup>`, typed macros, Vapor mode and Composition API stores.
- **Configurable**: choose what [`vbase`](#vbase) and [`pstore`](#pstore) insert, down to the order of the blocks.
- **Tested**: the script and template snippets are checked with the TypeScript and Vue compilers.

## Installation

- **VS Code**: install it from the [VS Marketplace](https://marketplace.visualstudio.com/items?itemName=exer7um.vue-3-vscode-snippets), or search for `Vue 3 VS Code Snippets` in the Extensions view.
- **Cursor, Windsurf, VSCodium** and other editors based on VS Code: install it from [Open VSX](https://open-vsx.org/extension/exer7um/vue-3-vscode-snippets).
- **Command line**: `code --install-extension exer7um.vue-3-vscode-snippets`

VS Code 1.100 or newer is required, along with [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar), which adds support for `.vue` files.

## Usage

Type a prefix, pick the snippet and press `Tab` to insert it. Press `Tab` again to go through its placeholders.

The first letters of a prefix tell what the snippet is for:

| Snippets for          | Prefix | Example        |
| --------------------- | ------ | -------------- |
| Vue and Vue Router    | `v`    | `vdefineprops` |
| Pinia                 | `p`    | `pstore`       |
| Nuxt                  | `n`    | `nfetch`       |
| Vitest and Test Utils | `vi`   | `vibase`       |
| Histoire              | `h`    | `hbase`        |

Snippets are only suggested where they fit: template ones inside `<template>`, script ones inside `<script>` and in `.js` and `.ts` files, CSS ones inside `<style>` written in CSS, SCSS or Less, and `vbase` at the top level of a `.vue` file.

To see snippets above other suggestions, add this to your `settings.json`:

```json
{ "editor.snippetSuggestions": "top" }
```

## Configuration

### `vbase`

`vbase` can be fully configured in your `settings.json`, so there is no need to remember the other `vbase-*` snippets. By default it inserts a component with `<script setup lang="ts">`, a `<template>` with a `div` root tag and a scoped `SCSS` `<style>` block. It is only offered in files that have no blocks yet.

| Setting                             | Default                           | Description                                                                                                                      |
| ----------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `vueSnippets.vbase.scriptLang`      | `"ts"`                            | Language of the `<script>` block: `ts` or `js` (`js` omits the `lang` attribute)                                                 |
| `vueSnippets.vbase.scriptSetup`     | `true`                            | Use `<script setup>`                                                                                                             |
| `vueSnippets.vbase.scriptVapor`     | `false`                           | Use `<script vapor>`, the shorthand for `<script setup vapor>` (takes precedence over `scriptSetup`)                             |
| `vueSnippets.vbase.styleLang`       | `"scss"`                          | Language of the `<style>` block: `scss`, `sass`, `less`, `postcss`, `css`, `stylus` or `none` (`none` omits the `<style>` block) |
| `vueSnippets.vbase.styleScoped`     | `true`                            | Add the `scoped` attribute to the `<style>` block                                                                                |
| `vueSnippets.vbase.templateRootTag` | `"div"`                           | Root tag wrapping the cursor inside `<template>` (empty string omits the wrapper)                                                |
| `vueSnippets.vbase.blockOrder`      | `["script", "template", "style"]` | Order of the blocks; blocks not listed are omitted                                                                               |

For example, `<script setup>` without TypeScript, template first, plain unscoped CSS:

```json
{
  "vueSnippets.vbase.scriptLang": "js",
  "vueSnippets.vbase.styleLang": "css",
  "vueSnippets.vbase.styleScoped": false,
  "vueSnippets.vbase.blockOrder": ["template", "script", "style"]
}
```

### `pstore`

`pstore` is configurable too. By default it inserts a Composition API Pinia store with an `acceptHMRUpdate` block.

| Setting                  | Default         | Description                                                                                 |
| ------------------------ | --------------- | ------------------------------------------------------------------------------------------- |
| `vueSnippets.pstore.api` | `"composition"` | API style: `composition` (setup function) or `options` (`state`/`getters`/`actions` object) |
| `vueSnippets.pstore.hmr` | `true`          | Add the `acceptHMRUpdate` block                                                             |

For example, an Options API store without HMR:

```json
{ "vueSnippets.pstore.api": "options", "vueSnippets.pstore.hmr": false }
```

## Snippets

[Vue](#vue) · [Vue Router](#vue-router) · [Pinia](#pinia) · [Nuxt](#nuxt) · [Vitest](#vitest) · [Histoire](#histoire)

### Vue

#### Component

| Snippet       | Purpose                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `vbase`       | Base for Vue 3 File. [Configurable](#vbase), defaults to `<script setup>`, `TypeScript` and `SCSS` |
| `vbase-sass`  | Base for Vue 3 File with `<script setup>`, `TypeScript` and `SASS`                                 |
| `vbase-less`  | Base for Vue 3 File with `<script setup>`, `TypeScript` and `LESS`                                 |
| `vbase-pcss`  | Base for Vue 3 File with `<script setup>`, `TypeScript` and `PostCSS`                              |
| `vbase-css`   | Base for Vue 3 File with `<script setup>`, `TypeScript` and `CSS`                                  |
| `vbase-styl`  | Base for Vue 3 File with `<script setup>`, `TypeScript` and `Stylus`                               |
| `vbase-ns`    | Base for Vue 3 File with `<script setup>`, `TypeScript` and no style                               |
| `vbase-vapor` | Base for Vue 3 File with `<script vapor>`, `TypeScript` and `SCSS`                                 |
| `vbase-js`    | Base for Vue 3 File with `<script setup>`, `JavaScript` and `SCSS`                                 |

#### Template

| Snippet        | Purpose                                |
| -------------- | -------------------------------------- |
| `vfor`         | `v-for` statement                      |
| `vmodel`       | `v-model` directive                    |
| `von`          | `v-on` click handler                   |
| `vel-props`    | Component element with `props`         |
| `vslot-named`  | Named slot                             |
| `vimg`         | Image source binding                   |
| `vstyle`       | Inline style binding                   |
| `vstyle-obj`   | Inline style binding with objects      |
| `vclass`       | Class binding                          |
| `vclass-ter`   | Ternary class binding                  |
| `vtrans`       | Transition component                   |
| `vtrans-group` | Transition group component             |
| `vrlink`       | Router link                            |
| `vrlink-param` | Router link with param                 |
| `vsuspense`    | Suspense wrapper with fallback content |

#### Script

| Snippet                     | Purpose                           |
| --------------------------- | --------------------------------- |
| `vref`                      | `ref`                             |
| `vref-typed`                | `ref` with generic type argument  |
| `vreactive`                 | `reactive`                        |
| `vcomputed`                 | `computed`                        |
| `vwatch`                    | `watch`                           |
| `vwatcheffect`              | `watchEffect`                     |
| `vonmounted`                | `onMounted` hook                  |
| `vonbeforemount`            | `onBeforeMount` hook              |
| `vonbeforeupdate`           | `onBeforeUpdate` hook             |
| `vonupdated`                | `onUpdated` hook                  |
| `vonerrorcaptured`          | `onErrorCaptured` hook            |
| `vonunmounted`              | `onUnmounted` hook                |
| `vonbeforeunmount`          | `onBeforeUnmount` hook            |
| `vdefineprops`              | `defineProps`                     |
| `vdefineprops-withdefaults` | `defineProps` with `withDefaults` |
| `vdefineemits`              | `defineEmits`                     |
| `vsingleemit`               | Single emit for `defineEmits`     |
| `vdefineslots`              | `defineSlots`                     |
| `vsingleslot`               | Single slot for `defineSlots`     |
| `vdefineoptions`            | `defineOptions`                   |
| `vdefinemodel`              | `defineModel`                     |

#### CSS

| Snippet                          | Purpose                                      |
| -------------------------------- | -------------------------------------------- |
| `vcss-transition`                | Vue Transition styles                        |
| `vcss-transition-named`          | Vue Named Transition styles                  |
| `vcss-transition-tailwind`       | Vue Transition styles for Tailwind CSS       |
| `vcss-transition-named-tailwind` | Vue Named Transition styles for Tailwind CSS |
| `vcss-transition-group`          | Vue Transition Group styles                  |
| `vcss-transition-group-tailwind` | Vue Transition Group styles for Tailwind CSS |

### Vue Router

| Snippet              | Purpose                             |
| -------------------- | ----------------------------------- |
| `vrouter`            | Vue Router base                     |
| `vroute-named`       | Route with code splitting           |
| `vscrollbehavior`    | `scrollBehavior`                    |
| `vbeforeeach`        | Global guard `beforeEach`           |
| `vbeforeresolve`     | Global guard `beforeResolve`        |
| `vaftereach`         | Global guard `afterEach`            |
| `vbeforeenter`       | Per-route guard `beforeEnter`       |
| `vbeforerouteenter`  | Component guard `beforeRouteEnter`  |
| `vbeforerouteupdate` | Component guard `beforeRouteUpdate` |
| `vbeforerouteleave`  | Component guard `beforeRouteLeave`  |

### Pinia

| Snippet                | Purpose                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `pstore`               | Base code needed for a Pinia store file. [Configurable](#pstore), defaults to Composition API with HMR |
| `pstore-options`       | Base code needed for a Pinia store file with Options API                                               |
| `pstore-nohmr`         | Base code needed for a Pinia store file without HMR                                                    |
| `pstore-options-nohmr` | Base code needed for a Pinia store file with Options API and without HMR                               |

### Nuxt

#### Nuxt template

| Snippet       | Purpose                     |
| ------------- | --------------------------- |
| `nlink`       | Nuxt router link            |
| `nlink-param` | Nuxt router link with param |

#### Nuxt script

| Snippet           | Purpose                            |
| ----------------- | ---------------------------------- |
| `nfetch`          | `useFetch` composable              |
| `nfetch-lazy`     | `useLazyFetch` composable          |
| `nasyncdata`      | `useAsyncData` composable          |
| `nasyncdata-lazy` | `useLazyAsyncData` composable      |
| `npagemeta`       | `definePageMeta` composable        |
| `nseo`            | `useSeoMeta` composable            |
| `nseo-template`   | `useSeoMeta` composable - Template |
| `nplugin`         | Base code for Nuxt plugin          |
| `nmiddleware`     | Base code for Nuxt middleware      |
| `nserverroute`    | Base code for Nuxt server route    |

`nserverroute` imports `defineEventHandler` from `nuxt/server`, which works in Nuxt 4.6 and newer, including Nuxt 5. In older versions the function is auto-imported: the import is selected after inserting the snippet, so press `Backspace` to remove it.

### Vitest

| Snippet                   | Purpose                                 |
| ------------------------- | --------------------------------------- |
| `vibase`                  | Base for Vitest file                    |
| `vibase-vue`              | Base for Vitest file for Vue component  |
| `vibase-nuxt`             | Base for Vitest file for Nuxt component |
| `videscribe`              | `describe`                              |
| `videscribe-concurrent`   | `describe` - Concurrent                 |
| `viit`                    | `it`                                    |
| `viit-concurrent`         | `it` - Concurrent                       |
| `viit-async`              | `it` - Async                            |
| `viit-async-concurrent`   | `it` - Async Concurrent                 |
| `viit-todo`               | `it` - Todo                             |
| `vitest`                  | `test`                                  |
| `vitest-concurrent`       | `test` - Concurrent                     |
| `vitest-async`            | `test` - Async                          |
| `vitest-async-concurrent` | `test` - Async Concurrent               |
| `vitest-todo`             | `test` - Todo                           |
| `visnapshot`              | `toMatchSnapshot`                       |
| `visnapshot-inline`       | `toMatchInlineSnapshot`                 |

#### Vue Test Utils

| Snippet       | Purpose                  |
| ------------- | ------------------------ |
| `vimount`     | Vue Test Utils `mount`   |
| `vicomponent` | Vue Test Utils Component |

#### Nuxt Test Utils

| Snippet              | Purpose                            |
| -------------------- | ---------------------------------- |
| `vimount-suspended`  | Nuxt Test Utils `mountSuspended`   |
| `vimocknuxtimport`   | Nuxt Test Utils `mockNuxtImport`   |
| `vimockcomponent`    | Nuxt Test Utils `mockComponent`    |
| `viregisterendpoint` | Nuxt Test Utils `registerEndpoint` |

### Histoire

| Snippet                 | Purpose                              |
| ----------------------- | ------------------------------------ |
| `hconfig`               | Histoire config for Vue 3            |
| `hconfig-nuxt`          | Histoire config for Nuxt 3           |
| `hbase`                 | Base code for story                  |
| `hbase-variant`         | Base code for story with variant     |
| `hbase-grid`            | Base code for story with grid layout |
| `hvariant`              | Story variant                        |
| `hgrid`                 | Histoire grid layout                 |
| `hcontrols-base`        | Histoire controls base               |
| `hcontrols-button`      | Histoire controls - Button           |
| `hcontrols-buttongroup` | Histoire controls - Button Group     |
| `hcontrols-checkbox`    | Histoire controls - Checkbox         |
| `hcontrols-number`      | Histoire controls - Number           |
| `hcontrols-text`        | Histoire controls - Text             |
| `hcontrols-textarea`    | Histoire controls - Textarea         |

## Contributing

Ideas, bug reports and pull requests are welcome on [GitHub](https://github.com/ExEr7um/vue3-vscode-snippets).

To add a snippet:

1. Run `bun install`.
2. Add the snippet to a file in `snippets`.
3. Add it to the tables above.
4. Run `bun run test`: it checks the syntax of the snippet and that it is documented.

## Credits

Inspired by [vue-vscode-snippets](https://github.com/sdras/vue-vscode-snippets) by Sarah Drasner. Many snippets started there and were then reworked for Vue 3.

## License

[MIT](https://github.com/ExEr7um/vue3-vscode-snippets/blob/main/LICENSE) © 2022 Vasily Kuzin
