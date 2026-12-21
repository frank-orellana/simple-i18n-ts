# simple-i18n-ts

A small internationalization (i18n) library for TypeScript and JavaScript projects. Translations are plain objects. TypeScript checks that every language has the same keys as the default one, so a missing or misspelled key shows up as a compile error, not as a blank on the page.

## Installation

```sh
pnpm add simple-i18n-ts
# or
npm install simple-i18n-ts
```

The package is published as an ES module.

## Usage

### 1. Write the translations

Keep each language in its own file. The default language (here English) defines the keys. Messages can be strings, arrays or functions, so interpolation and plurals are ordinary code.

```ts
// locales/en.ts
export const en = {
  nameLabel: 'Name',
  colorLabel: 'Favorite color',
  greeting: (name: string) => `Hello, ${name}!`,
  items: (count: number) => (count === 1 ? '1 item' : `${count} items`),
}

// locales/es.ts
export const es = {
  nameLabel: 'Nombre',
  colorLabel: 'Color favorito',
  greeting: (name: string) => `¡Hola, ${name}!`,
  items: (count: number) => (count === 1 ? '1 artículo' : `${count} artículos`),
}
```

### 2. Create the instance

Do this once, for example in `i18n.ts`, and import it wherever you need translations:

```ts
// i18n.ts
import { I18N } from 'simple-i18n-ts'
import { en } from './locales/en'
import { es } from './locales/es'

export const i18n = new I18N(en) // en is the default language
i18n.add('es', es)               // TypeScript errors here if es is missing a key from en

export const t = i18n.msg
```

The page starts in the browser's language if it has been added (a browser set to `es-MX` gets `es`), and in the default language otherwise. Language names match regardless of case, and `-` or `_` both work as the separator (`en-GB`, `en-gb` and `en_GB` are the same language).

### 3. Use the messages

```ts
t.nameLabel        // => 'Name'
t.greeting('Ana')  // => 'Hello, Ana!'
t.items(3)         // => '3 items'

i18n.selectLang('es')
t.nameLabel        // => 'Nombre'
t.greeting('Ana')  // => '¡Hola, Ana!'
```

`t` (`i18n.msg`) is a single object that is updated in place when the language changes, so a reference to it always shows the current language. The sections below show how to put messages on the page with each framework. They all use the `i18n.ts` file above.

### Vue

In `i18n.ts`, wrap the instance in `reactive` so templates update when the language changes:

```ts
export const i18n = reactive(new I18N(en)) // import { reactive } from 'vue'
```

Then use the messages in any template:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { i18n, t } from './i18n'

const name = ref('')
</script>

<template>
  <label for="name">{{ t.nameLabel }}</label>
  <input id="name" v-model="name" />
  <p>{{ t.greeting(name) }}</p>
  <button @click="i18n.selectLang('es')">Español</button>
</template>
```

### React

React doesn't notice when `i18n.msg` changes in place, so keep the language in React state. A small provider does this for the whole app:

```tsx
// I18nProvider.tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { i18n } from './i18n'

const I18nContext = createContext({ t: i18n.msg, setLang: (lang: string) => {} })

export function I18nProvider({ children }: { children: ReactNode }) {
  const [, setLangState] = useState(i18n.realCurrentLang)
  const setLang = (lang: string) => {
    i18n.selectLang(lang)
    setLangState(i18n.realCurrentLang) // re-renders the components below
  }
  return <I18nContext.Provider value={{ t: i18n.msg, setLang }}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)
```

Wrap your app in `<I18nProvider>`, then use the messages in any component:

```tsx
function NameField() {
  const { t, setLang } = useI18n()
  const [name, setName] = useState('')

  return (
    <>
      <label htmlFor="name">{t.nameLabel}</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <p>{t.greeting(name)}</p>
      <button onClick={() => setLang('es')}>Español</button>
    </>
  )
}
```

### Plain JavaScript

Without a framework, write the messages into the page yourself, and do it again after changing the language:

```html
<label for="name" id="name-label"></label>
<input id="name" />
<p id="greeting"></p>
<button id="spanish">Español</button>
```

```js
import { i18n, t } from './i18n.js'

const label = document.getElementById('name-label')
const input = document.getElementById('name')
const greeting = document.getElementById('greeting')

