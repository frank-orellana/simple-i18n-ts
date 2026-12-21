import { matchLang } from "./tools.js";

/**
 * Holds the translations of several languages and exposes the selected one as `msg`.
 *
 * @example
 * const en = { title: 'Hello', items: (n: number) => `${n} items` }
 * const es = { title: 'Hola', items: (n: number) => `${n} artículos` }
 *
 * const i18n = new I18N(en)              // en is the default language
 * i18n.add('es', es)                     // type error if es is missing a key from en; throws at run time too
 * i18n.addPartial('en-GB', { title: 'Hello!' }) // only the differences; the rest comes from en
 *
 * const t = i18n.msg
 * i18n.selectLang('es')
 * t.title    // => 'Hola'
 * t.items(3) // => '3 artículos'
 */
export class I18N<M extends object> {
  /** Name given to the default language when the constructor gets none: `"en"`. */
  static readonly defaultLangName = "en";

  /**
   * Every registered language. Partial languages (added with `addPartial`) are stored merged
   * with their fallback, and refreshed when they are selected, so after a change to their
   * fallback their entry here is up to date only once they are selected again.
   */
  readonly langs = new Map<string, M>();
  /** Messages of the selected language. Updated in place by `selectLang`, so references to it stay current. */
  readonly msg: M;
  /** The language that missing translations fall back to. */
  readonly defaultLangName: string;
  // Public rather than `private`, so `reactive(new I18N(...))` in Vue keeps the I18N type
  // (private members would still appear in the .d.ts). `stripInternal` hides them instead.
  /** @internal */ _currentLang: string;
  /** @internal */ _realCurrentLang: string;
  /** @internal The requested languages, best first. */
  _requested: string[] = [];
  /** @internal */ _partials = new Map<string, { messages: Partial<M>; fallback: string }>();

  /**
   * @param defaultMsgs Messages of the default language. Their type defines the keys every other language must have.
   * @param langName Name of the default language. Defaults to `"en"`.
   *
   * Requests the browser's preferred languages (the default language outside a browser).
   * The first one that matches a registered language is selected, as soon as that language is
   * added with `add` or `addPartial`.
   */
  constructor(defaultMsgs: M, langName = I18N.defaultLangName) {
    this.defaultLangName = langName || I18N.defaultLangName;
    this._currentLang = this._realCurrentLang = this.defaultLangName;
    this.langs.set(this.defaultLangName, defaultMsgs);
    this.msg = { ...defaultMsgs };
    this.selectLang();
  }

  /** Messages of the default language. */
  get defaultLang(): M {
    return this.langs.get(this.defaultLangName) as M;
  }

  /** The language last requested with `selectLang`, e.g. `en-GB`. */
  get currentLang() {
    return this._currentLang;
  }

  set currentLang(lang: string) {
    this.selectLang(lang);
  }

  /** The language actually in use after fallback, e.g. `en` when `en-GB` is not registered. */
  get realCurrentLang() {
    return this._realCurrentLang;
  }

  /**
   * Switches to `lang`. Without an argument, requests the browser's preferred languages:
   * the first one that matches a registered language is used, else the default language.
   */
  selectLang(lang?: string) {
    const requested = lang !== undefined ? [lang] : browserLangs();
    this._requested = requested.length ? requested : [this.defaultLangName];
    this._apply();
  }

  /**
   * Registers a complete translation. Every key of the default language must be present;
   * a missing key throws, since it would otherwise show up as a blank or stale text. Use
   * `addPartial` for a translation that only overrides some messages.
   *
   * If the new language is now the best match for the requested languages (see `currentLang`),
   * or replaces the one in use, it is selected.
   * @throws if `messages` is missing a key of the default language.
   */
  add(langName: string, messages: M) {
    const missing = Object.keys(this.defaultLang).filter((key) => !(key in messages));
    if (missing.length) {
      throw new Error(`Language "${langName}" is missing: ${missing.join(", ")}`);
    }
    this._partials.delete(langName);
    this.langs.set(langName, messages);
    this._apply();
  }

  /**
   * Registers a translation of only some messages; the rest come from `fallbackLangName`.
   * The fallback is read when the language is selected, so replacing it later is picked up.
   * Selected under the same conditions as `add`.
   * @throws if `fallbackLangName` has not been registered yet, or would fall back to `langName`.
   */
  addPartial(langName: string, messages: Partial<M>, fallbackLangName = this.defaultLangName) {
    if (!this.langs.has(fallbackLangName)) {
      throw new Error(`Unknown fallback language "${fallbackLangName}"`);
    }
    for (let name: string | undefined = fallbackLangName; name !== undefined; ) {
      if (name === langName) throw new Error(`Language "${langName}" cannot fall back to itself`);
      name = this._partials.get(name)?.fallback;
    }
    this._partials.set(langName, { messages, fallback: fallbackLangName });
    this.langs.set(langName, this._messagesFor(langName)); // so the name can be matched and used as a fallback
    this._apply();
  }

  /** Returns one message of the selected language. Same as `msg[messageId]`. */
  getMessage<K extends keyof M>(messageId: K): M[K] {
    return this.msg[messageId];
  }

  /** @internal Selects the best registered match for `_requested` and copies its messages into `msg`. */
  _apply() {
    this._currentLang = this._requested[0];
    this._realCurrentLang = firstMatch(this._requested, this.langs, this.defaultLangName);
    copyMessages(this.msg, this._messagesFor(this._realCurrentLang));
  }

  /** @internal The messages of `name`; a partial language is merged with its fallback now. */
  _messagesFor(name: string): M {
    const partial = this._partials.get(name);
    if (!partial) return this.langs.get(name) as M;
    const merged = { ...this._messagesFor(partial.fallback), ...partial.messages } as M;
    this.langs.set(name, merged);
    return merged;
  }
}

/** The first of `tags` that matches a registered language, else `fallback`. */
function firstMatch(tags: string[], langs: ReadonlyMap<string, unknown>, fallback: string): string {
  for (const tag of tags) {
    const match = matchLang(tag, langs, "");
    if (match) return match;
  }
  return fallback;
}

/**
 * Copies the messages of `source` onto `target`, like `Object.assign`, but skips a
 * `__proto__` key. Translations parsed from JSON can carry one as an own property,
 * and `Object.assign` would then replace the prototype of `msg`.
 */
function copyMessages(target: object, source: object) {
  for (const key of Reflect.ownKeys(source)) {
    if (key === "__proto__" || !Object.prototype.propertyIsEnumerable.call(source, key)) continue;
    (target as Record<PropertyKey, unknown>)[key] = (source as Record<PropertyKey, unknown>)[key];
  }
}

/** The browser's preferred languages, best first. Empty outside a browser or when none is set. */
function browserLangs(): string[] {
  if (typeof window === "undefined") return [];
  const nav = window.navigator as Partial<Navigator> | undefined;
  const languages = (nav?.languages ?? []).filter(Boolean);
  // Some embedded browsers leave `languages` empty or unset but do set `language`.
  if (languages.length) return [...languages];
  return nav?.language ? [nav.language] : [];
}
