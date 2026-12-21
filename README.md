<p align="center">
  <img src="docs/logo.svg" alt="MLR logo: the Burmese letters မလရ and the Latin letters MLR, joined by round-trip arrows" width="160" height="160">
</p>

# MLR — Myanmar Lossless Romanization

**MLR (Myanmar Lossless Romanization)** is an open, pure-ASCII, 100% bijective (lossless round-trip) Romanization standard for Burmese and Pāḷi in Myanmar Unicode (`U+1000`–`U+104F`), together with a reference TypeScript codec and fuzzy IME (`@winmetta/mlr`).

Every canonical Burmese or Pāḷi string, including mixed text with Latin letters, digits and punctuation, satisfies:

```ts
decode(encode(unicode)) === unicode;
```

Latin text and other literal text that MLR could misread is wrapped in `{…}`. `encode` is strict by default and throws an `MlrError` for characters MLR cannot represent (Shan, Mon, Karen and other extensions) rather than passing them through. See [spec/SPEC.md](spec/SPEC.md) §5–§6.

## Why MLR?

| System                      | Pure ASCII? | Lossless Round-Trip? | Main Difference                                                            |
| --------------------------- | ----------- | -------------------- | -------------------------------------------------------------------------- |
| **MLCTS**                   | Yes         | No (mostly)          | Collapses retroflexes (`ဋ`/`တ` → `t`, `ဏ`/`န` → `n`) and `-မ်`/`-ံ` → `-am`. |
| **ALA-LC**                  | No          | Nearly               | Requires Unicode diacritics (`ṭ`, `ṇ`, `ā`).                               |
| **Burglish / Google Input** | Yes         | No (one-way)         | Discards Romanized form after picking Unicode.                             |
| **MLR**                     | **Yes**     | **Yes (100%)**       | Deterministic 1-to-1 codec + fuzzy-to-explicit IME layer.                  |

## Documentation

| Document                                                                         | Read it to                                                                                                                     |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Text basics](docs/text-basics.md) ([မြန်မာ](docs/my/text-basics.md))             | Understand ASCII, Unicode, encoding and keyboard input in plain words, with examples. No technical background needed.          |
| [How MLR works](docs/how-it-works.md) ([မြန်မာ](docs/my/how-it-works.md))         | See how a syllable is spelled and why the spelling always decodes back to the same Burmese.                                    |
| [MLR compared with other systems](docs/compare.md) ([မြန်မာ](docs/my/compare.md)) | Compare MLR with MLCTS, ALA-LC, Burglish, Zawgyi, Win Innwa and Myanmar Unicode.                                               |
| [Glossary](docs/glossary.md) ([မြန်မာ](docs/my/glossary.md))                      | Look up a term, an organization's short form (ISO, MLCTS, ALA-LC and so on), a standard (UTF-8, NFC) or a Burmese script term. |
| [SPEC.md](spec/SPEC.md)                                                          | Read the full MLR standard, including the syllable structure check (§11).                                                      |

## Repository Structure

```text
mlr/
├── docs/
│   ├── text-basics.md          # ASCII, Unicode and encoding explained for beginners
│   ├── how-it-works.md         # How a syllable is spelled and why MLR is lossless
│   ├── compare.md              # MLR compared with MLCTS, ALA-LC, Burglish, Zawgyi and others
│   ├── glossary.md             # Terms, short forms, standards and script terms
│   ├── logo.svg                # The MLR logo
│   └── my/                     # Burmese (မြန်မာ) translations of all four pages
├── spec/
│   ├── SPEC.md                 # Human-readable standard (v2.0.0)
│   ├── mlr-spec.json           # Machine-readable lookup & normalization tables
│   ├── test-vectors.json       # Language-agnostic conformance test vectors
├── packages/
│   └── ts/                     # @winmetta/mlr TypeScript codec & IME
│       ├── src/
│       │   ├── codec.ts        # encode(unicode) & decode(mlr)
│       │   ├── ime.ts          # suggest(fuzzyInput) -> { mlr, unicode }[]
│       │   ├── validate.ts     # validate(unicode) -> ValidationIssue[] (syllable structure)
│       │   ├── spec.ts         # Spec loader, MlrError & tall-aa normalization
│       │   └── index.ts
│       ├── scripts/
│       │   └── sync-spec.mjs   # Copies spec/mlr-spec.json into the package at build time
│       ├── tests/
│       │   └── mlr.test.ts     # Vitest conformance suite
│       └── package.json
├── AGENTS.md
├── LICENSE
└── README.md
```

## Quick Start (`@winmetta/mlr`)

```ts
import { decode, encode, suggest, validate } from "@winmetta/mlr";

// 1. Lossless round-trip codec
encode("မင်္ဂလာပါ"); // "mangxgalaapaa"
decode("mangxgalaapaa"); // "မင်္ဂလာပါ"

encode("အောင်"); // "aung" (no consonant means အ)
decode("kan aung"); // "ကန် အောင်"

encode("ကန်အောင်"); // "kan-aung" (a separator keeps the two syllables apart)
decode("kanaung"); // "ကနောင်"

encode("ဓမ္မ"); // "dhamxma"
decode("dhamxma"); // "ဓမ္မ"

// 2. Mixed text: literal runs are wrapped in {…}
encode("Win Metta ဓမ္မ 2026"); // "{Win Metta }dhamxma{ 2026}"
decode("{Win Metta }dhamxma{ 2026}"); // "Win Metta ဓမ္မ 2026"
encode("၁၂၃။"); // "123|"

// 3. Strict by default
encode("ၵ"); // throws MlrError: Unsupported character U+1075 at index 0
encode("ၵ", { strict: false }); // "ၵ" (not pure ASCII, not guaranteed to round-trip)

// 4. A consonant needs a vowel letter, and some input is an error
decode("ka"); // "က"
decode("k"); // throws MlrError: A consonant needs a vowel letter at index 0
decode("kaaung"); // throws MlrError: write "ka-aung"

// 5. Fuzzy IME suggestions
suggest("kat");
// [
//   { mlr: "kat", unicode: "ကတ်" },
//   { mlr: "kap", unicode: "ကပ်" }
// ]
// `mlr` is null for a candidate with no lossless MLR form, for example a rare medial combination.

suggest("dhamma"); // ဓမ္မ first (the doubled consonant is a stack), then ဓမ်မ
suggest("kar"); // ကာ (`ar` is an IME spelling of `aa`)

// 6. Structure check: is each syllable well formed? (not a spell check)
validate("မြန်မာ"); // []
validate("က်က်"); // two issues, each { index, length, code: "unexpected", message } for an asat with no consonant
validate("ဒာ"); // [{ index: 1, length: 1, code: "tall-aa", … }] (ဒါ is the spelling)
validate("မန်မာ"); // [] (well formed, though it misspells မြန်မာ: there is no word list)
```

## Install

```bash
npm install @winmetta/mlr
```

The package is ESM and ships its own type declarations. The guides (English and Burmese), the logo and the conformance test vectors are included in the package and can be imported by path:

```ts
import vectors from "@winmetta/mlr/test-vectors.json" with { type: "json" };
// Files under docs/ are exported too, for example "@winmetta/mlr/docs/logo.svg" and "@winmetta/mlr/docs/my/glossary.md".
```

## Development

Requirements: [mise](https://mise.jdx.dev/) (Node `26`).

```bash
cd packages/ts
npm install
npm test
npm run typecheck
npm run build
```

## License

MIT — see [LICENSE](LICENSE).
