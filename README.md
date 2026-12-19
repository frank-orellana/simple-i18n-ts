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

### Basic usage

```ts
import { I18N } from 'simple-i18n-ts'

const en = {
  simple: 'Some text',
  complex: (num: number) => `There are ${num} things`,
  monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  formattedDate(day: number, month: number) {
    return `Today is ${this.monthNames[month]} ${day}`
  }
}
const es = {
  simple: 'Algún texto',
  complex: (num: number) => `Hay ${num} cosas`,
  monthNames: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
  formattedDate(day: number, month: number) {
    return `Hoy es ${day} de ${this.monthNames[month]}`
  }
}

const i18n = new I18N(en)
i18n.add('es', es) // TypeScript errors here if `es` is missing a key from `en`

const t = i18n.msg

i18n.selectLang('en')
console.log(t.simple) // => 'Some text'
console.log(t.complex(5)) // => 'There are 5 things'
console.log(t.formattedDate(2, 3)) // => 'Today is April 2'

i18n.selectLang('es')
console.log(t.simple) // => 'Algún texto'
console.log(t.complex(5)) // => 'Hay 5 cosas'
console.log(t.formattedDate(2, 3)) // => 'Hoy es 2 de Abril'
```

Messages can be strings, arrays, or functions, so plurals, interpolation and formatting are ordinary TypeScript.

`i18n.msg` is a single object that is updated in place when the language changes. A reference to it, like `t` above, always shows the current language.

### Choosing the language

- `new I18N(messages, langName = 'en')` registers the default language. Missing translations fall back to it.
- `selectLang('es')` switches language. Language tags are matched loosely, so `'es-MX'` falls back to `'es'` and then to the default language.
- `selectLang()` with no argument uses the browser's preferred language (`navigator.languages[0]`). The constructor calls it, so in a browser the user's language is selected automatically. Outside a browser it uses the default language.
- `currentLang` is the language that was requested. `realCurrentLang` is the language actually in use after fallback.

### Partial translations

Use `addPartial` for a language that only overrides some messages. Every other key comes from the fallback language, which is the default language unless you name another. For example, British English only needs the words spelled differently:

```ts
const en = {
  greeting: 'Hello',
  color: 'Color',
}

const i18n = new I18N(en)
i18n.addPartial('en-GB', { color: 'Colour' })

i18n.selectLang('en-GB')
i18n.msg.color    // => 'Colour'
i18n.msg.greeting // => 'Hello' (from en)
```

To fall back to a language other than the default, pass it as the third argument, e.g. `i18n.addPartial('es-AR', esAR, 'es')`.

### Translation files

Keep each language in its own file, for example in a `locales` folder. TypeScript files are recommended, because the key checking depends on them.

```ts
// locales/en.ts
export const en = {
  testString: "test",
}

// locales/es.ts
export const es = {
  testString: "prueba",
}
```

### Vue

Wrap the instance in `reactive` so templates re-render when the language changes:

```ts
// In <script setup>
import { reactive } from 'vue'
import { I18N } from 'simple-i18n-ts'
import { en } from './locales/en'
import { es } from './locales/es'

const i18n = reactive(new I18N(en))
i18n.add('es', es)

const t = i18n.msg // optional, keeps templates shorter
```

```html
<!-- In the template -->
<p>{{ t.testString }}</p>
<button @click="i18n.selectLang('es')">Español</button>
```

## Upgrading from 0.1

Typical usage (`new I18N`, `add`, `addPartial`, `selectLang`, `msg`) is unchanged. Update your code only if it uses one of these:

- **`langs` and `defaultLang` hold the messages directly.** Replace `i18n.langs.get('es')?.messages` with `i18n.langs.get('es')`, and `i18n.defaultLang.messages` with `i18n.defaultLang`.
- **The `Language`, `Messages` and `AddOptions` exports are removed.** Where you used `Messages` as a type constraint, use `object`, e.g. `<M extends object>`.
- **`addPartial` throws if the fallback language isn't registered yet.** Before, it silently registered nothing. Call `add` for the fallback language first.

## Example

[examples/vue-ts](examples/vue-ts) is a small Vue 3 + Vite app with an English/Spanish switcher. It uses this repository's code, not the npm package. To run it, follow the steps in [its README](examples/vue-ts/README.md#running-the-example).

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
