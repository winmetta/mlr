// `./mlr-spec.json` is a build-time copy of `spec/mlr-spec.json` made by
// `scripts/sync-spec.mjs` (gitignored), so the published package is self-contained.
import rawSpec from "./mlr-spec.json" with { type: "json" };

export type Tone = "creaky" | "low" | "high";

export interface OpenNasalRhyme {
  /**
   * Explicit spellings, when they are not the rhyme key plus a tone mark (`a`, `i`, `u` double
   * the vowel letter for the plain and high tones: `kaa`, `kii:`).
   */
  keys?: Record<Tone, string>;
  /** IME-only spellings of the keys above (`ka.`, `kar`, `ka:`). */
  fuzzyKeys?: Record<Tone, string[]>;
  /** IME-only roots; each takes the tone marks like the rhyme key does (`kay` for `ke`). */
  fuzzyAliases?: string[];
  explicitOnly?: boolean;
  creaky: string[];
  low: string[];
  high: string[];
}

export interface StoppedRhyme {
  /** IME-only spellings; explicit MLR has one spelling per character. */
  fuzzyAliases?: string[];
  explicitOnly?: boolean;
  finals: string[];
}

export interface MlrSpec {
  meta: {
    name: string;
    fullName: string;
    version: string;
    vowelCarrier: string;
    syllableSeparator: string;
    /** Explicit tone marks (codec) and the extra spellings the IME accepts. */
    toneModifiers: {
      creaky: string[];
      high: string[];
      creakyFuzzy: string[];
      highFuzzy: string[];
    };
    escapeKeys: {
      asat: string[];
      asatFuzzy: string[];
      virama: string;
      viramaFuzzy: string[];
      kinzi: string;
      kinziFuzzy: string[];
      anusvara: string;
      literalOpen: string;
      literalClose: string;
    };
  };
  symbols: Record<string, string>;
  consonants: {
    explicit: Record<string, string>;
    fuzzy: Record<string, string[]>;
  };
  medials: {
    postConsonant: Record<string, string[]>;
    preConsonantOnsets: Record<string, string[]>;
  };
  rhymes: {
    openAndNasal: Record<string, OpenNasalRhyme>;
    stopped: Record<string, StoppedRhyme>;
    specialWords: Record<string, string[]>;
    /** IME-only spellings for special words; merged with the normal suggestions. */
    fuzzySpecialWords: Record<string, string[]>;
  };
  roundTrip: {
    separator: string;
    insertSeparatorWhen: Array<{
      rule: string;
      description: string;
      examples: Array<{
        unicode: string;
        explicit: string;
        withoutSeparator: string;
      }>;
    }>;
    stripSeparatorOnDecode: boolean;
  };
  normalization: {
    tallAaConsonants: string[];
    tallAaBlockedByMedials: string[];
    tallAaMedialPairs: string[];
    tallAaAlsoAcceptedPairs: string[];
    lexicalShortAa: string[];
    tallAaMap: Record<string, string>;
    canonicalCodepointOrder: string[];
  };
}

export const spec: MlrSpec = rawSpec as MlrSpec;

/** Error for input MLR cannot represent or parse; `index` is a UTF-16 offset. */
export class MlrError extends Error {
  readonly index: number;
  constructor(message: string, index: number) {
    super(message);
    this.name = "MlrError";
    this.index = index;
  }
}

export const ASAT = "\u103A";
export const VIRAMA = "\u1039";
export const ANUSVARA = "\u1036";
export const DOT_BELOW = "\u1037";
export const VISARGA = "\u1038";
export const VOWEL_E = "\u1031";
export const VOWEL_AA = "\u102C";
export const VOWEL_TALL_AA = "\u102B";
export const VOWEL_CARRIER = spec.meta.vowelCarrier;
export const KINZI_UNICODE = `\u1004${ASAT}${VIRAMA}`;

export const TALL_AA_CONSONANTS = new Set(spec.normalization.tallAaConsonants);
export const MEDIAL_CHARS = new Set(spec.normalization.tallAaBlockedByMedials);
/** The consonant + medial pairs that take the tall form although a medial is attached. */
export const TALL_AA_MEDIAL_PAIRS = new Set(spec.normalization.tallAaMedialPairs);
/**
 * Consonant + medial pairs that take the short ာ by default, where `validate` also accepts the tall
 * ါ (`ငှာ` is the default spelling, `ငှါ` is accepted). `hngaa` decodes to the default; the tall
 * spelling has its own whole-word key, `hngaav`, which `encode` writes.
 */
export const TALL_AA_ALSO_ACCEPTED_PAIRS = new Set(spec.normalization.tallAaAlsoAcceptedPairs);
/** Burmese words that keep the short ာ against the rule (spec §3, lexical exceptions). */
export const LEXICAL_SHORT_AA = spec.normalization.lexicalShortAa;

const isConsonantChar = (ch: string | undefined): boolean =>
  ch !== undefined && ch >= "\u1000" && ch <= "\u1021";

