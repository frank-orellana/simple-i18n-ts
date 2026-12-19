# simple-i18n-ts: plain JavaScript example

A small Vite app in plain JavaScript, with no framework, that uses [simple-i18n-ts](../../README.md) to switch between US English, British English and Spanish. It shows plain string messages, a message that is a function (`counter(count)`), a partial translation (British English only overrides the words spelled differently, like *colour*), and changing the language at runtime.

## Running the example

This example uses the library from this repository, not the published npm package (`"simple-i18n-ts": "link:../.."` in `package.json`). That means the library has to be built first.

Requires Node.js and [pnpm](https://pnpm.io/).

1. In the repository root, install dependencies. This also builds the library into `dist/`:

   ```sh
   pnpm install
   ```

2. Install the example's dependencies:

   ```sh
   cd examples/vanilla-js
   pnpm install
   ```

3. Start the dev server:

   ```sh
   pnpm dev
   ```

   Open the URL it prints (normally http://localhost:5173). The page starts in your browser's language if it is English or Spanish, and in US English otherwise. Use the flag buttons to switch.

If you change the library's code in `src/`, run `pnpm build` in the repository root again. The example uses the compiled `dist/` folder, not the source.

## Other commands

Run these in `examples/vanilla-js`:

```sh
pnpm build     # build for production into dist/
pnpm preview   # serve the production build locally
```

## Where to look

| File | What it shows |
|---|---|
| [index.html](index.html) | The page. Elements with a `data-i18n` attribute show the message with that key. |
| [src/main.js](src/main.js) | Creates the `I18N` instance, registers the languages, and redraws the page with `render()` after each change. |
| [src/locales/](src/locales/) | The translations, one file per language. [index.js](src/locales/index.js) lists the languages shown as buttons. |
| [src/locales/en-GB.js](src/locales/en-GB.js) | A partial translation: only the messages that differ from US English. |

## Type checking in JavaScript

`src/main.js` starts with `// @ts-check`, so editors such as VS Code check it with TypeScript's rules. If `es.js` is missing a key that `en.js` has, the `i18n.add('es', es)` line is flagged.
