import { it, describe, expect, expectTypeOf, vi, afterEach } from "vitest";
import { I18N } from "../i18n";

describe("I18N", () => {
  it("basic translations", () => {
    const en = { test: "test" };
    const es = { test: "prueba" };

    const i18n = new I18N(en);
    i18n.add("es", es);

    expect(i18n.msg.test).toBe("test");

    i18n.selectLang("es");

    expect(i18n.currentLang).toBe("es");
    expect(i18n.msg.test).toBe("prueba");

    i18n.currentLang = "en";
    expect(i18n.currentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("non default language translations", () => {
    const en = { test: "test" };
    const es = { test: "prueba" };

    const i18n = new I18N(es, "es");
    i18n.add("en", en);

    expect(i18n.msg.test).toBe("prueba");

    i18n.selectLang("en");

    expect(i18n.currentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("falls back from a regional language to its base", () => {
    const en = { test: "test" };
    const es = { test: "prueba" };

    const i18n = new I18N(en);
    i18n.add("es", es);

    i18n.selectLang("es");
    expect(i18n.currentLang).toBe("es");
    expect(i18n.msg.test).toBe("prueba");

    i18n.selectLang("en-GB");

    expect(i18n.currentLang).toBe("en-GB");
    expect(i18n.realCurrentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("works with functions", () => {
    const en = {
      monthNames: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
      test(day: number, month: number) {
        return `Today is ${this.monthNames[month]} ${day}th`;
      },
    };
    const es = {
      monthNames: [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
      ],
      test(day: number, month: number) {
        return `Hoy es ${day} de ${this.monthNames[month]}`;
      },
    };

    const i18n = new I18N(en);
    i18n.add("es", es);
    const t = i18n.msg;

    expect(t.test(5, 4)).toBe("Today is May 5th");

    i18n.selectLang("es");
    expect(t.test(5, 4)).toBe("Hoy es 5 de Mayo");
  });

  it("README usage sample works", () => {
    const en = {
      nameLabel: "Name",
      colorLabel: "Favorite color",
      greeting: (name: string) => `Hello, ${name}!`,
      items: (count: number) => (count === 1 ? "1 item" : `${count} items`),
    };
    const es = {
      nameLabel: "Nombre",
      colorLabel: "Color favorito",
      greeting: (name: string) => `¡Hola, ${name}!`,
      items: (count: number) =>
        count === 1 ? "1 artículo" : `${count} artículos`,
    };

    const i18n = new I18N(en);
    i18n.add("es", es);
    i18n.addPartial("en-GB", { colorLabel: "Favourite colour" });
    const t = i18n.msg;

    expect(t.nameLabel).toBe("Name");
    expect(t.greeting("Ana")).toBe("Hello, Ana!");
    expect(t.items(1)).toBe("1 item");
    expect(t.items(3)).toBe("3 items");

    i18n.selectLang("es");
    expect(t.nameLabel).toBe("Nombre");
    expect(t.greeting("Ana")).toBe("¡Hola, Ana!");

    i18n.selectLang("en-GB");
    expect(t.colorLabel).toBe("Favourite colour");
    expect(t.nameLabel).toBe("Name");
  });
});

describe("I18N fallbacks", () => {
  const en = {
    test: "test_en",
    test2: "test2_en",
    test3: "test3_en",
  };

  const enGB = {
    test2: "test2_en_GB",
  };

  const es = {
    test: "prueba_es",
    test2: "prueba2_es",
    test3: "prueba3_es",
  };

  const es_LA = {
    test2: "prueba2_es_419",
  };

  const es_MX = {
    test3: "prueba3_es_MX",
  };

  it("fallbacks to default", () => {
    const i18n = new I18N(en);

    i18n.addPartial("en-GB", enGB);

    const t = i18n.msg;
    expect(t.test2).toBe("test2_en");

    i18n.selectLang("en-GB");

    expect(t.test).toBe("test_en");
    expect(t.test2).toBe("test2_en_GB");
  });

  it("Multiple fallbacks", () => {
    const i18n = new I18N(en);

    i18n.add("es", es);
    i18n.addPartial("es_419", es_LA, "es");
    i18n.addPartial("es_MX", es_MX, "es_419");

    i18n.selectLang("es_MX");

    const t = i18n.msg;
    expect(t.test3).toBe("prueba3_es_MX");
    expect(t.test2).toBe("prueba2_es_419");
    expect(t.test).toBe("prueba_es");

    expect(i18n.getMessage("test3")).toBe("prueba3_es_MX");
    expect(i18n.getMessage("test2")).toBe("prueba2_es_419");
    expect(i18n.getMessage("test")).toBe("prueba_es");
  });
});

describe("I18N defaults and browser language", () => {
  const en = { test: "test", count: (n: number) => `${n} things` };
  const es = { test: "prueba", count: (n: number) => `${n} cosas` };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses 'en' as the default language name when given an empty one", () => {
    const i18n = new I18N(en, "");
    i18n.add("es", es);

    expect(i18n.defaultLangName).toBe("en");
    i18n.selectLang("fr");
    expect(i18n.realCurrentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("selects the browser's preferred language", () => {
    vi.stubGlobal("window", { navigator: { languages: ["es-MX", "en"] } });
    const i18n = new I18N(en);
    i18n.add("es", es);

    i18n.selectLang();
    expect(i18n.currentLang).toBe("es-MX");
    expect(i18n.realCurrentLang).toBe("es");
    expect(i18n.msg.test).toBe("prueba");
  });

  it("uses the default language when the browser reports none", () => {
    vi.stubGlobal("window", { navigator: { languages: [] } });
    const i18n = new I18N(en);

    expect(i18n.currentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("falls back to navigator.language when languages is empty or unset", () => {
    vi.stubGlobal("window", { navigator: { languages: [], language: "es-ES" } });
    const i18n = new I18N(en);
    i18n.add("es", es);
    expect(i18n.realCurrentLang).toBe("es");

    vi.stubGlobal("window", { navigator: { language: "es-AR" } });
    const i18n2 = new I18N(en);
    i18n2.add("es", es);
    expect(i18n2.currentLang).toBe("es-AR");
    expect(i18n2.realCurrentLang).toBe("es");
  });

  it("uses the default language when window has no navigator", () => {
    vi.stubGlobal("window", {});
    const i18n = new I18N(en);
    expect(i18n.currentLang).toBe("en");
  });

  it("getMessage returns the message's own type", () => {
    const i18n = new I18N(en);

    expectTypeOf(i18n.getMessage("count")).toEqualTypeOf<(n: number) => string>();
    expect(i18n.getMessage("count")(2)).toBe("2 things");
  });
});

describe("I18N 0.2 API", () => {
  const en = { test: "test", test2: "test2" };

  it("addPartial throws when the fallback language is not registered", () => {
    const i18n = new I18N(en);
    expect(() => i18n.addPartial("es-AR", { test: "prueba" }, "es")).toThrow(
      'Unknown fallback language "es"'
    );
  });

  it("stores plain messages in langs and defaultLang", () => {
    const i18n = new I18N(en);
    i18n.addPartial("en-GB", { test2: "test2_GB" });

    expect(i18n.defaultLang).toBe(en);
    expect(i18n.langs.get("en-GB")).toEqual({ test: "test", test2: "test2_GB" });
  });

  it("accepts messages typed with an interface", () => {
    interface AppMessages {
      title: string;
      count(n: number): string;
    }
    const msgs: AppMessages = { title: "Title", count: (n) => `${n}` };
    const i18n = new I18N<AppMessages>(msgs);

    expect(i18n.msg.count(3)).toBe("3");
  });
});

describe("I18N selects languages as they are added", () => {
  const en = { test: "test", color: "color" };
  const es = { test: "prueba", color: "color" };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("switches to the browser's language once it is added", () => {
    vi.stubGlobal("window", { navigator: { languages: ["es-MX"] } });
    const i18n = new I18N(en);
    expect(i18n.realCurrentLang).toBe("en");

    i18n.add("es", es);
    expect(i18n.currentLang).toBe("es-MX");
    expect(i18n.realCurrentLang).toBe("es");
    expect(i18n.msg.test).toBe("prueba");
  });

  it("switches to a partial translation that matches better", () => {
    vi.stubGlobal("window", { navigator: { languages: ["en-GB"] } });
    const i18n = new I18N(en);

    i18n.addPartial("en-GB", { color: "colour" });
    expect(i18n.realCurrentLang).toBe("en-GB");
    expect(i18n.msg.color).toBe("colour");
  });

  it("switches to a language selected before it was added", () => {
    const i18n = new I18N(en);
    i18n.selectLang("es");
    expect(i18n.realCurrentLang).toBe("en");

    i18n.add("es", es);
    expect(i18n.realCurrentLang).toBe("es");
  });

  it("keeps an explicitly selected language when others are added", () => {
    vi.stubGlobal("window", { navigator: { languages: ["es-MX"] } });
    const i18n = new I18N(en);
    i18n.selectLang("en");

    i18n.add("es", es);
    expect(i18n.realCurrentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("does not switch for a language that is not a better match", () => {
    const i18n = new I18N(en);
    i18n.add("es", es);
    expect(i18n.realCurrentLang).toBe("en");
    expect(i18n.msg.test).toBe("test");
  });

  it("updates the messages when the language in use is replaced", () => {
    const i18n = new I18N(en);
    i18n.add("en", { test: "new test", color: "color" });
    expect(i18n.msg.test).toBe("new test");
  });

  it("ignores a __proto__ key in translations parsed from JSON", () => {
    const en = { test: "test" };
    const es = JSON.parse('{"test": "prueba", "__proto__": {"injected": "yes"}}') as typeof en;

    const i18n = new I18N(en);
    i18n.add("es", es);
    i18n.selectLang("es");

    expect(i18n.msg.test).toBe("prueba");
    expect(Object.getPrototypeOf(i18n.msg)).toBe(Object.prototype);
    expect((i18n.msg as Record<string, unknown>).injected).toBeUndefined();
  });

  it("copies symbol keys like Object.assign", () => {
    const key = Symbol("key");
    const en = { test: "test", [key]: "en symbol" };
    const es = { test: "prueba", [key]: "es symbol" };

    const i18n = new I18N(en);
    i18n.add("es", es);
    i18n.selectLang("es");

    expect(i18n.msg[key]).toBe("es symbol");
  });
});

describe("I18N 1.0 behavior", () => {
  const en = { title: "Title", body: "Body" };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("add throws when a key of the default language is missing", () => {
    const i18n = new I18N(en);
    // Untyped callers (plain JavaScript, JSON) can pass an incomplete object.
    expect(() => i18n.add("es", { title: "Título" } as typeof en)).toThrow(
      'Language "es" is missing: body'
    );
    expect(i18n.langs.has("es")).toBe(false);
  });

  it("addPartial reads its fallback when selected, so later changes are picked up", () => {
    const i18n = new I18N(en);
    i18n.addPartial("en-GB", { body: "Body (GB)" });
    i18n.add("en", { title: "New title", body: "New body" });

    i18n.selectLang("en-GB");
    expect(i18n.msg.title).toBe("New title");
    expect(i18n.msg.body).toBe("Body (GB)");
  });

  it("refuses a partial language that would fall back to itself", () => {
    const i18n = new I18N(en);
    i18n.add("es", { title: "t", body: "b" });
    i18n.addPartial("es-AR", { title: "x" }, "es");
    expect(() => i18n.addPartial("es", { title: "y" }, "es-AR")).toThrow(
      'Language "es" cannot fall back to itself'
    );
  });

  it("selects the first browser language that has a match", () => {
    vi.stubGlobal("window", { navigator: { languages: ["fr-FR", "es-MX"] } });
    const i18n = new I18N(en);
    i18n.add("es", { title: "Hola", body: "Cuerpo" });

    expect(i18n.currentLang).toBe("fr-FR");
    expect(i18n.realCurrentLang).toBe("es");
    expect(i18n.msg.title).toBe("Hola");
  });

  it("switches to a better-ranked browser language when it is added", () => {
    vi.stubGlobal("window", { navigator: { languages: ["fr", "es"] } });
    const i18n = new I18N(en);
    i18n.add("es", { title: "Hola", body: "Cuerpo" });
    expect(i18n.realCurrentLang).toBe("es");

    i18n.add("fr", { title: "Titre", body: "Corps" });
    expect(i18n.realCurrentLang).toBe("fr");
    expect(i18n.msg.title).toBe("Titre");
  });

  it("uses the default language when no browser language matches", () => {
    vi.stubGlobal("window", { navigator: { languages: ["ja", "ko"] } });
    const i18n = new I18N(en);
    i18n.add("es", { title: "Hola", body: "Cuerpo" });
    expect(i18n.realCurrentLang).toBe("en");
  });
});
