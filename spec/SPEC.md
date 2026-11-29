# MLR — Myanmar Lossless Romanization (v1.0.0)

**MLR (Myanmar Lossless Romanization)** is a pure-ASCII, 100% bijective (lossless round-trip) Romanization standard for Myanmar (Burmese) and Pāḷi in Myanmar Unicode (`U+1000`–`U+109F`), paired with a fuzzy-to-explicit IME layer.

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
- **High tone (`:` or `;`):** `ka:` / `ka;` → `ကား`, `kan:` → `ကန်း`. Open vowels also accept double-vowel aliases (`kaa`, `kii`, `kuu`, `kee`) in fuzzy mode.
- **No initial consonant:** Syllables starting with a vowel use the vowel carrier `အ` (`A` or `a.` in explicit mode; auto-prepended in fuzzy mode).

## 2. Explicit Consonants (All 33 + `ဉ`)

The explicit table is 1-to-1 and follows three rules:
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
| Palatal | `s` (`c`) | စ | U+1005 | `s` |
| Palatal | `hs` | ဆ | U+1006 | `hs`, `s` |
| Palatal | `z` | ဇ | U+1007 | `z` |
| Palatal | `zh` | ဈ | U+1008 | `z` |
| Palatal | `Ny` (`NY`) | ဉ | U+1009 | `ny` |
| Palatal | `ny` | ည | U+100A | `ny` |
| Retroflex | `T` | ဋ | U+100B | `t` |
| Retroflex | `Ht` (`HT`) | ဌ | U+100C | `ht` |
| Retroflex | `D` | ဍ | U+100D | `d` |
| Retroflex | `Dh` (`DH`) | ဎ | U+100E | `d` |
| Retroflex | `N` | ဏ | U+100F | `n` |
| Dental | `t` | တ | U+1010 | `t` |
| Dental | `ht` | ထ | U+1011 | `ht` |
| Dental | `d` | ဒ | U+1012 | `d` |
| Dental | `dh` | ဓ | U+1013 | `d` |
| Dental | `n` | န | U+1014 | `n` |
| Labial | `p` | ပ | U+1015 | `p` |
| Labial | `ph` (`hp`) | ဖ | U+1016 | `ph`, `hp` |
| Labial | `v` (`B`) | ဗ | U+1017 | `b` |
| Labial | `bh` | ဘ | U+1018 | `b` |
| Labial | `m` | မ | U+1019 | `m` |
| Sonorant | `y` | ယ | U+101A | `y`, `r` |
| Sonorant | `r` | ရ | U+101B | `r`, `y` |
| Sonorant | `l` | လ | U+101C | `l` |
| Sonorant | `w` | ဝ | U+101D | `w` |
| Sonorant | `th` | သ | U+101E | `th` |
| Sonorant | `h` | ဟ | U+101F | `h` |
| Sonorant | `L` | ဠ | U+1020 | `l` |
| Carrier | `A` (`a.`) | အ | U+1021 | (auto) |

## 3. Medials (Grade 1: Lessons 9–14)

- **Post-consonant medials:** `y` (`ျ` U+103B), `r` (`ြ` U+103C), `w` (`ွ` U+103D), `yw` (`ျွ`), `rw` (`ြွ`).
- **Ha-hto (`ှ` U+103E):** Typed before the consonant (`hm`, `hn`, `hl`, `hng`, `hny`, `hw`, `sh`, etc.) and emitted after the consonant in canonical Unicode order.
- **Compound medials:** `kyw` (`ကျွ`), `chyw` (`ချွ`), `hmy` (`မျှ`), `hmw` (`မွှ`), `hmrw` (`မြွှ`), `shw` (`ရွှ`), `hlw` (`လွှ`), etc.

## 4. Normalization, Escape Keys & Round-Trip Rules

1. **Tall `ါ` (`U+102B`) Rule:** Replace `ာ` (`U+102C`) with `ါ` (`U+102B`)—including inside `ော`, `ောင်`, and `ောက်`—whenever the base consonant is in `{ခ, ဂ, င, ဒ, ပ, ဝ}` and no medial (`ျ`, `ြ`, `ွ`, `ှ`) is present.
2. **Canonical Unicode Order:** `Consonant → Medials (ျ/ြ → ွ → ှ) → Vowel E (ေ) → Vowels (ိ/ီ/ု/ူ/ဲ) → Anusvara (ံ) / Vowel AA (ာ/ါ) → Final Consonant + Asat (်) → Dot Below (့) → Visarga (း)`.
3. **Escape Keys:**
   - `\` or `f` after a consonant forces an explicit Asat (`်` U+103A), e.g., `NyaN\` → `ဉာဏ်`, `k\` → `က်`.
   - `+` between two consonants inserts Virama (`္` U+1039) to stack them, e.g., `dhm+m` → `ဓမ္မ`, `pT+Htan:` → `ပဋ္ဌာန်း`.
   - `ng+` inserts Kinzi (`င်္`, `င` + `်` + `္`), e.g., `mng+g'lapa` → `မင်္ဂလာပါ`.
   - `M` explicitly encodes Anusvara (`ံ` U+1036), separating `kaM` (`ကံ`) from `kam` (`ကမ်`), and `koM` (`ကုံ`) from `kun` (`ကုန်`).
4. **Syllable Separator (`'`):** Inserted during `encode()` only when needed to prevent greedy merging on `decode()`:
   - **Bare consonant before medial/digraph:** `ကရုဏာ` → `k'ru.Na` (without `'`, `kru.Na` would decode as `ကြုဏာ`).
   - **Open vowel before final consonant:** `ဌာန` → `Hta'n` (without `'`, `Htan` would decode as `ဌန်`).
   - **Vowel before vowel carrier:** `ကာအ` → `ka'a.` (without `'`, `kaa.` would conflict with `kaa`).

All machine-readable tables are in [mlr-spec.json](mlr-spec.json), and language-agnostic conformance cases are in [test-vectors.json](test-vectors.json).
