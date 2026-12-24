import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|js|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

// 1. Bundle & build invariants
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const buildSrc = fs.readFileSync(path.join(root, "build.mjs"), "utf8");
if (!/minify:\s*false\b/.test(buildSrc)) {
  fail("build.mjs must keep minify: false for Greasy Fork readability");
}

function compareSemver(a, b) {
  const pa = String(a || "").split("-")[0].split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = String(b || "").split("-")[0].split(".").map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

// Enforce package.json version bump whenever runtime sources (src/ or build.mjs) change since the last version-bump commit
try {
  const verCommits = execFileSync(
    "git",
    ["log", "--full-history", "-n", "20", "--format=%H", '-G"version"', "--", "package.json"],
    { cwd: root, stdio: "pipe" }
  ).toString("utf8").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (verCommits.length > 0) {
    let maxVerCommit = verCommits[0];
    let maxBaseVer = "0.0.0";
    for (const c of verCommits) {
      try {
        const raw = execFileSync("git", ["show", `${c}:package.json`], { cwd: root, stdio: "pipe" }).toString("utf8");
        const ver = JSON.parse(raw).version;
        if (compareSemver(ver, maxBaseVer) > 0) {
          maxBaseVer = ver;
          maxVerCommit = c;
        }
      } catch {
        // Ignore commits where package.json cannot be parsed.
      }
    }
    if (compareSemver(pkg.version, maxBaseVer) < 0) {
      fail(`package.json version (${pkg.version}) is lower than ancestor version commit ${maxVerCommit.slice(0, 7)} (v${maxBaseVer})`);
    }
    const excludeVerCommits = verCommits.map((c) => `^${c}`);
    const committedSrc = execFileSync(
      "git",
      ["log", "--no-merges", "--name-only", "--pretty=format:", "HEAD", ...excludeVerCommits, "--", "src/", "build.mjs"],
      { cwd: root, stdio: "pipe" }
    ).toString("utf8").trim();
    const mergeConflictSrc = execFileSync(
      "git",
      ["log", "--merges", "--cc", "--name-only", "--pretty=format:", "HEAD", ...excludeVerCommits, "--", "src/", "build.mjs"],
      { cwd: root, stdio: "pipe" }
    ).toString("utf8").trim();
    const workingTreeSrc = execFileSync(
      "git",
      ["diff", "--name-only", "HEAD", "--", "src/", "build.mjs"],
      { cwd: root, stdio: "pipe" }
    ).toString("utf8").trim();
    const untrackedSrc = execFileSync(
      "git",
      ["ls-files", "--others", "--exclude-standard", "--", "src/"],
      { cwd: root, stdio: "pipe" }
    ).toString("utf8").trim();
    if ((committedSrc || mergeConflictSrc || workingTreeSrc || untrackedSrc) && compareSemver(pkg.version, maxBaseVer) <= 0) {
      fail(`Runtime sources changed since version commit ${maxVerCommit.slice(0, 7)} (v${maxBaseVer}), but package.json version (${pkg.version}) was not bumped`);
    }
  }
} catch {
  // Not a git repo or git history unavailable; skip version-commit comparison.
}

const bundlePath = path.join(root, "dist/mwi-hugunn.user.js");
if (!fs.existsSync(bundlePath)) {
  fail("dist/mwi-hugunn.user.js is missing; run npm run build first");
} else {
  const bundle = fs.readFileSync(bundlePath, "utf8");
  const verMatch = bundle.match(/^\/\/\s*@version\s+(\S+)/m);
  if (!verMatch || verMatch[1] !== pkg.version) {
    fail(`Bundle @version (${verMatch?.[1] ?? "missing"}) !== package.json version (${pkg.version})`);
  }

  const requires = (bundle.match(/^\/\/\s*@require\b/gm) || []).length;
  if (requires !== 0) fail(`Expected @require = 0, got ${requires}`);

  const observers = (bundle.match(/\bnew\s+MutationObserver\b/g) || []).length;
  if (observers !== 1) fail(`Expected new MutationObserver = 1, got ${observers}`);

  const wsSends = (bundle.match(/\bws\.send\s*\(/g) || []).length;
  if (wsSends !== 0) fail(`Expected ws.send = 0 (strict read-only), got ${wsSends}`);

  const workers = (bundle.match(/\bnew\s+Worker\b/g) || []).length;
  if (workers > 1) fail(`Expected new Worker <= 1, got ${workers}`);

  try {
    execFileSync(process.execPath, ["--check", bundlePath], { stdio: "pipe" });
  } catch (err) {
    fail(`node --check dist/mwi-hugunn.user.js failed: ${err.stderr?.toString() || err.message}`);
  }
}

// 2. One-way dependency boundaries & MWI host runtime invariants
const srcDir = path.join(root, "src");
const srcFiles = walk(srcDir);
const importRe = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;

// Comma-merged priority selector traps (ancestor before preferred inner target in document order)
const commaPriorityTraps = [
  /querySelector\([^)]*Header_totalLevel[^)]*,[^)]*Header_/,
  /querySelector\([^)]*Header_[^)]*,[^)]*Header_totalLevel/,
  /querySelector\([^)]*LabyrinthPanel_gridContainer[^)]*,[^)]*LabyrinthPanel_/,
  /querySelector\([^)]*LabyrinthPanel_[^)]*,[^)]*LabyrinthPanel_gridContainer/,
  /querySelector\([^)]*BattlePanel_[^)]*,[^)]*CombatPanel_/,
  /querySelector\([^)]*CombatPanel_[^)]*,[^)]*BattlePanel_/,
];

for (const file of srcFiles) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  const code = fs.readFileSync(file, "utf8");

  // Dependency graph checks
  let m;
  importRe.lastIndex = 0;
  while ((m = importRe.exec(code))) {
    const spec = m[1];
    if (!spec.startsWith(".")) continue;
    const resolved = path.relative(root, path.resolve(path.dirname(file), spec)).replace(/\\/g, "/");

    if (rel.startsWith("src/core/") && resolved.startsWith("src/features/")) {
      fail(`Reverse import forbidden: ${rel} imports ${resolved}`);
    }

    const featMatch = rel.match(/^src\/features\/([^/]+)\//);
    const targetFeatMatch = resolved.match(/^src\/features\/([^/]+)\//);
    if (featMatch && targetFeatMatch && featMatch[1] !== targetFeatMatch[1]) {
      fail(`Cross-domain import forbidden: ${rel} imports ${resolved}`);
    }
  }

  // React Fiber anti-script invariant: never use Object.keys / Object.getOwnPropertyNames for __react*
  if (/(?:Object\.keys|Object\.getOwnPropertyNames)\s*\([^)]*\)\s*(?:\.find|\.filter|\.some|\.forEach|\.includes)?[\s\S]{0,120}__react/.test(code)) {
    fail(`MWI strips __react* from Object.keys/getOwnPropertyNames; use Reflect.ownKeys / findReactFiber in ${rel}`);
  }

  // Priority-ordered querySelector trap check
  for (const re of commaPriorityTraps) {
    if (re.test(code)) {
      fail(`Comma-merged priority selector detected in ${rel}; use ordered querySelector(A) || querySelector(B)`);
    }
  }
}

if (errors.length > 0) {
  console.error("Architecture check FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Architecture check PASSED (${srcFiles.length} src files, bundle v${pkg.version}).`);
