# MLR — Myanmar Lossless Romanization (v1.0.0)

**MLR (Myanmar Lossless Romanization)** is a pure-ASCII, 100% bijective (lossless round-trip) Romanization standard for Myanmar (Burmese) and Pāḷi in Myanmar Unicode (`U+1000`–`U+104F`), paired with a fuzzy-to-explicit IME layer. Other Myanmar-block characters (`U+1050`–`U+109F` and the Shan/Mon letters `ဢ`, `ဨ`, `ဳ`, `ဴ`, `ဵ`) are out of scope (see §6).

MLR is designed to bridge the gap between:
- **Strict academic systems** (such as MLCTS, which loses retroflex/dental and `-မ်`/`-ံ` distinctions), and
- **One-way phonetic IMEs** (such as Burglish or Google Input Tools, which discard the Romanized representation after committing Unicode).

Every Burmese and Pāḷi word encoded in MLR satisfies:

```text
decode(encode(unicode)) === unicode
```

## 1. Syllable Structure

Every standard Burmese syllable follows one canonical structure:

```text
Syllable = [Initial C] + [Medial M] + [Rhyme R] + [Tone T]
```

- **Bare consonant** carries the inherent vowel *a* (creaky): `k` → `က`, `m` → `မ`.
- **Low / plain tone** has no modifier: `ka` → `ကာ`, `ki` → `ကီ`, `kan` → `ကန်`.
- **Creaky tone (`.`):** `ki.` → `ကိ`, `ke.` → `ကေ့`, `kan.` → `ကန့်`.
- **High tone (`:`):** `ka:` → `ကား`, `kan:` → `ကန်း`. The IME (fuzzy mode) also accepts `;` and the double-vowel spellings `kaa`, `kii`, `kuu`, `kee`.
- **No initial consonant:** Syllables starting with a vowel use the vowel carrier `အ` (`A` or `a.` in explicit mode; auto-prepended in fuzzy mode).

## 2. Explicit Consonants (All 33 + `ဉ`)

The explicit table is 1-to-1: **one spelling per character** (the vowel carrier `အ` has two: `A` before a rhyme, `a.` alone). Alternative spellings (`c`, `NY`, `HT`, `DH`, `B`, `hp`, `kay`, `kaa`, `ka;`, `f` for Asat and so on) are IME-only: `suggest()` accepts them, `decode()` does not. The table follows three rules:
1. **Lowercase** = everyday Burmese consonant (`t`, `d`, `n`, `l`, `ny`).
2. **`+ h`** = aspirated or Pāḷi voiced-aspirate partner (`kh`, `gh`, `zh`, `dh`, `bh`).
3. **Uppercase first letter** = retroflex or secondary partner (`T`, `Ht`, `D`, `Dh`, `N`, `L`, `Ny`).

| Group | Explicit Key | Unicode | Codepoint | Fuzzy Key |
| --- | --- | --- | --- | --- |
| Velar | `k` | က | U+1000 | `k` |
| Velar | `kh` | ခ | U+1001 | `kh` |
| Velar | `g` | ဂ | U+1002 | `g` |
| Velar | `gh` | ဃ | U+1003 | `g` |
| Velar | `ng` | င | U+1004 | `ng` |
| Palatal | `s` | စ | U+1005 | `s`, `c` |
| Palatal | `hs` | ဆ | U+1006 | `hs`, `s` |
| Palatal | `z` | ဇ | U+1007 | `z` |
| Palatal | `zh` | ဈ | U+1008 | `z` |
| Palatal | `Ny` | ဉ | U+1009 | `ny`, `NY` |
| Palatal | `ny` | ည | U+100A | `ny` |
| Retroflex | `T` | ဋ | U+100B | `t` |
| Retroflex | `Ht` | ဌ | U+100C | `ht`, `HT` |
| Retroflex | `D` | ဍ | U+100D | `d` |
| Retroflex | `Dh` | ဎ | U+100E | `d`, `DH` |
| Retroflex | `N` | ဏ | U+100F | `n` |
| Dental | `t` | တ | U+1010 | `t` |
| Dental | `ht` | ထ | U+1011 | `ht` |
| Dental | `d` | ဒ | U+1012 | `d` |
| Dental | `dh` | ဓ | U+1013 | `d` |
| Dental | `n` | န | U+1014 | `n` |
| Labial | `p` | ပ | U+1015 | `p` |
| Labial | `ph` | ဖ | U+1016 | `ph`, `hp` |
| Labial | `v` | ဗ | U+1017 | `b`, `B` |
| Labial | `bh` | ဘ | U+1018 | `b` |
| Labial | `m` | မ | U+1019 | `m` |
| Sonorant | `y` | ယ | U+101A | `y`, `r` |
| Sonorant | `r` | ရ | U+101B | `r`, `y` |
| Sonorant | `l` | လ | U+101C | `l` |
| Sonorant | `w` | ဝ | U+101D | `w` |
| Sonorant | `th` | သ | U+101E | `th` |
| Sonorant | `h` | ဟ | U+101F | `h` |
| Sonorant | `L` | ဠ | U+1020 | `l` |
| Carrier | `A`, `a.` | အ | U+1021 | (auto) |

