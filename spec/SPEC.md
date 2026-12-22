# MLR — Myanmar Lossless Romanization (v2.1.0)

<!-- markdownlint-disable MD060 -->
<!-- Prettier and markdownlint count Burmese combining marks differently, so table pipes cannot satisfy both. -->

**Status:** v2.1.0. The TypeScript package `@winmetta/mlr` 1.0.0 was published to npm on 2026-12-16 with spec v1.0.0. **v2.0.0 changes how MLR writes the tall `ါ` and short `ာ`** (§3): a stack is decided by its top consonant (not the bottom one), `ဒွ ခွ ဝှ` take the tall form, `ငှါ` is accepted by `validate`, and `အဓိပ္ပာယ်` and `ဆုတ်ခွာ` are whole-word exceptions. Text written with v1 can decode to a different spelling in these cases, so it is a major version. **v2.1.0 adds without changing any existing text:** the whole-word key `hngaav` writes the accepted tall `ငှါ`, which `encode` could not write before, and §3 now decides a stack followed by a medial (short). The design was decided in conversation on 2026-11-30 and is implemented by the TypeScript codec in `packages/ts`. It replaces an early draft of v1.0.0 that nobody used; that draft is only in the git history. Design changes after the release follow the versioning rules in `AGENTS.md`. The machine-readable tables are in [mlr-spec.json](mlr-spec.json) and the conformance cases in [test-vectors.json](test-vectors.json). Implementing the draft turned up a few places where it disagreed with itself; §10 lists how each was settled.

**Scope:** Burmese and Pāḷi in Myanmar Unicode (`U+1000`–`U+104F`), pure ASCII output, and a fuzzy IME layer. Other Myanmar-block characters (`U+1050`–`U+109F` and the Shan/Mon letters `ဢ`, `ဨ`, `ဳ`, `ဴ`, `ဵ`) are out of scope (§8).

**Goal:** stay lossless (`decode(encode(unicode)) === unicode`), but read like the way most Burmese people already write Burmese in Roman letters: `aung` is အောင်, `ka` is က, `kaa` is ကာ.

## 0. What changed from the early draft

| Area               | Early draft                                                             | v1.0.0                                                                                |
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
- **A rhyme that ends in consonant letters** (`an`, `aw`, `aung`, `et`, `oy` and so on) is skipped when those final letters are the start of the next unit, that is a consonant key followed by a vowel letter, a stack key `x` or an asat key `f`. This is why `kana` is ka + na and `manxtale:` is ma + nx + ta + le:, and why `kawa` is ka + wa (ကဝ), not ကော် followed by a vowel.
- **Decoders MUST NOT backtrack.** Input that can only be read by backtracking is an error. The separator (§7) removes the ambiguity.
- **No initial consonant:** a syllable that begins with a vowel letter is အ plus that vowel (§5).

## 2. Consonants

One explicit spelling per character. Add a vowel letter to make a syllable (`ka`, `kha`). The key is the part before the vowel.

| Group     | Key                          | Unicode       | Notes                                                      |
| --------- | ---------------------------- | ------------- | ---------------------------------------------------------- |
| Velar     | `k` `kh` `g` `gh` `ng`       | က ခ ဂ ဃ င     |                                                            |
| Palatal   | `s` `hs` `z` `zh` `Ny` `ny`  | စ ဆ ဇ ဈ ဉ ည   |                                                            |
| Retroflex | `T` `Ht` `D` `Dh` `N`        | ဋ ဌ ဍ ဎ ဏ     | uppercase first letter                                     |
| Dental    | `t` `ht` `d` `dh` `n`        | တ ထ ဒ ဓ န     |                                                            |
| Labial    | `p` `ph` `b` `bh` `m`        | ပ ဖ ဘ ဗ မ     | **`b` is ဘ and `bh` is ဗ**, the reverse of the early draft |
| Sonorant  | `y` `r` `l` `w` `th` `h` `L` | ယ ရ လ ဝ သ ဟ ဠ |                                                            |

The vowel carrier အ has no key of its own (§5).

**Aliases (IME only, `decode()` rejects them):** `c` စ, `ch` ဆ, `j` ဇ, `jh` ဈ, `v` ဗ, plus the early-draft aliases that are not replaced here (`NY`, `HT`, `DH` and so on).

## 3. Vowels and tones

Tone marks: `.` creaky, `:` high, nothing for low or plain. For the open vowels `a`, `i`, `u` the vowel letter itself carries the tone.

