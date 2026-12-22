# AGENTS.md: Win Metta MLR (`winmetta/mlr`)

This repository defines **MLR (Myanmar Lossless Romanization)** — the human-readable standard, machine-readable JSON spec, language-agnostic conformance test vectors, and the `@winmetta/mlr` TypeScript codec, fuzzy IME and syllable-structure check.

Read [../.github/AGENTS.md](../.github/AGENTS.md) for organization-wide rules and [spec/SPEC.md](spec/SPEC.md) for the MLR standard.

## 1. Repository Layout

- `docs/text-basics.md`, `docs/how-it-works.md`, `docs/compare.md` and `docs/glossary.md`: Plain-language explainers, a comparison with other systems and a glossary for non-technical readers. The Win Metta platform's MLR Burmese Typing mini app shows all four in its Help dialog (vendored with `npm run mlr:sync`), so keep them self-contained: relative links only, a `English | မြန်မာ` line under the title, and no mention of the app. Add a term to the glossary when the spec or code introduces one, and keep the beginner page free of jargon. `docs/my/` holds the Burmese translations: update them with the English pages.
- `docs/logo.svg`: The MLR logo, shown at the top of the README. Keep it a self-contained SVG (no external files or fonts).
- `spec/SPEC.md`: Human-readable MLR specification (`v2.1.0`). MLR 1.0.0 was released on npm on 2026-12-16; v2.0.0 (the tall and short aa rule) and v2.1.0 (the `hngaav` key and the stack-plus-medial decision) follow it. Bump the minor and patch version for changes that do not break existing MLR text (v2.1.0, v2.0.1) and the major version for breaking changes (v3.0.0). A package-only release (tooling, docs, build; no spec change) raises only the package patch version, and the spec stays at its version.
- `docs/publishing-plan.md`: How `@winmetta/mlr` is published to npm and how the platform uses the published package instead of its vendored copy. Update it when the process changes.
- `spec/mlr-spec.json`: Single source of truth for consonants, medials, rhymes, round-trip separator rules, and tall-`ါ` / canonical Unicode normalization.
- `spec/test-vectors.json`: Language-agnostic test cases shared across implementations.
- `packages/ts/`: Reference TypeScript package (`@winmetta/mlr`): `encode`, `decode`, the fuzzy IME `suggest` and the syllable-structure check `validate` (`src/validate.ts`, rules in `spec/SPEC.md` §11, vectors in `spec/test-vectors.json` under `validate`).

## 2. Commands

`just` lists the recipes (`just check` runs everything CI runs). Run inside `packages/ts/`:

```bash
npm install
npm test        # Vitest conformance suite (reads spec/test-vectors.json)
npm run typecheck
npm run build
```

## 3. Conventions & Guardrails

- **Spec-driven:** Keep `spec/mlr-spec.json`, `spec/test-vectors.json`, and `packages/ts/` in sync. Never hardcode lookup tables that diverge from `spec/mlr-spec.json`.
- **Strict Myanmar Unicode (`U+1000`–`U+109F`):** All Myanmar strings in `spec/` and `packages/ts/` must be valid NFC Myanmar Unicode in canonical storage order (follow the `burmese-pali-orthography` skill). Never emit Zawgyi codepoints.
- **Bijectivity invariant:** Every change to `codec.ts` or `mlr-spec.json` must preserve `decode(encode(unicode)) === unicode` for canonical Myanmar/Pāḷi text.
- **Tooling & commits:** Use `mise` (`mise.toml` pins Node `26` and the check tools), Conventional Commits, and run `local-change-review` before committing. Install the hooks once per clone with `just setup` (`lefthook install`): Markdown lint and format, actionlint, type check, gitleaks. CI job `checks` runs the same hooks on every file plus a gitleaks scan of the history, the tests and the build.
- **Published package contents:** `prepack` copies the README, LICENSE, the four guides in `docs/`, `docs/my/`, `docs/logo.svg` and `spec/test-vectors.json` into `packages/ts/` (gitignored) so they ship in the tarball. `exports` expose `./docs/*` and `./test-vectors.json`; `npm run check-pack` (also in CI) fails if an export target is missing from the tarball. Publishing is a release: it needs the maintainers' approval each time. `.github/workflows/release.yml` stages a release on a `v<version>` tag with npm trusted publishing (`npm stage publish`), and a maintainer approves it with 2FA; see `docs/publishing-plan.md` for the one-time npm setup and the release steps.
- **Dependency updates:** Dependabot (`.github/dependabot.yml`) opens monthly grouped PRs for the npm packages in `packages/ts/` and for GitHub Actions. It ignores `@types/node` majors, which follow the Node.js major. Node.js itself is pinned in `mise.toml` and `.github/workflows/ci.yml`, which Dependabot can't read: the monthly `version-check` workflow (`scripts/check-versions.mjs`, config in `.github/version-check.json`) keeps an "Outdated versions" issue open while a pin is behind the newest LTS. Keep `scripts/check-versions.mjs` identical to the `dependency-updates` skill's copy.
