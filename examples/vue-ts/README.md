# simple-i18n-ts: Vue 3 example

A small Vue 3 + TypeScript + Vite app that uses [simple-i18n-ts](../../README.md) to switch between English and Spanish. It shows plain string messages, messages that are functions (`counter(count)`), messages containing HTML, and changing the language at runtime.

## Running the example

This example uses the library from this repository, not the published npm package (`"simple-i18n-ts": "link:..\\.."` in `package.json`). That means the library has to be built first.

Requires Node.js and [pnpm](https://pnpm.io/).

1. In the repository root, install dependencies. This also builds the library into `dist/`:

   ```sh
   pnpm install
   ```

2. Install the example's dependencies:

   ```sh
   cd examples/vue-ts
   pnpm install
   ```

3. Start the dev server:

   ```sh
   pnpm dev
   ```

   Open the URL it prints (normally http://localhost:5173). The page starts in your browser's language if it is English or Spanish, and in English otherwise. Use the **English** and **Espanol** buttons to switch.

If you change the library's code in `src/`, run `pnpm build` in the repository root again. The example uses the compiled `dist/` folder, not the source.

## Other commands

Run these in `examples/vue-ts`:

```sh
pnpm build     # type-check with vue-tsc, then build for production into dist/
pnpm preview   # serve the production build locally
pnpm test      # run the tests with Vitest
```

## Where to look

| File | What it shows |
|---|---|
| [src/locales/en.ts](src/locales/en.ts), [src/locales/es.ts](src/locales/es.ts) | The translations. Add a key to `en.ts` but not to `es.ts` and the type check fails. |
| [src/App.vue](src/App.vue) | Creates the reactive `I18N` instance and registers both languages. |
| [src/components/HelloWorld.vue](src/components/HelloWorld.vue) | Uses the messages in a template and switches language with `i18n.selectLang()`. |

## Recommended editor setup

[VS Code](https://code.visualstudio.com/) with the [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) extension, which provides type checking inside `.vue` files.
