import { rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const defaultDistDir = ".next-local";
const defaultDevDir = path.join(root, defaultDistDir, "dev");
const fallbackDistDir = ".next-local-fallback";
const fallbackDevDir = path.join(root, fallbackDistDir, "dev");

async function removeWithRetry(target) {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      await rm(target, { recursive: true, force: true });
      return true;
    } catch {
      if (attempt === 5) {
        return false;
      }

      await new Promise((resolve) => setTimeout(resolve, attempt * 250));
    }
  }

  return false;
}

async function cleanDevDir() {
  if (await removeWithRetry(defaultDevDir)) {
    return defaultDistDir;
  }

  if (await removeWithRetry(fallbackDevDir)) {
    console.warn(
      `Could not clean ${defaultDevDir}. Using ${fallbackDistDir} for this dev session.`
    );
    return fallbackDistDir;
  }

  const processDistDir = `.next-local-${process.pid}`;
  console.warn(
    `Could not clean ${defaultDevDir} or ${fallbackDevDir}. Using ${processDistDir} for this dev session.`
  );
  return processDistDir;
}

const distDir = await cleanDevDir();
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextBin, "dev", "--webpack"], {
  cwd: root,
  env: {
    ...process.env,
    NEXT_DIST_DIR: distDir,
  },
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
