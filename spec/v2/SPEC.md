# MLR v2 (draft)

<!-- markdownlint-disable MD060 -->
<!-- Prettier and markdownlint count Burmese combining marks differently, so table pipes cannot satisfy both. -->

**Status:** draft, decided in conversation on 2026-11-30. Nothing implements it yet: `spec/SPEC.md`, `spec/mlr-spec.json`, `spec/test-vectors.json` and the TypeScript codec are still v1.0.0. Test cases for this draft are in [test-vectors.json](test-vectors.json). The spellings in it were derived by hand from the rules below, so the first codec that implements v2 may disagree with one. A disagreement is a question about this text, not a bug to fix in the vector.

**Goal:** stay lossless (`decode(encode(unicode)) === unicode`), but read like the way most Burmese people already write Burmese in Roman letters: `aung` is အောင်, `ka` is က, `kaa` is ကာ.

## 0. What changes from v1

| Area               | v1                                                                      | v2                                                                                    |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Bare consonant     | `k` is က                                                                | `k` alone is invalid; `ka` is က                                                       |
| Long vowels        | `ka` ကာ, `ki` ကီ, `ku` ကူ                                                 | `kaa` ကာ, `kii` ကီ, `kuu` ကူ; `ka`, `ki`, `ku` are the short (creaky) forms က, ကိ, ကု     |
| High tone          | `ka:` ကား                                                               | `kaa:` ကား, `kii:` ကီး, `kuu:` ကူး                                                      |
| Vowel carrier အ    | `A` or `a.`; a leading vowel is a different letter (`u` is ဦ, `e` is ဧ) | no consonant means အ: `aung` is အောင်; `A` is an IME alias                             |
| Independent vowels | `u`, `e`, `I.`, `I`                                                     | uppercase first letter: `U.` ဥ, `U` ဦ, `U:` ဦး, `E` ဧ, `Aw` ဪ, `Aw:` ဩ, `I.` ဣ, `I` ဤ |
| ဘ and ဗ            | `bh` ဘ, `v` ဗ                                                           | `b` ဘ, `bh` ဗ; `v` is an IME alias                                                    |
| Asat               | `\`                                                                     | `f`; `\` is an IME alias                                                              |
| Stacking and kinzi | `+`, `ng+`                                                              | `x`, `ngx`; `+` is an IME alias                                                       |
| Separator `-`      | before a medial or digraph, and before a final consonant                | only in three cases inside a word (§7)                                                |
| Decoding           | greedy longest match                                                    | a consonant followed by a vowel letter starts a syllable (§1)                         |

`q` is unused and kept free.

## 1. Syllables and how they are read

```text
Syllable = [Initial C] + [Medial M] + Vowel V + [Tone T]      (a syllable with a vowel)
         | [Initial C] + [Medial M] + Ending                  (a syllable ending in a consonant)
