# Task runner for mlr (https://just.systems; installed by the org bootstrap).
# Run `just` with no arguments to list every recipe. Recipes run from the repo root and wrap
# the npm scripts in packages/ts/package.json.
#
# Deliberately NOT here: `npm publish` and anything else that changes live systems.

set quiet

# Show this help (the default when you type `just`).
[private]
default:
    echo "mlr: common tasks"
    echo
    echo "Usage: just <recipe> [args]      Example: just test"
    echo "       just --show <recipe>      Show what a recipe runs"
    echo
    just --list --unsorted --list-heading '' --list-prefix '  '

# Install locked dependencies (npm ci) and the git hooks (lefthook install).
[group('setup')]
setup:
    npm ci --prefix packages/ts
    lefthook install

# Run the Vitest suite once.
[group('quality')]
test:
    npm test --prefix packages/ts

# Type-check sources and tests (tsc --noEmit).
[group('quality')]
typecheck:
    npm run typecheck --prefix packages/ts

# Compile to packages/ts/dist.
[group('develop')]
build:
    npm run build --prefix packages/ts

# Run the pre-commit hooks on every file: Markdown lint and format, actionlint, typecheck (needs the mise tools and `just setup`).
[group('quality')]
lint:
    lefthook run pre-commit --all-files

# Everything CI runs, in CI's order: lint (includes typecheck), secret scan of the history, test, build.
[group('quality')]
check: lint secrets-history test build

# Scan staged changes for secrets (needs gitleaks).
[group('quality')]
secrets:
    gitleaks git --staged --redact

# Scan the whole git history for secrets (needs gitleaks).
[group('quality')]
secrets-history:
    gitleaks git --redact --no-banner
