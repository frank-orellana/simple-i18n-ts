import { matchLang } from "./tools.js";

/**
 * Holds the translations of several languages and exposes the selected one as `msg`.
 *
 * @example
 * const en = { title: 'Hello', items: (n: number) => `${n} items` }
 * const es = { title: 'Hola', items: (n: number) => `${n} artículos` }
 *
 * const i18n = new I18N(en)              // en is the default language
 * i18n.add('es', es)                     // type error if es is missing a key from en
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

  /** Every registered language. Languages added with `addPartial` are stored already merged with their fallback. */
  readonly langs = new Map<string, M>();
  /** Messages of the selected language. Updated in place by `selectLang`, so references to it stay current. */
  readonly msg: M;
  /** The language that missing translations fall back to. */
  readonly defaultLangName: string;
  // Public rather than `private`, so `reactive(new I18N(...))` in Vue keeps the I18N type
  // (private members would still appear in the .d.ts). `stripInternal` hides them instead.
  /** @internal */ _currentLang: string;
  /** @internal */ _realCurrentLang: string;

  /**
   * @param defaultMsgs Messages of the default language. Their type defines the keys every other language must have.
   * @param langName Name of the default language. Defaults to `"en"`.
   *
   * Requests the browser's preferred language (the default language outside a browser).
   * It is selected as soon as a matching language is added with `add` or `addPartial`.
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

  /** Switches to `lang`, or to the browser's preferred language when omitted. */
  selectLang(lang = browserLang() ?? this.defaultLangName) {
    this._currentLang = lang;
    this._realCurrentLang = matchLang(lang, this.langs, this.defaultLangName);
    copyMessages(this.msg, this.langs.get(this._realCurrentLang) as M);
  }

  /**
   * Registers a complete translation. If it is the best match for the requested
   * language (see `currentLang`), or replaces the one in use, it is selected.
   */
  add(langName: string, messages: M) {
    this.langs.set(langName, messages);
    if (matchLang(this._currentLang, this.langs, this.defaultLangName) === langName) {
      this.selectLang(this._currentLang);
    }
  }

  /**
   * Registers a translation of only some messages; the rest come from `fallbackLangName`.
   * Selected under the same conditions as `add`.
   * @throws if `fallbackLangName` has not been registered yet.
   */
  addPartial(langName: string, messages: Partial<M>, fallbackLangName = this.defaultLangName) {
    const fallback = this.langs.get(fallbackLangName);
    if (!fallback) throw new Error(`Unknown fallback language "${fallbackLangName}"`);
    this.add(langName, { ...fallback, ...messages });
  }

  /** Returns one message of the selected language. Same as `msg[messageId]`. */
  getMessage<K extends keyof M>(messageId: K): M[K] {
    return this.msg[messageId];
  }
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

/** The browser's preferred language, or `undefined` outside a browser or when none is set. */
function browserLang(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const nav = window.navigator as Partial<Navigator> | undefined;
  // Some embedded browsers leave `languages` empty or unset but do set `language`.
  return nav?.languages?.[0] || nav?.language || undefined;
}
