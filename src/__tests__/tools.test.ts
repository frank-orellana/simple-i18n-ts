import { describe, expect, it } from "vitest";
import { matchLang } from "../tools";

describe("tools", () => {
  it("matches simple lang", () => {
    const availableLanguages = new Map<string, null>([
      ["en", null],
      ["es", null],
    ]);

    expect(matchLang("en", availableLanguages, "en")).toBe("en");
    expect(matchLang("en-US", availableLanguages, "en")).toBe("en");
    expect(matchLang("en-GB", availableLanguages, "en")).toBe("en");

    expect(matchLang("es", availableLanguages, "en")).toBe("es");
    expect(matchLang("es-ES", availableLanguages, "en")).toBe("es");
  });

  it("matches simple lang 2", () => {
    const availableLanguages = new Map<string, null>([
      ["en", null],
      ["en-GB", null],
      ["es", null],
      ["es-MX", null],
    ]);

    expect(matchLang("en", availableLanguages, "en")).toBe("en");
    expect(matchLang("en-US", availableLanguages, "en")).toBe("en");
    expect(matchLang("en-GB", availableLanguages, "en")).toBe("en-GB");

    expect(matchLang("es", availableLanguages, "en")).toBe("es");
    expect(matchLang("es-ES", availableLanguages, "en")).toBe("es");
    expect(matchLang("es-MX", availableLanguages, "en")).toBe("es-MX");
    expect(matchLang("es-CL", availableLanguages, "en")).toBe("es");
  });

  it("matches base languages of any length and separator", () => {
    const availableLanguages = new Map<string, null>([
      ["en", null],
      ["fi", null],
      ["fil", null],
      ["es", null],
    ]);

    expect(matchLang("fil-PH", availableLanguages, "en")).toBe("fil");
    expect(matchLang("fi-FI", availableLanguages, "en")).toBe("fi");
    expect(matchLang("es_MX", availableLanguages, "en")).toBe("es");
    expect(matchLang("haw-US", availableLanguages, "en")).toBe("en");
  });

  it("matches without regard to case or separator", () => {
    const availableLanguages = new Map<string, null>([
      ["en", null],
      ["en-gb", null],
      ["pt_BR", null],
      ["ES", null],
    ]);

    expect(matchLang("en-GB", availableLanguages, "en")).toBe("en-gb");
    expect(matchLang("EN-gb", availableLanguages, "en")).toBe("en-gb");
    expect(matchLang("pt-BR", availableLanguages, "en")).toBe("pt_BR");
    expect(matchLang("pt-br", availableLanguages, "en")).toBe("pt_BR");
    expect(matchLang("es-MX", availableLanguages, "en")).toBe("ES");
    expect(matchLang("pt-PT", availableLanguages, "en")).toBe("en");
  });

  it("prefers an exact regional match over the base language", () => {
    const availableLanguages = new Map<string, null>([
      ["es", null],
      ["es-mx", null],
    ]);

    expect(matchLang("es-MX", availableLanguages, "es")).toBe("es-mx");
  });
});
