import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const windows = process.platform === "win32";
const result = spawnSync(
  windows ? "gradlew.bat" : "./gradlew",
  ["--no-daemon", "assembleDebug", "lintDebug"],
  { cwd: "android", stdio: "inherit", shell: windows },
);
if (result.error) {
  console.error(
    "Android build could not start. Install JDK 21 and Android SDK 36, then try again.",
  );
  console.error(result.error.message);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);
mkdirSync("artifacts", { recursive: true });
const apk = "artifacts/COUV-debug.apk";
copyFileSync("android/app/build/outputs/apk/debug/app-debug.apk", apk);
const checksum = createHash("sha256").update(readFileSync(apk)).digest("hex");
writeFileSync(`${apk}.sha256`, `${checksum}  COUV-debug.apk\n`);
console.log(`\nInstallable APK: ${apk}\nSHA-256: ${checksum}`);
