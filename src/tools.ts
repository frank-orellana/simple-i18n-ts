/**
 * Returns the registered language that best matches `lang`: `lang` itself, else its base
 * language (`es-MX` or `es_MX` → `es`), else `defaultLang`. Language tags are compared
 * without regard to case or to `-` versus `_` (`en-gb` matches `en-GB`), as BCP 47 tags are
 * case-insensitive. The registered name is returned as it was registered.
 */
export function matchLang(
  lang: string,
  availableLanguages: ReadonlyMap<string, unknown>,
  defaultLang: string
): string {
  if (availableLanguages.has(lang)) return lang;
  const wanted = normalizeTag(lang);
  const base = wanted.split("-")[0];
  let baseMatch: string | undefined;
  for (const name of availableLanguages.keys()) {
    const normalized = normalizeTag(name);
    if (normalized === wanted) return name;
    if (baseMatch === undefined && normalized === base) baseMatch = name;
  }
  return baseMatch ?? defaultLang;
}

function normalizeTag(tag: string): string {
  return tag.toLowerCase().replace(/_/g, "-");
}