/**
 * Does the aa sign take the tall form after `letter`, the letter it sits next to (the consonant
 * itself, the top consonant of a stack, the consonant under a kinzi), with these medials?
 */
export function takesTallAa(letter: string, medials = ""): boolean {
  if (!TALL_AA_CONSONANTS.has(letter)) return false;
  return medials === "" || TALL_AA_MEDIAL_PAIRS.has(letter + medials);
}

/**
 * Apply tall-aa (`ါ` / `ေါ`) normalization when the base consonant is round
 * and no medial interferes.
 */
export function applyTallAa(
  baseConsonant: string,
  medials: boolean | string,
  rhymeUnicode: string,
): string {
  // `true` is a medial of unknown kind: it blocks the tall form, as before the pair exceptions.
  const tall = typeof medials === "boolean" ? !medials && takesTallAa(baseConsonant) : takesTallAa(baseConsonant, medials);
  if (!tall) {
    return rhymeUnicode;
  }
  let result = rhymeUnicode;
  for (const [shortForm, tallForm] of Object.entries(spec.normalization.tallAaMap)) {
    if (result.includes(shortForm)) {
      result = result.replace(shortForm, tallForm);
    }
  }
  return result;
}

/**
 * The top consonant of the stack that ends `text` (`သိက္` gives `က`; `က္ခ္` gives `က`), or
 * undefined when `text` does not end in a virama after a consonant. A kinzi (`င်္`) is not a stack:
 * its virama follows the asat, and the consonant under it decides the sign.
 */
export function stackTopBefore(text: string): string | undefined {
  let top: string | undefined;
  let i = text.length;
  while (i >= 2 && text[i - 1] === VIRAMA && isConsonantChar(text[i - 2])) {
    top = text[i - 2];
    i -= 2;
  }
  return top;
}

/**
 * Give a syllable that follows a stack the aa sign of the stack's TOP consonant: tall after one of
 * ခ ဂ င ဒ ပ ဝ, short otherwise, and short when the syllable has a medial. The syllable comes with
 * the sign its own base consonant would take; this replaces it.
 */
export function restyleAfterStack(top: string, syllable: string): string {
  const short = normalizeTallAaToShort(syllable);
  if ([...short].some((ch) => MEDIAL_CHARS.has(ch))) return short;
  return applyTallAa(top, "", short);
}

/**
 * Normalize tall `ါ` / `ေါ` back to standard `ာ` / `ော` for reverse lookup.
 */
export function normalizeTallAaToShort(rhymeUnicode: string): string {
  let result = rhymeUnicode;
  for (const [shortForm, tallForm] of Object.entries(spec.normalization.tallAaMap)) {
    if (result.includes(tallForm)) {
      result = result.replaceAll(tallForm, shortForm);
    }
  }
  return result;
}

/** Myanmar block characters (Burmese, Pāḷi and the Shan/Mon/Karen extensions). */
export const isMyanmarBlock = (ch: string): boolean => {
  const cp = ch.codePointAt(0)!;
  return cp >= 0x1000 && cp <= 0x109f;
};

export const SYMBOL_DECODE = new Map<string, string>(Object.entries(spec.symbols));
export const SYMBOL_ENCODE = new Map<string, string>(
  Object.entries(spec.symbols).map(([key, ch]) => [ch, key]),
);

/** The explicit tone marks and escape keys, which are never part of a consonant or vowel key. */
export const TONE_MARKS = new Set<string>([
  ...spec.meta.toneModifiers.creaky,
  ...spec.meta.toneModifiers.high,
]);

/**
 * The explicit key of a rhyme in a tone. Most rhymes add the tone mark to the rhyme key; a rhyme
 * with `keys` spells the tones out.
 */
export function rhymeKeyFor(rhymeKey: string, def: OpenNasalRhyme, tone: Tone): string {
  if (def.keys) return def.keys[tone];
  if (tone === "low") return rhymeKey;
  const marks = tone === "creaky" ? spec.meta.toneModifiers.creaky : spec.meta.toneModifiers.high;
  return `${rhymeKey}${marks[0]}`;
}

// ASCII characters MLR gives a meaning to, so literal text containing one must be escaped. The
// IME-only spellings count too: a literal run holding one must not be mistaken for MLR.
const MLR_SPECIAL_CHARS = new Set<string>([
  spec.meta.syllableSeparator,
  spec.meta.escapeKeys.virama,
  spec.meta.escapeKeys.literalOpen,
  spec.meta.escapeKeys.literalClose,
  ...spec.meta.escapeKeys.asat,
  ...spec.meta.escapeKeys.asatFuzzy,
  ...spec.meta.escapeKeys.viramaFuzzy,
  ...spec.meta.toneModifiers.creaky,
  ...spec.meta.toneModifiers.high,
  ...SYMBOL_DECODE.keys(),
]);

/** True if `run` (non-Myanmar text) could be misread as MLR when decoded. */
export const needsLiteralEscape = (run: string): boolean =>
  /[A-Za-z0-9]/.test(run) || Array.from(run).some((ch) => MLR_SPECIAL_CHARS.has(ch));
