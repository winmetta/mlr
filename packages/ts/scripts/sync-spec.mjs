// Copies the shared spec into the package so it ships with `dist/`.
// `spec/mlr-spec.json` stays the single source of truth; the copy is gitignored.
// With `--docs`, also copies README.md and LICENSE for `npm pack` / `npm publish`.
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = join(pkgDir, "..", "..");

copyFileSync(join(repoDir, "spec", "mlr-spec.json"), join(pkgDir, "src", "mlr-spec.json"));

if (process.argv.includes("--docs")) {
  for (const name of ["README.md", "LICENSE"]) {
    copyFileSync(join(repoDir, name), join(pkgDir, name));
  }
}