```

- **A consonant needs a vowel letter.** `ka` is က, `kha` is ခ, `ma` is မ. A bare `k` is an error.
- **A consonant without a vowel letter is valid only as an ending:** before `f` (asat) or `x` (stack, kinzi), or inside a rhyme such as `an` (န်) or `et` (က်).
- **Reading rule.** A consonant followed by a vowel letter always starts a syllable. It is read as an ending only when no vowel letter follows it. `kana` is ka + na (ကန), `kan` is ကန် (a rhyme), and `kanaung` is ka + naung (ကနောင်), not ကန်အောင်.
- **Consonant keys are read longest first, as units.** `kha` is ခ, not က followed by ဟ, and `kanya` is ka + nya (ကည), not ကန် followed by ယ.
- **Decoders MUST NOT backtrack.** Input that can only be read by backtracking is an error. The separator (§7) removes the ambiguity.
- **No initial consonant:** a syllable that begins with a vowel letter is အ plus that vowel (§5).

## 2. Consonants

One explicit spelling per character. Add a vowel letter to make a syllable (`ka`, `kha`). The key is the part before the vowel.

| Group     | Key                          | Unicode       | Notes                                         |
| --------- | ---------------------------- | ------------- | --------------------------------------------- |
| Velar     | `k` `kh` `g` `gh` `ng`       | က ခ ဂ ဃ င     |                                               |
| Palatal   | `s` `hs` `z` `zh` `Ny` `ny`  | စ ဆ ဇ ဈ ဉ ည   |                                               |
| Retroflex | `T` `Ht` `D` `Dh` `N`        | ဋ ဌ ဍ ဎ ဏ     | uppercase first letter                        |
| Dental    | `t` `ht` `d` `dh` `n`        | တ ထ ဒ ဓ န     |                                               |
| Labial    | `p` `ph` `b` `bh` `m`        | ပ ဖ ဘ ဗ မ     | **`b` is ဘ and `bh` is ဗ**, the reverse of v1 |
| Sonorant  | `y` `r` `l` `w` `th` `h` `L` | ယ ရ လ ဝ သ ဟ ဠ |                                               |

The vowel carrier အ has no key of its own (§5).

**Aliases (IME only, `decode()` rejects them):** `c` စ, `ch` ဆ, `j` ဇ, `jh` ဈ, `v` ဗ, plus the v1 aliases that are not replaced here (`NY`, `HT`, `DH` and so on).

## 3. Vowels and tones

Tone marks: `.` creaky, `:` high, nothing for low or plain. For the open vowels `a`, `i`, `u` the vowel letter itself carries the tone.

**Open vowels**

| Rhyme | Creaky     | Plain (low) | High       |
| ----- | ---------- | ----------- | ---------- |
| a     | `ka` က     | `kaa` ကာ    | `kaa:` ကား |
| i     | `ki` ကိ     | `kii` ကီ     | `kii:` ကီး  |
| u     | `ku` ကု     | `kuu` ကူ     | `kuu:` ကူး  |
| e     | `ke.` ကေ့   | `ke` ကေ     | `ke:` ကေး  |
| o     | `ko.` ကို့    | `ko` ကို      | `ko:` ကိုး   |
| ae    | `kae.` ကဲ့   | `kae` ကယ်    | `kae:` ကဲ   |
| aw    | `kaw.` ကော့ | `kaw` ကော်   | `kaw:` ကော |

`e` is the exception to doubling: ေ is already the plain sign, so `ke` is ကေ and `ke.` is ကေ့ (the same as v1). `o`, `ae` and `aw` follow `e` and keep their v1 spellings.

**Closed vowels and stopped endings keep their v1 spellings and tones:** `kan` ကန်, `kan.` ကန့်, `kan:` ကန်း, `kaung` ကောင်, `kaung:` ကောင်း, `ket` ကက်, `kat` ကတ်, `king` ကင်, `kam` ကမ်, `kaM` ကံ and so on. Because these rhymes contain a vowel letter, `kan` needs no `a` after the `k`.

**Invalid in the explicit spelling:** `ka:`, `ki:` and `ku:`, because a high tone on a short vowel does not exist. The IME accepts them as aliases for `kaa:`, `kii:` and `kuu:`. `ka.`, `ki.` and `ku.` are also invalid (the short vowel is already the creaky form) and are IME aliases for `ka`, `ki` and `ku`.

**IME alias:** `ar` for `aa` (`kar` is ကာ).

**Tall `ါ`** (U+102B, v1 §4 rule 1) is unchanged: `aa` is ါ after ခ ဂ င ဒ ပ ဝ when no medial is present (`khaa` ခါ, `paa` ပါ, `waa` ဝါ), and ာ otherwise (`kaa` ကာ, `kyaa` ကျာ).

## 4. Medials and ha-hto

The keys are unchanged: `y` ျ, `r` ြ, `w` ွ, `yw` ျွ, `rw` ြွ after the consonant, and `h` ှ typed before it (`hm`, `hn`, `hl`, `hng`, `hny`, `sh`, `shw`, `hmy` …, `hY` ဟျ, `hW` ဟွ). Each still needs a vowel letter: `kya` is ကျ, `kyaa` is ကျာ, `hma` is မှ, `hmaa` is မှာ, `shwe` is ရွှေ. Canonical Unicode order is unchanged from v1.

## 5. The vowel carrier and independent vowels

- **No consonant means အ.** A syllable that starts with a vowel letter is အ plus that vowel when it is at the start of the input, after a space, or after the separator `-`: `a` အ, `aa` အာ, `aa:` အား, `aung` အောင်, `aung.` အောင့်, `aung:` အောင်း, `i` အိ, `ii` အီ, `u` အု, `uu` အူ, `e` အေ, `o` အို, `aw` အော်, `an` အန်.
- **Independent vowels start with an uppercase letter:** `I.` ဣ, `I` ဤ, `U.` ဥ, `U` ဦ, `U:` ဦး, `E` ဧ, `Aw` ဪ, `Aw:` ဩ. `E.` stays the special word ၏. Because a bare `w` is invalid, `Aw` can only be ဪ, and `Awa` is အဝ.
- `A` is an IME alias for အ.
- **Special letters and words** are unchanged from v1 §5: `ywe.` ၍, `hnai.` ၌, `E.` ၏, `S` ဿ, `Yin:` ၎င်း.

## 6. Escape keys and normalization

| Key   | Meaning                                         | Example                 |
| ----- | ----------------------------------------------- | ----------------------- |
| `f`   | explicit asat ် (IME alias `\`)                  | `NyaaNf` ဉာဏ်            |
| `x`   | virama ္ , stacks two consonants (IME alias `+`) | `dhamxma` ဓမ္မ           |
| `ngx` | kinzi င်္                                         | `mangxgalaapaa` မင်္ဂလာပါ |
| `M`   | anusvara ံ                                       | `kaM` ကံ                 |

A bare consonant before `f` or `x` is an ending, so it needs no vowel letter (`Nf`, `mx`). Canonical Unicode order, the tall `ါ` rule and the dot-below-before-asat order are unchanged from v1 §4.

## 7. The separator `-`

`encode()` inserts `-` only in these three cases, always inside a word. `decode()` removes it. A space removes all three cases, so `kan aung` needs no separator.

| Case                                                                                                         | Without `-`                                     | With `-`                                               |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------ |
| A vowel-initial syllable after `a` or `aa` (`kaa` is ကာ). After `i`, `u`, `e` or `o` no separator is needed. | `kaa` ကာ, `kae` ကယ်                              | `ka-a` ကအ, `ka-e` ကအေ                                  |
| A vowel-initial syllable after a final consonant                                                             | `kanaung` ကနောင်                                 | `kan-aung` ကန်အောင်                                      |
| A final consonant whose letter joins the next start into another consonant                                   | `kanga` ကင, `matha` မသ, `kanya` ကည, `ketha` ကေသ | `kan-ga` ကန်ဂ, `mat-ha` မတ်ဟ, `kan-ya` ကန်ယ, `ket-ha` ကက်ဟ |

The old v1 cases (a bare consonant before a medial, an open vowel before a final consonant) are gone: `kaha` is ကဟ and `kha` is ခ, `Htaana` is ဌာန and `Htan` is ဌန်.

## 8. Digits, punctuation, literal text, scope

Digits, `,` ၊, `|` ။, the `{…}` literal rules and the scope and strictness rules (v1 §5 and §6) are unchanged. New decoder errors: a consonant without a vowel letter and not an ending (`k`, `kh`), a stray `f` or `x`, an invalid tone key (`ka:`, `ki:`, `ku:`, `ka.`), and a vowel-initial syllable inside a word without `-`.

## 9. The IME layer

The fuzzy IME (`suggest()`) is a superset of `decode()` and shows explicit MLR for each candidate. Aliases are IME-only:

| Alias                                          | Reads as             | Example                       |
| ---------------------------------------------- | -------------------- | ----------------------------- |
| `ar`                                           | `aa`                 | `kar` ကာ                      |
| `c` `ch` `j` `jh` `v`                          | စ ဆ ဇ ဈ ဗ            | `cha` ဆ, `ja` ဇ               |
| `\` `+` `A`                                    | `f` `x` အ            | `k\` is the old asat spelling |
| `ka:` `ki:` `ku:`                              | `kaa:` `kii:` `kuu:` | `ka:` ကား                     |
| `ka.` `ki.` `ku.`                              | `ka` `ki` `ku`       |                               |
| doubled consonants (`mm`, `tt`)                | a stack (`mx m`)     | `dhamma` ဓမ္မ                  |
| a letter and its own aspirate (`kkha`, `ddha`) | a stack              | `kkha` က္ခ, `ddha` ဒ္ဓ          |

- `chy` stays the key for ချ, so `chya` is ချ and never ဆ followed by ျ.
- **Pāḷi ranking:** when `bh` follows a stack marker (`x`, or a doubling alias such as `bbh` or `ddh`), the IME suggests ဘ first, the Pāḷi reading. Elsewhere `bh` suggests ဗ first.

## 10. Assumptions to confirm

These were not decided explicitly. They are written as the simplest reading.

1. `o`, `ae` and `aw` keep their v1 spellings (the same exception as `e`).
2. `ka.`, `ki.` and `ku.` are invalid explicit spellings and IME aliases.
3. A leading `u`, `i`, `e`, `o` and `aw` are အ plus the vowel, not independent vowels.
4. `\` and `+` still count as characters a literal run must wrap, as in v1, even though they are IME-only.
5. The decoder is non-backtracking, so `kaaung` is an error rather than ka + aung.
6. The v1 IME aliases not mentioned here (`NY`, `HT`, `DH`, `hp`, `ay`, `ee`, `ss`, …) carry over, except the ones whose meaning changed above (`aa`, `ii`, `uu` and `ee` were high-tone aliases).
