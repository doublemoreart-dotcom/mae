import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = run("git", ["rev-parse", "--show-toplevel"], { cwd: projectRoot }).trim();
const deployPrefix = "angel-cards-site";
const commitMessage = process.argv.slice(2).join(" ").trim() || "Update angel cards site";

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: options.cwd || projectRoot,
    encoding: "utf8",
    stdio: options.stdio || "pipe"
  });
}

function hasChanges() {
  return run("git", ["status", "--porcelain"], { cwd: repoRoot }).trim().length > 0;
}

function main() {
  console.log("1. Building and testing local HTML...");
  run("npm", ["test"], { cwd: projectRoot, stdio: "inherit" });

  if (hasChanges()) {
    console.log("2. Committing source changes...");
    run("git", ["add", ".gitignore", deployPrefix], { cwd: repoRoot, stdio: "inherit" });
    run("git", ["commit", "-m", commitMessage], { cwd: repoRoot, stdio: "inherit" });
  } else {
    console.log("2. No source changes to commit.");
  }

  console.log("3. Pushing source branch...");
  run("git", ["push", "origin", "HEAD:source"], { cwd: repoRoot, stdio: "inherit" });

  console.log("4. Creating deploy tree from angel-cards-site/...");
  const deployCommit = run("git", ["subtree", "split", "--prefix", deployPrefix, "HEAD"], { cwd: repoRoot })
    .trim()
    .split(/\s+/)
    .at(-1);

  if (!deployCommit) {
    throw new Error("Could not create deploy subtree commit.");
  }

  console.log("5. Pushing deploy branch to origin/main...");
  run("git", ["push", "origin", `${deployCommit}:main`], { cwd: repoRoot, stdio: "inherit" });

  console.log("Done.");
  console.log("GitHub Pages: https://doublemoreart-dotcom.github.io/mae/");
  console.log("Target URL:   https://dinopeng.com/mae/");
}

main();