## 3. Medials

- **Post-consonant medials:** `y` (`ျ` U+103B), `r` (`ြ` U+103C), `w` (`ွ` U+103D), `yw` (`ျွ`), `rw` (`ြွ`).
- **Ha-hto (`ှ` U+103E):** Typed before the consonant (`hm`, `hn`, `hl`, `hng`, `hny`, `hw`, `hy`, `sh`, etc.) and emitted after the consonant in canonical Unicode order.
- **`hy` is `ယှ`, `hY` is `ဟျ`:** `hy` follows the same pattern as `hm`, `hn` and `hl`. `ဟျ` is the one exception and uses the uppercase key `hY`, in the same style as `N`, `T` and `D`. The compound `ဟျွ` stays `hyw`; the decoder reads the longest key first, so `hywan` is `ဟျွန်`, and `hYw` is `ဟျ` followed by `ဝ`. This changes what `hy` meant (`ဟျ`), which is acceptable while v1 is still in design. The fuzzy IME suggests both `ယှ` and `ဟျ` for `hy`. `ယွှ` has no key.
- **`hw` is `ဝှ`, `hW` is `ဟွ`:** the same exception as `hY`: `ဟွ` takes the uppercase key because `hw` follows the `ှ` pattern. `hWan` is `ဟွန်` and `hwan` is `ဝှန်`. The fuzzy IME suggests both `ဝှ` and `ဟွ` for `hw`.
- **Compound medials:** `kyw` (`ကျွ`), `chyw` (`ချွ`), `hmy` (`မျှ`), `hmw` (`မွှ`), `hmrw` (`မြွှ`), `shw` (`ရွှ`), `hlw` (`လွှ`), etc.

## 4. Normalization, Escape Keys & Round-Trip Rules

