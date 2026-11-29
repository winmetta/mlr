import { describe, expect, it } from "vitest";
import vectors from "../../../spec/test-vectors.json" with { type: "json" };
import { decode, encode, suggest } from "../src/index.js";

const suggestUnicodes = (input: string): string[] =>
  suggest(input).map((s) => s.unicode);

describe("MLR Spec Conformance", () => {
  describe("1. Lossless Round-Trip Codec (encode / decode)", () => {
    it.each(vectors.roundTrip)(
      "round-trips $unicode <-> $mlr ($description)",
      ({ mlr, unicode }) => {
        expect(decode(mlr)).toBe(unicode);
        expect(encode(unicode)).toBe(mlr);
        expect(decode(encode(unicode))).toBe(unicode);
      },
    );

    it("preserves spaces, Myanmar punctuation, and mixed text", () => {
      const sentence = "မင်္ဂလာပါ။ ဓမ္မ စာပေ ၁၂၃။";
      const encoded = encode(sentence);
      expect(decode(encoded)).toBe(sentence);
    });
  });

  describe("2. Explicit 1-to-1 Consonants (All 33 + ဉ)", () => {
    it.each(vectors.explicitConsonants)(
      'decodes explicit key "%s" to "%s"',
      (key, expected) => {
        expect(decode(key)).toBe(expected);
      },
    );
  });

  describe("3. Fuzzy IME Suggestions (suggest)", () => {
    it.each(vectors.fuzzySuggestions)(
      'suggests $expected for "$input"',
      ({ input, expected }) => {
        expect(suggestUnicodes(input)).toEqual(expect.arrayContaining(expected));
      },
    );

    it("returns canonical MLR alongside every Unicode suggestion", () => {
      const results = suggest("kat");
      expect(results).toEqual([
        { mlr: "kat", unicode: "ကတ်" },
        { mlr: "kap", unicode: "ကပ်" },
      ]);
      for (const item of results) {
        expect(decode(item.mlr)).toBe(item.unicode);
      }
    });
  });

  describe("4. Grade 1: Vowels, Rhymes & Tones (Lessons 1–8)", () => {
    it("L1: inherent a, low -ာ, high -ား (with : / ; / aa aliases)", () => {
      expect(decode("k")).toBe("က");
      expect(decode("ka")).toBe("ကာ");
      expect(decode("ka:")).toBe("ကား");
      expect(decode("ka;")).toBe("ကား");
      expect(decode("kaa")).toBe("ကား");
      expect(decode("a.")).toBe("အ");
      expect(decode("a")).toBe("အာ");
      expect(decode("a:")).toBe("အား");
    });

    it("L2–L4: i, u, e/ay, independent ဥ/ဦ/ဦး/ဧ, and ၍", () => {
      expect(decode("ki.")).toBe("ကိ");
      expect(decode("ki")).toBe("ကီ");
      expect(decode("ki:")).toBe("ကီး");
      expect(decode("ku.")).toBe("ကု");
      expect(decode("ku")).toBe("ကူ");
      expect(decode("ku:")).toBe("ကူး");
      expect(decode("ke.")).toBe("ကေ့");
      expect(decode("ke")).toBe("ကေ");
      expect(decode("kay")).toBe("ကေ");
      expect(decode("ke:")).toBe("ကေး");
      expect(decode("ywe.")).toBe("၍");
    });

    it("L5–L8: ae, aw, an/am/aM, o/oy", () => {
      expect(suggestUnicodes("kae.")).toEqual(expect.arrayContaining(["ကဲ့", "ကယ့်"]));
      expect(decode("kae")).toBe("ကယ်");
      expect(decode("kae:")).toBe("ကဲ");
      expect(decode("kaw.")).toBe("ကော့");
      expect(decode("kaw")).toBe("ကော်");
      expect(decode("kaw:")).toBe("ကော");
      expect(decode("kam")).toBe("ကမ်");
      expect(decode("kaM")).toBe("ကံ");
      expect(decode("kaM.")).toBe("ကံ့");
      expect(decode("kaM:")).toBe("ကံး");
      expect(decode("ko.")).toBe("ကို့");
      expect(decode("ko")).toBe("ကို");
      expect(decode("ko:")).toBe("ကိုး");
      expect(decode("koy")).toBe("ကိုယ်");
    });
  });

  describe("5. Grade 1: Medials & Canonical Reordering (Lessons 9–14)", () => {
    it("L9–L14: single and compound medials", () => {
      expect(decode("ky")).toBe("ကျ");
      expect(decode("kr")).toBe("ကြ");
      expect(decode("kw")).toBe("ကွ");
      expect(decode("hm")).toBe("မှ");
      expect(decode("hn")).toBe("နှ");
      expect(decode("hl")).toBe("လှ");
      expect(decode("kyw")).toBe("ကျွ");
      expect(decode("hmy")).toBe("မျှ");
      expect(decode("hmw")).toBe("မွှ");
      expect(decode("shw")).toBe("ရွှ");
      expect(decode("hmrw")).toBe("မြွှ");
    });
  });

  describe("6. Grade 2: Nasal & Stopped Finals (Lessons 1–14)", () => {
    it("L1–L6: nasal finals with explicit disambiguation", () => {
      expect(decode("king")).toBe("ကင်");
      expect(decode("kiny")).toBe("ကဉ်");
      expect(decode("kaung:")).toBe("ကောင်း");
      expect(decode("kaing.")).toBe("ကိုင့်");
      expect(decode("keim")).toBe("ကိမ်");
      expect(decode("koM")).toBe("ကုံ");
      expect(decode("kun")).toBe("ကုန်");
      expect(decode("kwun")).toBe("ကွန်");
      expect(decode("kwum")).toBe("ကွမ်");
    });

    it("L7–L14: stopped / glottal finals", () => {
      expect(decode("ket")).toBe("ကက်");
      expect(decode("kauk")).toBe("ကောက်");
      expect(decode("kaik")).toBe("ကိုက်");
      expect(decode("kit")).toBe("ကစ်");
      expect(decode("kat")).toBe("ကတ်");
      expect(decode("kap")).toBe("ကပ်");
      expect(decode("kwup")).toBe("ကွပ်");
      expect(decode("keip")).toBe("ကိပ်");
      expect(decode("kok")).toBe("ကုတ်");
      expect(decode("kop")).toBe("ကုပ်");
    });
  });

  describe("7. Tall-AA (ါ / ေါ) Normalization Rules", () => {
    it.each([
      ["kh", "ခါ", "ခေါင်", "ခေါက်"],
      ["g", "ဂါ", "ဂေါင်", "ဂေါက်"],
      ["ng", "ငါ", "ငေါင်", "ငေါက်"],
      ["d", "ဒါ", "ဒေါင်", "ဒေါက်"],
      ["p", "ပါ", "ပေါင်", "ပေါက်"],
      ["w", "ဝါ", "ဝေါင်", "ဝေါက်"],
    ])("applies tall ါ/ေါ to %s without medials", (onset, aa, aung, auk) => {
      expect(decode(`${onset}a`)).toBe(aa);
      expect(decode(`${onset}aung`)).toBe(aung);
      expect(decode(`${onset}auk`)).toBe(auk);
      expect(encode(aa)).toBe(`${onset}a`);
      expect(encode(aung)).toBe(`${onset}aung`);
      expect(encode(auk)).toBe(`${onset}auk`);
    });

    it("blocks tall ါ/ေါ when a medial is present", () => {
      expect(decode("pya")).toBe("ပျာ");
      expect(decode("pra")).toBe("ပြာ");
      expect(decode("pwa")).toBe("ပွာ");
      expect(decode("hnga")).toBe("ငှာ");
      expect(decode("pyaung")).toBe("ပျောင်");
      expect(decode("pyauk")).toBe("ပျောက်");
    });
  });
});