Open vowels:

| Rhyme | Creaky     | Plain (low) | High       |
| ----- | ---------- | ----------- | ---------- |
| a     | `ka` က     | `kaa` ကာ    | `kaa:` ကား |
| i     | `ki` ကိ     | `kii` ကီ     | `kii:` ကီး  |
| u     | `ku` ကု     | `kuu` ကူ     | `kuu:` ကူး  |
| e     | `ke.` ကေ့   | `ke` ကေ     | `ke:` ကေး  |
| o     | `ko.` ကို့    | `ko` ကို      | `ko:` ကိုး   |
| ae    | `kae.` ကဲ့   | `kae` ကယ်    | `kae:` ကဲ   |
| aw    | `kaw.` ကော့ | `kaw` ကော်   | `kaw:` ကော |

`e` is the exception to doubling: ေ is already the plain sign, so `ke` is ကေ and `ke.` is ကေ့ (the same as the early draft). `o`, `ae` and `aw` follow `e` and keep their early-draft spellings. Keys that end in a tone mark (`kaw:`, `kan.`) are never skipped by the reading rule in §1.

**Closed vowels and stopped endings keep their early-draft spellings and tones (the full list is in [mlr-spec.json](mlr-spec.json)):** `kan` ကန်, `kan.` ကန့်, `kan:` ကန်း, `kaung` ကောင်, `kaung:` ကောင်း, `ket` ကက်, `kat` ကတ်, `king` ကင်, `kam` ကမ်, `kaM` ကံ and so on. Because these rhymes contain a vowel letter, `kan` needs no `a` after the `k`.

**Invalid in the explicit spelling:** `ka:`, `ki:` and `ku:`, because a high tone on a short vowel does not exist. The IME accepts them as aliases for `kaa:`, `kii:` and `kuu:`. `ka.`, `ki.` and `ku.` are also invalid (the short vowel is already the creaky form) and are IME aliases for `ka`, `ki` and `ku`.

**IME alias:** `ar` for `aa` (`kar` is ကာ).

**Tall `ါ`** (U+102B): `ာ` (U+102C) becomes `ါ`, also inside `ော`, `ောင်` and `ောက်`, after ခ ဂ င ဒ ပ ဝ when no medial is present (the plain-consonant rule; stacks and the pairs ဒွ ခွ ဝှ follow the rule below). So `aa` is ါ there (`khaa` ခါ, `paa` ပါ, `waa` ဝါ), and ာ otherwise (`kaa` ကာ, `kyaa` ကျာ).

- **Rule (decided by Win Metta on 2026-12-20 and 2026-12-21).** The aa sign takes the form that suits the letter it sits next to. The tall form (ါ, and ေါ with ေ) is used when that letter is one of `ခ ဂ င ဒ ပ ဝ`; every other letter takes the short ာ (ော with ေ). Which letter that is:
  - **Plain consonant:** the consonant itself: `ခါ ဂါ ငါ ဒါ ပါ ဝါ`, `ခေါ် ဒေါ် ပေါင်း`; `တာ ကာ အာ မာ`, `ဓာတ်`.
  - **Stack (virama ္):** the **top** consonant, not the bottom one: tall if the top is one of the six (`ဒ္ဓ ဒ္ဒ ပ္ပ ပ္ဖ ဂ္ဂ ဂ္ဃ`: `သဒ္ဓါ`, `သဒ္ဒါ`), short otherwise (`က္ခ မ္ပ န္ဓ န္ဒ တ္တ န္တ မ္မ ဋ္ဌ ဗ္ဗ စ္ဆ န္န တ္ထ`: `သိက္ခာ`, `သမ္ပာ`). The reason given for it: `ဒ` with a short ာ would look like `အ`, so a stack with top `ဒ` needs the tall form, and the bottom consonant does not change what the sign sits next to.
  - **Kinzi (င်္):** the consonant under the kinzi mark, as for a plain consonant: tall in `င်္ခ င်္ဂ` (`သင်္ခါရ`), short in `င်္ဃ င်္က`.
  - **Medials:** any medial gives the short form (`ချာ ခြာ ပျာ ပြာ ဖွာ`, `ချော ခြောက် ပျော် ပြော နှောက်`, `ဒြ ဂြ`, `ငြာ ငြား`), except the three pairs `ဒွ ခွ ဝှ`, which are tall (`ဒွါရ`, `ခွါ`, `ဇိဝှါ`). `ငှာ` is short by default (`hngaa`), and the tall `ငှါ` is also accepted: the old print mixes both, so `validate` accepts either. `hngaa` always decodes to the short `ငှာ`, so the tall one has its own whole-word key, `hngaav`, which `encode` writes and `decode` reads (`v` is a letter that is no other key, so no existing MLR changes). Modern books write `ငှာ` short (OCR 65 short against 1 tall, none tall in four text layers); only the old nissaya print mixes both. `ငြာ ငြား` are short in all four books. `ငေါ ငော` have too few readings to conclude.
  - **Stack followed by a medial** (`န္တွ က္ခွ ပ္ပျ ဒ္ဒွ`): short, whatever the top letter. The medial sits on the bottom consonant of the stack, and the three tall pairs `ဒွ ခွ ဝှ` are plain-consonant cases only, so they do not apply under a stack (`သန္တွာ သက္ခွာ ပ္ပျာ သဒ္ဒွာ`; the tall `သန္တွါ` is invalid). The only such context with enough print readings is `န္တွ`: short in all 124 (OCR; the glyph check reads 118 short and none tall). The other stacks with a medial are rare and have no anchored print sample, so a tall top such as `ဒ္ဒွ` is short by this decision and not by evidence.
  - **Lexical exceptions** sit on top of the rule (below).
