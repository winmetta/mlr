// Copies the shared spec into the package so it ships with `dist/`.
// `spec/mlr-spec.json` stays the single source of truth; the copy is gitignored.
// With `--docs`, also copies README.md, LICENSE, the guides in docs/ (English, Burmese and the logo) and spec/test-vectors.json for `npm pack` / `npm publish`.
import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = join(pkgDir, "..", "..");

copyFileSync(join(repoDir, "spec", "mlr-spec.json"), join(pkgDir, "src", "mlr-spec.json"));

if (process.argv.includes("--docs")) {
  for (const name of ["README.md", "LICENSE"]) {
    copyFileSync(join(repoDir, name), join(pkgDir, name));
  }
  // The guides and the logo ship in the package, so the Win Metta platform reads them from node_modules.
  const docs = join(pkgDir, "docs");
  rmSync(docs, { recursive: true, force: true });
  mkdirSync(docs, { recursive: true });
  cpSync(join(repoDir, "docs", "my"), join(docs, "my"), { recursive: true });
  for (const name of ["text-basics", "how-it-works", "compare", "glossary"]) {
    copyFileSync(join(repoDir, "docs", `${name}.md`), join(docs, `${name}.md`));
  }
  copyFileSync(join(repoDir, "docs", "logo.svg"), join(docs, "logo.svg"));
  // The language-agnostic conformance vectors ship too, so other projects can test against them.
  mkdirSync(join(pkgDir, "spec"), { recursive: true });
  copyFileSync(join(repoDir, "spec", "test-vectors.json"), join(pkgDir, "spec", "test-vectors.json"));
}
