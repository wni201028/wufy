import sharp from "sharp";
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const res = "android/app/src/main/res";
const cloud = `<g><path d="M29 67a15 15 0 0 1-3-30 20 20 0 0 1 37-9 17 17 0 0 1 22 17 12 12 0 0 1-3 24H29Z" fill="#dce9df"/><ellipse cx="38" cy="54" rx="4" ry="2" fill="#9ebfb5"/><ellipse cx="71" cy="54" rx="4" ry="2" fill="#9ebfb5"/><circle cx="45" cy="49" r="2" fill="#25414b"/><circle cx="64" cy="49" r="2" fill="#25414b"/><path d="M51 56q4 5 8 0" fill="none" stroke="#25414b" stroke-width="1.8" stroke-linecap="round"/></g>`;
const legacy = `<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108"><rect width="108" height="108" rx="25" fill="#10343e"/>${cloud}</svg>`;
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108"><g transform="translate(19 18) scale(.65)">${cloud}</g></svg>`;
for (const [density, size] of Object.entries({
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
})) {
  const folder = join(res, `mipmap-${density}`);
  for (const name of ["ic_launcher.png", "ic_launcher_round.png"])
    await sharp(Buffer.from(legacy))
      .resize(size, size)
      .png()
      .toFile(join(folder, name));
  await sharp(Buffer.from(foreground))
    .resize(Math.round(size * 2.25), Math.round(size * 2.25))
    .png()
    .toFile(join(folder, "ic_launcher_foreground.png"));
}
for (const folder of readdirSync(res).filter((f) => f.startsWith("drawable"))) {
  const file = join(res, folder, "splash.png");
  let metadata;
  try {
    metadata = await sharp(file).metadata();
  } catch {
    continue;
  }
  const { width, height } = metadata;
  const icon = Math.round(Math.min(width, height) * 0.3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#071b24"/><svg x="${(width - icon) / 2}" y="${(height - icon) / 2}" width="${icon}" height="${icon}" viewBox="0 0 108 108"><circle cx="54" cy="54" r="50" fill="#10343e"/>${cloud}</svg></svg>`;
  await sharp(Buffer.from(svg))
    .png()
    .toBuffer()
    .then((buffer) => writeFileSync(file, buffer));
}
console.log("Generated original COUV launcher icons and splash screens.");
