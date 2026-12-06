// Portable headless test browser from npm; no third-party browser download required.
import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import { brotliDecompressSync } from "node:zlib";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
const require = createRequire(import.meta.url);
export async function launchBrowser(extraArgs = []) {
  const libs = join(tmpdir(), "couv-browser-libs");
  mkdirSync(libs, { recursive: true });
  const packageRoot = dirname(dirname(require.resolve("@sparticuz/chromium")));
  const archive = join(libs, "libraries.tar");
  writeFileSync(
    archive,
    brotliDecompressSync(readFileSync(join(packageRoot, "bin/al2023.tar.br"))),
  );
  execFileSync("tar", ["-xf", archive, "-C", libs]);
  return chromium.launch({
    executablePath: await serverChromium.executablePath(),
    args: [...serverChromium.args, ...extraArgs],
    headless: true,
    env: {
      ...process.env,
      LD_LIBRARY_PATH: [join(libs, "lib"), process.env.LD_LIBRARY_PATH]
        .filter(Boolean)
        .join(":"),
    },
  });
}
