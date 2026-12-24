import { cpSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "clearmoney-finance-"));
const source = join(work, "src");
const stage = join(work, "package");
mkdirSync(join(source, "formulas"), { recursive: true });
mkdirSync(join(source, "utils"), { recursive: true });
mkdirSync(stage);
for (const name of ["loan", "mortgage", "debt", "growth", "loanPayoff"]) {
  const input = readFileSync(join(root, "lib/formulas", name + ".ts"), "utf8");
  writeFileSync(
    join(source, "formulas", name + ".ts"),
    input.replaceAll("@/lib/utils/yearMonth", "../utils/yearMonth"),
  );
}
cpSync(join(root, "lib/utils/yearMonth.ts"), join(source, "utils/yearMonth.ts"));
writeFileSync(
  join(source, "index.ts"),
  [
    'export * from "./formulas/loan";',
    'export * from "./formulas/mortgage";',
    'export * from "./formulas/debt";',
    'export * from "./formulas/growth";',
    'export * from "./formulas/loanPayoff";',
  ].join("\n"),
);
for (const name of ["package.json", "README.md"]) {
  cpSync(join(root, "packages/finance", name), join(stage, name));
}
cpSync(join(root, "LICENSE"), join(stage, "LICENSE"));
execFileSync(
  process.execPath,
  [
    join(root, "node_modules/typescript/bin/tsc"),
    "--strict",
    "--skipLibCheck",
    "--target",
    "ES2022",
    "--module",
    "commonjs",
    "--declaration",
    "--rootDir",
    source,
    "--outDir",
    join(stage, "dist"),
    join(source, "index.ts"),
  ],
  { cwd: work, stdio: "inherit" },
);
// npm is a command shim on Windows; invoke its JavaScript CLI directly.
const npmCli = process.env.npm_execpath;
const npm = process.platform === "win32" ? process.execPath : "npm";
const npmArgs =
  process.platform === "win32"
    ? [npmCli || join(process.execPath, "..", "node_modules", "npm", "bin", "npm-cli.js")]
    : [];
const packed = JSON.parse(
  execFileSync(npm, [...npmArgs, "pack", "--json", "--ignore-scripts"], {
    cwd: stage,
    encoding: "utf8",
  }),
);
const tarball = resolve(stage, packed[0].filename);
const consumer = join(work, "consumer");
mkdirSync(consumer);
writeFileSync(join(consumer, "package.json"), '{"private":true}');
execFileSync(
  npm,
  [...npmArgs, "install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", tarball],
  { cwd: consumer, stdio: "inherit" },
);
cpSync(join(root, "packages/finance/smoke.cjs"), join(consumer, "smoke.cjs"));
execFileSync(process.execPath, [join(consumer, "smoke.cjs")], { stdio: "inherit" });
cpSync(join(root, "packages/finance/example.mts.txt"), join(consumer, "example.mts"));
execFileSync(
  process.execPath,
  [
    join(root, "node_modules/typescript/bin/tsc"),
    "--strict",
    "--skipLibCheck",
    "--target",
    "ES2022",
    "--module",
    "NodeNext",
    join(consumer, "example.mts"),
  ],
  { cwd: consumer, stdio: "inherit" },
);
execFileSync(process.execPath, [join(consumer, "example.mjs")], { stdio: "inherit" });
for (const name of ["playground.mjs", "scenarios.mjs"]) {
  cpSync(join(root, "packages/finance", name), join(consumer, name));
}
execFileSync(process.execPath, [join(consumer, "scenarios.mjs")], { stdio: "inherit" });
for (const mode of ["loan", "mortgage", "growth"]) {
  execFileSync(process.execPath, [join(consumer, "playground.mjs"), mode, "1200", "0", "12"], {
    stdio: "inherit",
  });
}
if (process.env.FINANCE_TARBALL_PATH) {
  cpSync(tarball, resolve(process.env.FINANCE_TARBALL_PATH));
}
console.log("Verified package tarball:", tarball);
