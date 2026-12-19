# simple-i18n-ts: React example

A small React + TypeScript + Vite app that uses [simple-i18n-ts](../../README.md) to switch between US English, British English and Spanish. It shows plain string messages, a message that is a function (`counter(count)`), a partial translation (British English only overrides the words spelled differently, like *colour*), and changing the language at runtime.

## Running the example

This example uses the library from this repository, not the published npm package (`"simple-i18n-ts": "link:../.."` in `package.json`). That means the library has to be built first.

Requires Node.js and [pnpm](https://pnpm.io/).

1. In the repository root, install dependencies. This also builds the library into `dist/`:

   ```sh
   pnpm install
   ```

2. Install the example's dependencies:

   ```sh
   cd examples/react-ts
   pnpm install
   ```

3. Start the dev server:

   ```sh
   pnpm dev
   ```

   Open the URL it prints (normally http://localhost:5173). The page starts in your browser's language if it is English or Spanish, and in US English otherwise. Use the flag buttons to switch.

If you change the library's code in `src/`, run `pnpm build` in the repository root again. The example uses the compiled `dist/` folder, not the source.

## Other commands

Run these in `examples/react-ts`:

```sh
pnpm build     # type-check with tsc, then build for production into dist/
pnpm preview   # serve the production build locally
```

## Where to look

| File | What it shows |
|---|---|
| [src/i18n.tsx](src/i18n.tsx) | Creates the `I18N` instance, registers the languages, and provides `I18nProvider` and the `useI18n()` hook. The language is kept in React state, because React can't see `i18n.msg` change in place. |
| [src/App.tsx](src/App.tsx) | Uses the messages with `useI18n()` and switches language with `setLang()`. |
| [src/locales/](src/locales/) | The translations, one file per language. Add a key to `en.ts` but not to `es.ts` and the type check fails. [index.ts](src/locales/index.ts) lists the languages shown as buttons. |
| [src/locales/en-GB.ts](src/locales/en-GB.ts) | A partial translation: only the messages that differ from US English. |
