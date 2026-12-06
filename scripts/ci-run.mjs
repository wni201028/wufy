// Preserve a short, escaped error annotation when CI log downloads are unavailable.
import { spawn } from "node:child_process";
const [command, ...args] = process.argv.slice(2);
if (!command) throw new Error("Expected a command to run");
let tail = "";
const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
for (const stream of [child.stdout, child.stderr]) {
  stream.on("data", (data) => {
    process.stdout.write(data);
    tail = (tail + data.toString()).slice(-16000);
  });
}
child.on("error", (error) => {
  tail += error.message;
});
child.on("close", (code) => {
  if (code !== 0) {
    const escaped = tail
      .replaceAll("%", "%25")
      .replaceAll("\r", "%0D")
      .replaceAll("\n", "%0A");
    console.error(`::error title=Build command failed::${escaped}`);
  }
  process.exitCode = code ?? 1;
});
