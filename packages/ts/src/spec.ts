import rawSpec from "../../../spec/mlr-spec.json" with { type: "json" };

export interface OpenNasalRhyme {
  lesson: string;
  aliases?: string[];
  explicitOnly?: boolean;
  creaky: string[];
  low: string[];
  high: string[];
  highAlias?: string[];
  independent?: {
    creaky?: string[];
    low?: string[];
    high?: string[];
  };
}

export interface StoppedRhyme {
  lesson: string;
  aliases?: string[];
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
    toneModifiers: {
      creaky: string[];
      high: string[];
    };
    escapeKeys: {
      asat: string[];
      virama: string;
      kinzi: string;
      anusvara: string;
    };
  };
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
    tallAaMap: Record<string, string>;
    canonicalCodepointOrder: string[];
  };
}

export const spec: MlrSpec = rawSpec as MlrSpec;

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

/**
 * Apply tall-aa (`ါ` / `ေါ`) normalization when the base consonant is round
 * and no medial interferes.
 */
export function applyTallAa(
  baseConsonant: string,
  hasMedial: boolean,
  rhymeUnicode: string,
): string {
  if (hasMedial || !TALL_AA_CONSONANTS.has(baseConsonant)) {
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