- **Same sound.** ါ and ာ are one vowel; the choice is only spelling. The tall form is the convention for these round-topped letters, where the short ာ joined to them is hard to read.
- **Evidence.** The decisions follow the printed Sixth Synod books (Tesseract and a glyph check reading the KBRL and DhammaDownload scans, which are one print tradition, plus a Win Metta maintainer's own look), not VRI or CST text: VRI's Myanmar script is generated from a Devanagari master and writes the opposite for plain `ဒ`, `က္ခ`, `ဒ္ဒ`, `မ္ပ`, `ဒွ`, `ခွ` and `ဝှ`. On the 67 stack and kinzi contexts with at least 30 OCR readings, the top-letter rule predicts the print in all 67; a rule based on the bottom consonant (what the codec did before) fails 7 of 67: `က္ခ`, `က္ခေ`, `မ္ပ` (print short), `ဒ္ဓ`, `ဒ္ဓေ` (print tall) and `န္ဒ`, `န္ဒေ` (print short). Only the table was tested; it has not been checked against a grammar book. The analysis covers 162 contexts; its table is kept in Win Metta's private repositories. The counts for `ဒွ` (112 of 235 anchored), `ခွ` (40 of 46) and `ဝှ` (47 of 55) are small, and modern dictionary prose writes `ခွ` mostly short (73 tall against 193 short). Plain `ဓ` is never tall in print, and in the Win Metta copies of the English–Myanmar dictionary data and the Pāḷi–Myanmar dictionaries (counted on 2026-12-20) it is followed by the short ာ about 2,500 times.
- **Provisional.** Plain `င` (`ငါ`, `ငါး`, `ငါ့`) is decided tall. It occurs in no root-text volume; Burmese prose supports it: no short ငာ in about 515 readings across three books, and none in four more books (about 1,000 tall readings in their text layers). That is Tesseract, a glyph check and text layers, and no person has confirmed any reading yet. `မ္ဓ ယ္ဓ ရ္ဓ` also never occur in print; the rule makes them short (top `မ ယ ရ`). `ဂ္ဃ` follows the rule with no anchored print sample. Rare stacks such as `ဇ္ဂ က္ဂ လ္ဂ` become short under the rule but have no print evidence.
- **Not tested.** `ဈ`, `ဇ္ဈ`, `ဏ္ဏ`, `ဋ္ဋ`, `ဍ္ဍ` and `င်္ချ`: the readings are unanchored and short, consistent with the rule, but nobody has looked.
- **Lexical exceptions.** Burmese spelling can have words that keep a form against the rule above. The decided one is `အဓိပ္ပာယ်` (key `adhipxpaayf`), kept as a Burmese lexical exception although `ပ္ပ` is tall: the Win Metta dictionary data writes the word both ways (`အဓိပ္ပါယ်ကို` and `အဓိပ္ပာယ်ကို`), and no Myanmar Language Commission source was checked. In Pāḷi text the rule still applies (`အဓိပ္ပါယော`, `သပ္ပါယ`; 275 aligned print examples), and the tall `အဓိပ္ပါယ်` is valid and written `adhipxpaa-yf`. A second decided one is `ဆုတ်ခွာ`, which keeps the short ာ after `ခွ`. The other known candidate is `ခွ` in general, where Pāḷi print is tall but modern Burmese prose is mostly short; that is not decided here. Both have a whole-word key (`adhipxpaayf`, `hsokkhwaa`), and `validate` accepts them as written. The tall spelling of each follows the rule and is written with the separator (`adhipxpaa-yf`, `hsok-khwaa`).
- **Implementation.** `decode`, `encode`, the IME and `validate` all follow this rule. `mlr-spec.json` holds the data (`tallAaConsonants`, `tallAaMedialPairs` and `lexicalShortAa`); the top consonant of a stack is read from the text before the syllable. `encode` refuses the spelling the rule does not give (`သိက္ခါ`, `သမ္ပါ`, `သဒ္ဓာ`), and `validate` reports it as `tall-aa`.

## 4. Medials and ha-hto

The keys are unchanged: `y` ျ, `r` ြ, `w` ွ, `yw` ျွ, `rw` ြွ after the consonant, and `h` ှ typed before it (`hm`, `hn`, `hl`, `hng`, `hny`, `sh`, `shw`, `hmy` …, `hY` ဟျ, `hW` ဟွ). Each still needs a vowel letter: `kya` is ကျ, `kyaa` is ကျာ, `hma` is မှ, `hmaa` is မှာ, `shwe` is ရွှေ. Canonical Unicode order is unchanged from v1.

## 5. The vowel carrier and independent vowels

- **No consonant means အ.** A syllable that starts with a vowel letter is အ plus that vowel when it is at the start of the input, after a space, or after the separator `-`: `a` အ, `aa` အာ, `aa:` အား, `aung` အောင်, `aung.` အောင့်, `aung:` အောင်း, `i` အိ, `ii` အီ, `u` အု, `uu` အူ, `e` အေ, `o` အို, `aw` အော်, `an` အန်.
- **Independent vowels start with an uppercase letter:** `I.` ဣ, `I` ဤ, `U.` ဥ, `U` ဦ, `U:` ဦး, `E` ဧ, `Aw` ဪ, `Aw:` ဩ. `E.` stays the special word ၏. They are whole-word keys, matched before anything else, so `Awa` is ဪ followed by အ. The letters အ and ဝ are `awa`: `aw` followed by a vowel letter is a consonant start (§1), so it reads as a + wa.
- `A` is an IME alias for အ.
- **Special letters and words** are whole-word keys: `ywe.` ၍, `hnai.` ၌, `E.` ၏, `S` ဿ, `adhipxpaayf` အဓိပ္ပာယ်, `hsokkhwaa` ဆုတ်ခွာ, `hngaav` ငှါ, `Yin:` ၎င်း (`၎` is only ever written as part of `၎င်း`, so it has no key of its own). `hngaav` is the one key of these that is a syllable and not a word: it writes the tall `ငှါ` (§3), because `hngaa` is the default short `ငှာ`. `S` is a letter on its own with no vowel letter, so `wipaSnaa` is ဝိပဿနာ and ဿ cannot take a vowel sign. `adhipxpaayf` is a word key because the standard spelling အဓိပ္ပာယ် keeps the short ာ after the stack, where the tall-aa rule (§3) would write ါ. The tall form အဓိပ္ပါယ် is still valid Unicode and is written `adhipxpaa-yf`. The same holds for `hsokkhwaa`: ဆုတ်ခွာ keeps the short ာ after ခွ, and the tall ဆုတ်ခွါ is written `hsok-khwaa`.

## 6. Escape keys and normalization

| Key   | Meaning                                         | Example                 |
| ----- | ----------------------------------------------- | ----------------------- |
| `f`   | explicit asat ် (IME alias `\`)                  | `NyaaNf` ဉာဏ်            |
| `x`   | virama ္ , stacks two consonants (IME alias `+`) | `dhamxma` ဓမ္မ           |
| `ngx` | kinzi င်္                                         | `mangxgalaapaa` မင်္ဂလာပါ |
| `M`   | anusvara ံ                                       | `kaM` ကံ                 |

A bare consonant before `f` or `x` is an ending, so it needs no vowel letter (`Nf`, `mx`). The canonical Unicode order is: consonant, medials (ျ/ြ, then ွ, then ှ), ေ, ိ ီ ု ူ ဲ, ံ or ာ/ါ, a final consonant, dot below ့, asat ်, visarga း. The dot below comes before the asat, as in NFC (`ကန့်` is `U+1000 U+1014 U+1037 U+103A`).

## 7. The separator `-`

`encode()` inserts `-` only in these three cases, always inside a word. `decode()` removes it. A space removes all three cases, so `kan aung` needs no separator.

| Case                                                                                                         | Without `-`                                     | With `-`                                               |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------ |
| A vowel-initial syllable after `a` or `aa` (`kaa` is ကာ). After `i`, `u`, `e` or `o` no separator is needed. | `kaa` ကာ, `kae` ကယ်                              | `ka-a` ကအ, `ka-e` ကအေ                                  |
| A vowel-initial syllable after a final consonant                                                             | `kanaung` ကနောင်                                 | `kan-aung` ကန်အောင်                                      |
| A final consonant whose letter joins the next start into another consonant                                   | `kanga` ကင, `matha` မသ, `kanya` ကည, `ketha` ကေသ | `kan-ga` ကန်ဂ, `mat-ha` မတ်ဟ, `kan-ya` ကန်ယ, `ket-ha` ကက်ဟ |

The early-draft cases (a bare consonant before a medial, an open vowel before a final consonant) are gone: `kaha` is ကဟ and `kha` is ခ, `Htaana` is ဌာန and `Htan` is ဌန်.

## 8. Digits, punctuation, literal text, scope

**Digits and punctuation:** `0`–`9` ↔ `၀`–`၉`, `,` ↔ `၊` (U+104A) and `|` ↔ `။` (U+104B).

**Literal text:** anything that is not Myanmar-block text is _literal_. A maximal run of literal text that MLR could misread (it contains an ASCII letter or digit, or one of `- . : , | { }`, the asat and stack keys `f` `x`, or their IME spellings `\` `+`) is wrapped in `{…}`, with `}` doubled inside:

- `Hello` ↔ `{Hello}`
- `Win Metta ဓမ္မ` ↔ `{Win Metta }dhamxma`
- `a}` ↔ `{a}}}`

Other literal runs (spaces, `'`, `;`, `(`, accented letters and so on) pass through unchanged, so `ဓမ္မ စာ` is `dhamxma saa`. A hyphen is the syllable separator, so `ဓမ္မ - စာ` is `dhamxma{ - }saa`.

