/** Returns `lang` if available, else its base language (`es-MX` or `es_MX` → `es`), else `defaultLang`. */
export function matchLang(
  lang: string,
  availableLanguages: ReadonlyMap<string, unknown>,
  defaultLang: string
): string {
  if (availableLanguages.has(lang)) return lang;
  const base = lang.split(/[-_]/)[0];
  return availableLanguages.has(base) ? base : defaultLang;
}
