# TODO

Follow-ups from the December 2026 audit (performance, security and good practices) that were not fixed in code. Fixed items went in as pull requests: safer copying of messages (`__proto__` keys), case-insensitive language matching with a `navigator.language` fallback, and CI.

## Good practices

- [ ] **Keys missing at run time.** TypeScript stops a translation from missing keys, but plain JavaScript callers can pass one anyway. Switching to it then keeps the previous language's text for the missing keys, not the default language's. `selectLang` could merge over the default language. This changes behavior, so it needs a decision.
- [ ] **Only the browser's first language is tried.** A browser set to `["fr", "es"]` gets the default language even when `es` is registered. `selectLang()` could walk `navigator.languages` for the best registered match. This changes which language is selected, so it needs a decision (and a README note).
- [ ] **Partial translations are merged when added.** Replacing the fallback language later does not update languages added with `addPartial` (documented in the JSDoc of `langs`). A lazy merge in `selectLang` would fix this, at the cost of a merge on every switch.
- [ ] **Compile target.** `tsconfig.json` targets ES2016, so object spreads compile to `Object.assign`. The package is ESM-only, so ES2018 or later would be safe for nearly all users and give slightly smaller output. It changes the emitted code, so it needs a decision.

## Performance

No changes needed. The library does a constant amount of work per language switch (one copy of the messages), and language matching is a map lookup plus, at most, one pass over the registered languages.