| Input    | Result                                                          |
| -------- | --------------------------------------------------------------- |
| `{a}}b}` | literal `a}b` (`}}` is an escaped `}`)                          |
| `{{a}`   | literal `{a` (only `}` is special inside)                       |
| `{}`     | empty literal (decoders accept it; encoders never emit it)      |
| `{Hello` | **error** (unclosed `{`, reported with its index)               |
| `ka}`    | **error** (a `}` outside a literal has no meaning)              |
| `{a}}`   | **error** (`}}` is an escaped `}`, so the literal never closes) |

**Decoder errors.** `decode()` throws an error that names the index of the problem for: an unclosed `{` or a stray `}`; a consonant without a vowel letter that is not an ending (`k`, `kh`, `hm`); a stray `f`, `x`, `.` or `:` (`kaf`, `x`, `ka:`, `ka.`); and a vowel-initial syllable that follows `a` or `aa` inside a word without `-` (`kaaung`). Letters that are not keys (`q`, `c`, `j`, `v`) and other ASCII characters pass through unchanged.

**Scope and strictness.** An encoder MUST by default reject, with an error naming the character and its index:

- Myanmar-block characters with no MLR form (`U+1050`–`U+109F`, `ဢ`, `ဨ`, `ဳ`, `ဴ`, `ဵ`, and `၎` on its own) and stray combining marks;
- medial combinations with no MLR key (such as `တှ`), rather than dropping them, and `အ` followed by a medial, a stack or an asat;
- text that would not decode back to itself (non-canonical input such as a non-tall `ာ` after `ဒ`, or an onset whose key is shared with another letter such as `နျ`, which would read as `ည`).

