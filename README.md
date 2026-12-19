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
i18n.selectLang()                // start in the browser's language

export const t = i18n.msg
```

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
- `selectLang()` with no argument uses the browser's preferred language (`navigator.languages[0]`), or the default language outside a browser. Call it after registering all your languages: the constructor also calls it, but at that point only the default language exists.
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

## Upgrading from 0.1

Typical usage (`new I18N`, `add`, `addPartial`, `selectLang`, `msg`) is unchanged. Update your code only if it uses one of these:

- **`langs` and `defaultLang` hold the messages directly.** Replace `i18n.langs.get('es')?.messages` with `i18n.langs.get('es')`, and `i18n.defaultLang.messages` with `i18n.defaultLang`.
- **The `Language`, `Messages` and `AddOptions` exports are removed.** Where you used `Messages` as a type constraint, use `object`, e.g. `<M extends object>`.
- **`addPartial` throws if the fallback language isn't registered yet.** Before, it silently registered nothing. Call `add` for the fallback language first.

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
