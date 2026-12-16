// Checks that every file the package's `exports` point at is in the tarball that `npm publish` would upload.
// Run it after a build (CI: `npm run check-pack`); `npm pack --dry-run` runs `prepack`, which copies the docs and vectors.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
const out = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts=false"], {
  cwd: pkgDir,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"],
});
const files = new Set(JSON.parse(out)[0].files.map((f) => f.path));

const targets = [];
const walk = (v) => {
  if (typeof v === "string") targets.push(v.replace(/^\.\//, ""));
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(pkg.exports);

const missing = [];
for (const t of targets) {
  if (t.includes("*")) {
    const prefix = t.slice(0, t.indexOf("*"));
    if (![...files].some((f) => f.startsWith(prefix))) missing.push(t);
  } else if (!files.has(t)) missing.push(t);
}
if (missing.length) {
  console.error(`Not in the package: ${missing.join(", ")}`);
  process.exit(1);
}
console.log(`All ${targets.length} export targets are in the package (${files.size} files).`);
