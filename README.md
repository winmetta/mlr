# MLR — Myanmar Lossless Romanization

**MLR (Myanmar Lossless Romanization)** is an open, pure-ASCII, 100% bijective (lossless round-trip) Romanization standard for Burmese and Pāḷi in Myanmar Unicode (`U+1000`–`U+109F`), together with a reference TypeScript codec and fuzzy IME (`@winmetta/mlr`).

Every valid Myanmar Unicode string satisfies:

```ts
decode(encode(unicode)) === unicode
```

## Why MLR?

| System | Pure ASCII? | Lossless Round-Trip? | Main Difference |
| --- | --- | --- | --- |
| **MLCTS** | Yes | No (mostly) | Collapses retroflexes (`ဋ`/`တ` → `t`, `ဏ`/`န` → `n`) and `-မ်`/`-ံ` → `-am`. |
| **ALA-LC** | No | Nearly | Requires Unicode diacritics (`ṭ`, `ṇ`, `ā`). |
| **Burglish / Google Input** | Yes | No (one-way) | Discards Romanized form after picking Unicode. |
| **MLR** | **Yes** | **Yes (100%)** | Deterministic 1-to-1 codec + fuzzy-to-explicit IME layer. |

## Repository Structure

```text
mlr/
├── spec/
│   ├── SPEC.md                 # Human-readable standard (v1.0.0)
│   ├── mlr-spec.json           # Machine-readable lookup & normalization tables
│   └── test-vectors.json       # Language-agnostic conformance test vectors
├── packages/
│   └── ts/                     # @winmetta/mlr TypeScript codec & IME
│       ├── src/
│       │   ├── codec.ts        # encode(unicode) & decode(mlr)
│       │   ├── ime.ts          # suggest(fuzzyInput) -> { mlr, unicode }[]
│       │   ├── spec.ts         # Spec loader & tall-aa normalization
│       │   └── index.ts
│       ├── tests/
│       │   └── mlr.test.ts     # Vitest conformance suite
│       └── package.json
├── AGENTS.md
├── LICENSE
└── README.md
```

## Quick Start (`@winmetta/mlr`)

```ts
import { decode, encode, suggest } from "@winmetta/mlr";

// 1. Lossless round-trip codec
encode("မင်္ဂလာပါ"); // "mng+glapa"
decode("mng+glapa"); // "မင်္ဂလာပါ"

encode("ကရုဏာ"); // "k'ru.Na"
decode("k'ru.Na"); // "ကရုဏာ"

encode("ဓမ္မ"); // "dhm+m"
decode("dhm+m"); // "ဓမ္မ"

// 2. Fuzzy IME suggestions
suggest("kat");
// [
//   { mlr: "kat", unicode: "ကတ်" },
//   { mlr: "kap", unicode: "ကပ်" }
// ]
```

## Development

Requirements: [mise](https://mise.jdx.dev/) (Node `24`).

```bash
cd packages/ts
npm install
npm test
npm run typecheck
npm run build
```

## License

MIT — see [LICENSE](LICENSE).