function render() {
  label.textContent = t.nameLabel
  greeting.textContent = t.greeting(input.value)
}

input.addEventListener('input', render)
document.getElementById('spanish').addEventListener('click', () => {
  i18n.selectLang('es')
  render()
})
render()
```

The translation files and `i18n.ts` work as plain `.js` files too. Add `// @ts-check` at the top of a JavaScript file and editors such as VS Code will still flag a translation that is missing a key.

### Choosing the language

- `new I18N(messages, langName = 'en')` registers the default language. Missing translations fall back to it.
- `selectLang('es')` switches language. Language tags are matched loosely, so `'es-MX'` falls back to `'es'` and then to the default language.
- The browser's preferred languages (`navigator.languages`, best first) are requested automatically when the instance is created; outside a browser, the default language is. The first one that matches a registered language is used, so with `['fr', 'es']` and only Spanish registered, Spanish is selected. `selectLang()` with no argument requests them again.
- `add` and `addPartial` switch to the language they register if it is the best match for the requested language. So registration order doesn't matter, and a language you selected explicitly is kept.
- `currentLang` is the language that was requested. `realCurrentLang` is the language actually in use after fallback.

### Partial translations

Use `addPartial` for a language that only overrides some messages. Every other key comes from the fallback language, which is the default language unless you name another. For example, British English only needs the words spelled differently:

```ts
i18n.addPartial('en-GB', { colorLabel: 'Favourite colour' })

i18n.selectLang('en-GB')
t.colorLabel // => 'Favourite colour'
t.nameLabel  // => 'Name' (from en)
```

To fall back to a language other than the default, pass it as the third argument, e.g. `i18n.addPartial('es-AR', esAR, 'es')`.

## Upgrading

Typical usage (`new I18N`, `add`, `addPartial`, `selectLang`, `msg`) works as before. These changes may affect you:

### From 0.2 to 1.0

- **`add` throws if the translation is missing a key of the default language.** TypeScript already flagged this. Plain JavaScript and JSON data used to show a blank or stale text instead. If you want a partial translation, use `addPartial`.
- **Browser languages are tried in order.** With `navigator.languages` set to `['fr', 'es']` and only Spanish registered, Spanish is selected. Before, only the first language was tried, so the default language was used.
- **Partial languages read their fallback when selected.** Replacing the fallback language later now updates them. Before, they kept the messages from the time they were added.
- **`addPartial` refuses a fallback chain that loops back to the language being added.**
- **The compiled output targets ES2020** (it was ES2016). Object spreads are no longer compiled to `Object.assign`. This needs Node 14 or later, or a browser released from 2020 on.

### From 0.1 to 0.2

- **`langs` and `defaultLang` hold the messages directly.** Replace `i18n.langs.get('es')?.messages` with `i18n.langs.get('es')`, and `i18n.defaultLang.messages` with `i18n.defaultLang`.
- **The `Language`, `Messages` and `AddOptions` exports are removed.** Where you used `Messages` as a type constraint, use `object`, e.g. `<M extends object>`.
- **`addPartial` throws if the fallback language isn't registered yet.** Before, it silently registered nothing. Call `add` for the fallback language first.
- **`add` and `addPartial` can change the selected language.** When the language they register is the best match for the requested one, they switch to it. In 0.1 the browser's language was only checked in the constructor, before your other languages were added, so it was effectively ignored. If you called `selectLang()` after registering languages to work around this, you can remove that call.

## Examples

Each example is a small Vite app with flag buttons to switch language, including British English as a partial translation. They use this repository's code, not the npm package. To run one, follow the steps in its README.

- [examples/vue-ts](examples/vue-ts): Vue 3 + TypeScript, six languages.
- [examples/react-ts](examples/react-ts): React + TypeScript, with a context provider and a `useI18n()` hook.
- [examples/vanilla-js](examples/vanilla-js): plain JavaScript, no framework.

## Development

Requires Node.js and [pnpm](https://pnpm.io/).

```sh
pnpm install      # also builds the library into dist/
pnpm test         # run the tests in watch mode
pnpm coverage     # run the tests once with a coverage report
pnpm build        # compile src/ into dist/
pnpm lint         # check the code with ESLint
pnpm format       # format the code with Prettier
```

## License

MIT