An encoder MAY offer a non-strict mode that passes such characters through. Its output is then not pure ASCII and not guaranteed to round-trip.

An encoder normalizes (NFC) only the Myanmar-block runs of its input. Text outside the Myanmar block is encoded exactly as given, so `decode(encode(x))` returns it unchanged even when it is not in NFC.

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

## 10. Decisions made while implementing

The draft left some points open or contradicted itself. The codec settled them this way, and the test vectors follow:

1. `o`, `ae` and `aw` keep their early-draft spellings (the same exception as `e`).
2. `ka.`, `ki.` and `ku.` are invalid explicit spellings and IME aliases (§3, §9).
3. A leading `u`, `i`, `e`, `o` and `aw` are အ plus the vowel, not independent vowels. The IME still offers the independent vowel as a second candidate (`u` suggests အု and ဦ).
4. `\` and `+` still count as characters a literal run must wrap, as in the early draft, even though they are IME-only.
5. The decoder is non-backtracking, so `kaaung` is an error rather than ka + aung. The error is raised only after a vowel key that ends in `a` (`a`, `aa`); after `i`, `u`, `e` and `o` a vowel-initial syllable needs no separator (`kiaung` is ကိအောင်).
6. The early-draft IME aliases not mentioned here (`NY`, `HT`, `DH`, `hp`, `ay`, `ss`, …) carry over. `aa`, `ii`, `uu` and `ee` were high-tone aliases in the early draft; the first three now mean the plain tone and `ee` is dropped.
7. **အဝ is `awa`.** The draft vector `Awa` contradicted the rule that `A` is an IME alias and `Aw` is ဪ.
8. **ဿ is `S` and takes no vowel.** The draft vector `wipaSanaa` made `S` a consonant that needs a vowel letter, but `S=ဿ` is a whole-word key in the same draft. `wipaSnaa` is ဝိပဿနာ.
9. **A stray `.` or `:` is a decoder error**, not a pass-through. Literal runs holding them are wrapped in `{…}`, so MLR never has one outside a key.
10. **The IME reads one syllable with every reading the fuzzy keys allow, and a longer input as explicit MLR with the stack aliases.** A consonant with no vowel letter has no suggestion (`k` suggests nothing). `dhamma` suggests ဓမ္မ first, then ဓမ်မ (`dham` + `ma`), which is also valid MLR.
11. **The `bh` Pāḷi ranking** applies to the consonant after a stack key: `dxbhaa` suggests ဒ္ဘာ before ဒ္ဗာ.

## 11. Syllable structure check (`validate`)

`validate(unicode)` reads Myanmar Unicode and returns every syllable-structure problem, each with its index, length and a code, or nothing when the text is well formed. It is not a spell check: it has no word list, so a misspelling that is well formed (`မန်မာ`) passes. Text outside `U+1000`–`U+104F` and non-Myanmar text are not checked, except that Myanmar-block characters MLR does not cover (§8) are reported as `unsupported`.

A syllable is read left to right with no backtracking, in canonical storage order (§6):

```text
[kinzi] C [ ္C ]… [ျ|ြ] [ွ] [ှ] [vowel signs] [tone] [final]… [tone]
```

- **Vowel signs** come in the order ေ, ိ/ီ, ု/ူ, ဲ, ံ, ာ/ါ. Only these sequences occur: none, `ေ`, `ော`, `ိ`, `ီ`, `ု`, `ူ`, `ို`, `ဲ`, `ံ`, `ိံ`, `ုံ`, `ာ`. The asat may sit on `ော` itself (`ကော်`).
- **A final** is a consonant, optionally a medial (`ချ်` in loanwords), a dot below and the asat, then an optional visarga (`ကန့်`, `ကန်း`). It is not a final when a stack mark follows: `င်္` before a consonant is a kinzi that starts the next syllable.
- **Loanwords** put more than one final in a row (`အက်ပ်`) or a final after a tone (`ဘေ့စ်`, `ဆော့ဖ်ဝဲ`), and `ကျွန်ုပ်` has ု between two finals. All are accepted.
- **Tall aa:** ါ or ာ by the rule in §3: the letter the sign sits next to decides (the consonant, the top consonant of a stack, the consonant under a kinzi); any medial gives ာ except ဒွ ခွ ဝှ, which take ါ. The Burmese word `အဓိပ္ပာယ်` is accepted as written (§3, lexical exceptions).
- **Alone:** independent vowels, `ဿ`, `၌ ၍ ၏`, `၎င်း`, digits and punctuation.

An issue has one of four codes: `unexpected` (a mark with nothing valid to attach to, repeated, or out of order; neighbouring ones are one issue), `vowel-combination`, `tall-aa` and `unsupported`.
