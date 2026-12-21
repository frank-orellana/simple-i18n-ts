# AGENTS.md

Guidance for coding agents working on this repository. For how to *use* the library, see [README.md](README.md).

## What this is

`simple-i18n-ts` is a small, dependency-free i18n library published to npm as an ES module.

- [src/i18n.ts](src/i18n.ts): the `I18N` class. Its exports are the whole public API.
- [src/tools.ts](src/tools.ts): `matchLang`, which picks the best registered language for a language tag. Internal, not exported from the package.
- [src/\_\_tests\_\_/](src/__tests__/): Vitest tests. They are not part of the build.
- [examples/](examples/): Vue, React and plain JavaScript demo apps (see below).

## Commands

Run from the repository root:

```sh
pnpm install     # also builds dist/ (prepare script)
pnpm build       # deletes dist/, then compiles src/ into it
pnpm test        # Vitest in watch mode; use `pnpm vitest run` for a single run
pnpm coverage    # single run with a coverage report
pnpm lint        # ESLint (typescript-eslint)
```

Before finishing a change, run `pnpm lint`, `pnpm vitest run` and `pnpm build`. CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs the same checks on every pull request, plus the test type-check below, a check of the published files, `pnpm audit`, and a clean install and build of each example. The build excludes test files, so type-check them with:

```sh
pnpm exec tsc --ignoreConfig --noEmit --strict --module esnext --moduleResolution bundler --target es2022 --lib es2022,dom --skipLibCheck src/__tests__/*.ts
```

## Conventions and constraints

- **TypeScript is pinned to 6.x.** typescript-eslint and vue-tsc don't support TypeScript 7 yet. Don't upgrade it until they do.
- **Relative imports in `src/` use the `.js` extension** (`import { matchLang } from "./tools.js"`), as ES modules require.
- **`msg` is updated in place** by `selectLang`, never replaced. Apps keep references to it (`const t = i18n.msg`), and Vue's reactivity relies on it staying the same object. The copy is done by `copyMessages` in [src/i18n.ts](src/i18n.ts), not `Object.assign`: a translation parsed from JSON can hold `__proto__` as an own key, and `Object.assign` would then replace the prototype of `msg`.
- **`_currentLang` and `_realCurrentLang` are public on purpose**, marked `@internal`. With `private` or `#private` fields, Vue's `reactive(new I18N(...))` no longer type-checks as an `I18N`, and `#private` fields throw behind its proxy. `stripInternal` in `tsconfig.json` removes them from the published types.
- **Language selection** works on `_requested`, the list of requested languages (one tag, or `navigator.languages`). `_apply` picks the first one that matches a registered language. `add` and `addPartial` call `_apply` after registering, so the selection can change.
- **`add` requires every key of the default language** and throws otherwise. `addPartial` stores only the overrides in `_partials`; `_messagesFor` merges them with the fallback when they are selected, so a later change to the fallback is picked up.
- **Every public member has a JSDoc comment.** Agents and editors read these from `dist/i18n.d.ts`, so keep them accurate when behavior changes.
- **Keep the README in step with the code.** The test "README usage sample works" in [i18n.test.ts](src/__tests__/i18n.test.ts) mirrors the README's usage sample; update both together.
- **Breaking changes** need a minor version bump while the version is 0.x, and an entry in the README's "Upgrading" section.

## Examples

Each folder in `examples/` is a standalone pnpm project with its own lockfile and README. They are not covered by the root lint, tests or build.

- They depend on the library with `link:../..`, so they use the root's compiled `dist/`, not `src/`. **Run `pnpm build` in the root after changing `src/`**, then `pnpm install` and `pnpm build` in the example.
- The Vue example uses TypeScript 6 because of vue-tsc; the React example uses TypeScript 7.
- Flags come from the `flag-icons` package, imported one SVG at a time so only the used ones are bundled.

## Releasing

`main` requires the CI checks (`check (22)` and `check (24)`), so changes go in through pull requests. The repository owner is exempt and can push directly, which the release steps below rely on.

```sh
pnpm version patch|minor   # runs lint, bumps package.json, commits and tags vX.Y.Z
git push origin main --tags
# wait for the CI run on main to pass
pnpm publish               # prepare rebuilds dist/ from scratch first
```

Check what would be published with `pnpm pack` and list the tarball: it should contain only `dist/i18n.*`, `dist/tools.*`, `README.md`, `LICENSE` and `package.json`.
