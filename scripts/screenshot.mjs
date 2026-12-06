import { launchBrowser } from "./browser.mjs";
import fs from "node:fs";
fs.mkdirSync(".screenshots", { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log("CONSOLE ERROR", m.text());
});
await page.goto("http://localhost:5173");
await page.waitForTimeout(4500);
await page.screenshot({ path: ".screenshots/desktop.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1500);
await page.screenshot({ path: ".screenshots/mobile.png", fullPage: true });
await browser.close();
