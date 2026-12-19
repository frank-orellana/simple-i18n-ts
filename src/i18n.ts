import { matchLang } from "./tools.js";

/** Holds the translations of several languages and exposes the selected one as `msg`. */
export class I18N<M extends object> {
  static readonly defaultLangName = "en";

  /** Every registered language. Languages added with `addPartial` are stored already merged with their fallback. */
  readonly langs = new Map<string, M>();
  /** Messages of the selected language. Updated in place by `selectLang`, so references to it stay current. */
  readonly msg: M;
  /** The language that missing translations fall back to. */
  readonly defaultLangName: string;
  // Public rather than `private` so `reactive(new I18N(...))` in Vue keeps the I18N type.
  /** @internal */ _currentLang: string;
  /** @internal */ _realCurrentLang: string;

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
    Object.assign(this.msg, this.langs.get(this._realCurrentLang));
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

/** The browser's preferred language, or `undefined` outside a browser or when none is set. */
function browserLang(): string | undefined {
  return typeof window === "undefined" ? undefined : window.navigator.languages?.[0];
}