1. **Tall `ါ` (`U+102B`) Rule:** Replace `ာ` (`U+102C`) with `ါ` (`U+102B`)—including inside `ော`, `ောင်`, and `ောက်`—whenever the base consonant is in `{ခ, ဂ, င, ဒ, ပ, ဝ}` and no medial (`ျ`, `ြ`, `ွ`, `ှ`) is present.
2. **Canonical Unicode Order:** `Consonant → Medials (ျ/ြ → ွ → ှ) → Vowel E (ေ) → Vowels (ိ/ီ/ု/ူ/ဲ) → Anusvara (ံ) / Vowel AA (ာ/ါ) → Final Consonant → Dot Below (့) → Asat (်) → Visarga (း)`. Dot Below comes before Asat, as in NFC (`ကန့်` is `U+1000 U+1014 U+1037 U+103A`).
3. **Escape Keys:**
   - `\` after a consonant forces an explicit Asat (`်` U+103A), e.g., `NyaN\` → `ဉာဏ်`, `k\` → `က်`.
   - `+` between two consonants inserts Virama (`္` U+1039) to stack them, e.g., `dhm+m` → `ဓမ္မ`, `pT+Hta-n\:` → `ပဋ္ဌာန်း`.
   - `ng+` inserts Kinzi (`င်္`, `င` + `်` + `္`), e.g., `mng+glapa` → `မင်္ဂလာပါ`.
   - `M` explicitly encodes Anusvara (`ံ` U+1036), separating `kaM` (`ကံ`) from `kam` (`ကမ်`), and `koM` (`ကုံ`) from `kun` (`ကုန်`).
4. **Syllable Separator (`-`):** Inserted during `encode()` only when needed to prevent greedy merging on `decode()`:
   - **Bare consonant before medial/digraph:** `ကရုဏာ` → `k-ru.Na` (without `-`, `kru.Na` would decode as `ကြုဏာ`).
   - **Open vowel before final consonant:** `ဌာန` → `Hta-n` (without `-`, `Htan` would decode as `ဌန်`).

## 5. Special Letters, Digits, Punctuation & Literal Text

**Special letters and words** (independent vowels, signs and the word `၎င်း`, written as whole-word keys, matched before anything else; `၎` is only ever written as part of `၎င်း`, so it has no key of its own):

| Key | Unicode | Codepoint |
| --- | --- | --- |
| `ywe.` | ၍ | U+104D |
| `hnai.` | ၌ | U+104C |
| `E.` | ၏ | U+104F |
| `I.` | ဣ | U+1023 |
| `I` | ဤ | U+1024 |
| `S` | ဿ | U+103F |
| `Yin:` | ၎င်း | U+104E U+1004 U+103A U+1038 |

The IME also accepts these spellings, which `decode()` does not (they add to the normal suggestions, so `ywe` offers `ယွေ` and `၍`):

| Character | Explicit key | IME-only spellings |
| --- | --- | --- |
| ၍ | `ywe.` | `ywe` |
| ၌ | `hnai.` | `hnai` |
| ၏ | `E.` | `ei`, `ei.` |
| ဣ | `I.` | `i.` |
| ဤ | `I` | `i` |
| ဿ | `S` | `ss` |
| ၎င်း | `Yin:` | `yin:` |

**Digits and punctuation:** `0`–`9` ↔ `၀`–`၉`, `,` ↔ `၊` (U+104A) and `|` ↔ `။` (U+104B).

**Literal text:** anything that is not Myanmar-block text is *literal*. A maximal run of literal text that MLR could misread (it contains an ASCII letter or digit, or one of `- \ + . : , | { }`) is wrapped in `{…}`, with `}` doubled inside:

- `Hello` ↔ `{Hello}`
- `Win Metta ဓမ္မ` ↔ `{Win Metta }dhm+m`
- `a}` ↔ `{a}}}`

Other literal runs (spaces, `'`, `;`, `(`, accented letters and so on) pass through unchanged, so `ဓမ္မ စာ` is `dhm+m sa`. A hyphen is the syllable separator, so `ဓမ္မ - စာ` is `dhm+m{ - }sa`.

Decoding rules for `{…}`:

| Input | Result |
| --- | --- |
| `{a}}b}` | literal `a}b` (`}}` is an escaped `}`) |
| `{{a}` | literal `{a` (only `}` is special inside) |
| `{}` | empty literal (decoders accept it; encoders never emit it) |
| `{Hello` | **error** (unclosed `{`, reported with its index) |
| `Hello}` | **error** (a `}` outside a literal has no meaning) |
| `{a}}` | **error** (`}}` is an escaped `}`, so the literal never closes) |

## 6. Scope & Strictness

MLR covers Burmese and Pāḷi (`U+1000`–`U+104F`). An encoder MUST by default reject, with an error naming the character and its index:

- Myanmar-block characters with no MLR form (`U+1050`–`U+109F`, `ဢ`, `ဨ`, `ဳ`, `ဴ`, `ဵ`, and `၎` on its own) and stray combining marks;
- medial combinations with no MLR key (such as `တှ`), rather than dropping them;
- text that would not decode back to itself (non-canonical input such as a non-tall `ာ` after `ဒ`, or an onset whose key is shared with another letter such as `နျ`, which would read as `ည`).

An encoder MAY offer a non-strict mode that passes such characters through. Its output is then not pure ASCII and not guaranteed to round-trip.

An encoder normalizes (NFC) only the Myanmar-block runs of its input. Text outside the Myanmar block is encoded exactly as given, so `decode(encode(x))` returns it unchanged even when it is not in NFC.

All machine-readable tables are in [mlr-spec.json](mlr-spec.json), and language-agnostic conformance cases are in [test-vectors.json](test-vectors.json).
