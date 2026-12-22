# Publishing `@winmetta/mlr` to npm (plan)

This is a maintainer plan, not a user guide. Publishing is a public release and needs the maintainers' approval each time. Status (2026-12-15): the package metadata, the guides in the package and the CI checks are in place; the first publish (`1.0.0`) is run by a maintainer from their own terminal, because npm asks for a browser confirmation. The tag-triggered release workflow (`.github/workflows/release.yml`, step 3) stages releases for approval and needs the one-time trusted-publisher setup on npmjs.com before its first run.

## Goal

Publish the TypeScript package in `packages/ts` to npm as `@winmetta/mlr`, then let the Win Metta platform use that published package instead of its vendored copy.

## When

After the first public release: the spec is settled, the Burmese guides have had a native-reader review, and the MLR Burmese Typing mini app has been used for a while. Until then the platform keeps its vendored copy (`winmetta-platform/packages/mlr`, kept in step by `npm run mlr:sync`).

## What is already in place

- `packages/ts/package.json` is not private, builds to `dist/` (JavaScript plus `.d.ts`), points `exports` at `dist`, limits `files` to `dist`, `docs`, `spec`, `README.md` and `LICENSE`, has `publishConfig.access: "public"`, and has `repository` with `directory: "packages/ts"`. `prepack` copies the README, LICENSE, guides and logo and builds.
- The first release was `1.0.0` (2026-12-16), the same as the spec. A package-only release such as `1.0.1` raises only the package version. `2.0.0` (2026-12-21) changed the tall and short aa rule, which breaks existing MLR text, so it raises the spec and the package together. `2.1.0` (2026-12-21) added the `hngaav` key and decided a stack followed by a medial, which changes no existing MLR text, so it is a minor version of both.

## Steps in this repository

1. **Name and owner.** Confirm that the `winmetta` npm organization exists (or create it) and who owns it, owned through an organization group address. The details stay in the private operations repository, not here. Check that `@winmetta/mlr` is free. If the name is taken, choose another before anything else.
2. **Package metadata.** Done: `publishConfig.access: "public"` (a scoped package is private by default). Check `npm pack --dry-run` lists only `dist`, `docs`, `README.md` and `LICENSE`, and that the package works when installed in an empty project.
3. **Release workflow.** Done: `.github/workflows/release.yml` runs on a tag `v<version>` and uses npm **trusted publishing** (GitHub's OIDC token, so no npm token is stored) with provenance. It refuses a tag that does not match the version in `package.json` or is not on `main`, runs the tests and the type check, then `npm stage publish --access public --provenance`. That only **stages** the release: a maintainer approves it with 2FA before it is installable, on npmjs.com under the package's Staged Packages tab or with `npm stage approve <stage-id>` (the workflow's token cannot approve). One-time setup by an npm owner of the `@winmetta` scope, on npmjs.com under the package's Settings, Trusted Publisher: GitHub Actions, organization `winmetta`, repository `mlr`, workflow filename `release.yml`, no environment, and **leave "Allow `npm publish`" and "Allow `npm dist-tag`" unticked**. To release: bump the version in `packages/ts/package.json` (and the spec version if it changed) in a PR, merge it, push the tag from `main` (`git tag v1.0.1 && git push origin v1.0.1`), wait for the workflow, then approve the staged version. Pushing a tag and approving are each a public-release decision for the maintainers.
4. **Versioning.** From the first release, follow `AGENTS.md`: minor and patch versions for changes that do not break existing MLR text, a new major version for breaking changes. The spec version and the package version stay in step.
5. **Guides and logo.** Done: the platform's Help dialog shows the four guides in `docs/` and `docs/my/` and the logo `docs/logo.svg`, so the package ships them under `docs/` (copied by `prepack`) and the platform reads them from the installed package.
6. **Announce** only after the package is installable from npm and the README shows how to install it (`npm install @winmetta/mlr`).

## Steps in the platform repository (after the first release)

1. Add `"@winmetta/mlr": "^2.1.0"` to `apps/web/package.json` and remove the workspace package `packages/mlr`.
2. Delete `scripts/sync-mlr.mjs`, the `mlr:sync` and `mlr:check` scripts, `packages/mlr/VENDORED.json`, `packages/mlr/tests/vendored.test.ts` and the lint and Prettier ignores for `packages/mlr`.
3. Point the `mlrDocs` content collection and the logo import at the guides and logo in the installed package (or wherever step 5 above puts them).
4. Run typecheck, unit tests, the build and the Playwright specs for the typing app. The app imports `decode`, `encode`, `spec` and `MlrError` from `@winmetta/mlr`, so no source change is expected. The platform's type-check is stricter than this repository's, so the published `.d.ts` files must pass it. Check this first.
5. Update `winmetta-platform/docs/typing-practice.md` §2 and the Mini Apps section of `AGENTS.md`. Dependabot then proposes updates to the package monthly.

## Not planned

- Publishing the platform's other packages.
- Moving the code out of this repository.
