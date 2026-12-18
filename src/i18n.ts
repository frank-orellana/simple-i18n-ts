import { matchLang } from "./tools.js";

export class Language<M> {
  messages: M;
  fallbackLang: Language<M> | null | undefined;

  constructor(messages: M, fallbackLang?: Language<M> | null) {
    this.fallbackLang = fallbackLang;
    this.messages = messages;
  }

  applyPartial(partialMsgs: Partial<M>): M {
    const baseLang = this.fallbackLang
      ? this.fallbackLang.applyPartial(this.messages)
      : {};
    return { ...baseLang, ...this.messages, ...partialMsgs } as M;
  }
}
export interface Messages {
  // `any` (not `unknown`) so that interface types, not only object literals, can be used as messages
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [x: string]: any;
}

/** @deprecated Not used by the library; will be removed in the next major version. */
export interface AddOptions {
  fallback: string;
}

/** Holds the translations of several languages and exposes the selected one as `msg`. */
export class I18N<M extends Messages> {
  static readonly defaultLangName = "en";
  langs = new Map<string, Language<M>>();

  /** Messages of the selected language. Updated in place by `selectLang`, so references to it stay current. */
  readonly msg: M;
  _defaultLangName: string;
  _currentLang: string;
  _realCurrentLang: string;

  constructor(defaultMsgs: M, langName = I18N.defaultLangName) {
    this._defaultLangName = langName || I18N.defaultLangName;
    this._currentLang = this._realCurrentLang = this._defaultLangName;
    this.langs.set(this._defaultLangName, new Language(defaultMsgs, null));
    this.msg = { ...defaultMsgs };
    this.selectLang();
  }

  /** The language that missing translations fall back to. */
  get defaultLangName() {
    return this._defaultLangName;
  }

  get defaultLang() {
    return this.langs.get(this.defaultLangName) as Language<M>;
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
    Object.assign(this.msg, this.langs.get(this._realCurrentLang)?.messages);
  }

  /** Registers a complete translation. */
  add(langName: string, messages: M) {
    this.langs.set(langName, new Language<M>(messages, null));
  }

  /** Registers a translation of only some messages; the rest come from `fallbackLangName`. */
  addPartial(langName: string, messages: Partial<M>, fallbackLangName = this.defaultLangName) {
    const fallbackLang = this.langs.get(fallbackLangName);
    if (fallbackLang) {
      this.langs.set(langName, new Language<M>(fallbackLang.applyPartial(messages), fallbackLang));
    }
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
