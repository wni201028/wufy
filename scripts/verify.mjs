import { launchBrowser } from "./browser.mjs";
import assert from "node:assert/strict";
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  localStorage.setItem(
    "couv-save",
    JSON.stringify({
      version: 1,
      preferences: { fallback: true, mute: true, reducedMotion: true },
    }),
  );
});
await page.goto("http://localhost:5173");
const nav = (p) =>
  page.getByRole("navigation").getByRole("button", { name: p, exact: true });
await page
  .getByRole("button", { name: "A little gift for today", exact: false })
  .click();
assert.equal(
  await page.evaluate(
    () => JSON.parse(localStorage.getItem("couv-save")).dewdrops,
  ),
  140,
);
console.log("✓ Daily gift grants 20 Dewdrops");
await page
  .getByRole("button", { name: "A little gift, collected", exact: false })
  .click();
assert.equal(
  await page.evaluate(
    () => JSON.parse(localStorage.getItem("couv-save")).dewdrops,
  ),
  140,
);
console.log("✓ Daily gift cannot be claimed twice");
await page
  .getByRole("button", { name: "I'm feeling sad", exact: true })
  .click();
await page
  .getByLabel("A little more, if you’d like")
  .fill("A work deadline has made today difficult.");
await page.getByRole("button", { name: "Share a moment with Couv" }).click();
await page.getByRole("button", { name: "Open my letter", exact: true }).click();
await page.getByText("Dear little human,").waitFor();
assert.match(await page.locator(".letter-message").innerText(), /deadline/);
await page.getByRole("button", { name: "Keep close", exact: true }).click();
await page.getByRole("button", { name: "Fold into a keepsake" }).click();
await page.getByRole("button", { name: "Take it to my collection" }).click();
let s = await page.evaluate(() =>
  JSON.parse(localStorage.getItem("couv-save")),
);
assert.equal(s.entries.length, 1);
assert.equal(s.letters.length, 1);
assert.equal(s.letters[0].favorite, true);
assert.equal(s.letters[0].folded, true);
assert.equal(s.mood, "Sad");
console.log(
  "✓ Sad check-in saves story, generates context-specific letter, favorites and folds",
);
await nav("Letters").click();
await page.getByRole("button", { name: "Kept close" }).click();
assert.equal(await page.locator(".letter-tile").count(), 1);
await page.getByRole("button", { name: "Close Letters", exact: true }).click();
await nav("Feelings").click();
await page.getByRole("button", { name: "Mood calendar", exact: true }).click();
await page.locator(".journal-entry").waitFor();
assert.match(await page.locator(".journal-entry").innerText(), /deadline/);
console.log("✓ Favorite collection and mood history retain the entry");
await page.getByRole("button", { name: "Close Feelings", exact: true }).click();
await nav("Garden").click();
await page
  .getByRole("button", { name: "Plant a little seed", exact: false })
  .click();
await page.getByRole("button", { name: "Water my flowers" }).click();
s = await page.evaluate(() => JSON.parse(localStorage.getItem("couv-save")));
assert.equal(s.flowers.length, 1);
assert.equal(s.flowers[0].grown, true);
assert.equal(s.dewdrops, 130);
await page
  .getByRole("button", { name: "Little treasures", exact: true })
  .click();
await page
  .locator(".shop-card")
  .filter({ hasText: "Little sprout" })
  .getByRole("button", { name: "35", exact: true })
  .click();
s = await page.evaluate(() => JSON.parse(localStorage.getItem("couv-save")));
assert.equal(s.accessory, "Little sprout");
assert.equal(s.dewdrops, 95);
console.log(
  "✓ Planting, watering and cosmetic purchase update persistent state",
);
await page.getByRole("button", { name: "Close Garden", exact: true }).click();
await nav("Little games").click();
await page.getByRole("button", { name: "Bubble Pop", exact: false }).click();
for (let i = 1; i <= 10; i++)
  await page
    .getByRole("button", { name: `Pop bubble ${i}`, exact: true })
    .click();
await page.getByText("A lovely little moment.").waitFor();
s = await page.evaluate(() => JSON.parse(localStorage.getItem("couv-save")));
assert.equal(s.dewdrops, 110);
console.log("✓ Bubble Pop completes and awards 15 Dewdrops");
await page.getByRole("button", { name: "All little adventures" }).click();
await page.getByRole("button", { name: "Memory Garden", exact: false }).click();
const cards = page.locator(".memory-card");
const known = {};
for (let i = 0; i < 12; i += 2) {
  await cards.nth(i).click();
  known[i] = await cards.nth(i).innerText();
  await cards.nth(i + 1).click();
  known[i + 1] = await cards.nth(i + 1).innerText();
  await page.waitForTimeout(1150);
}
const pairs = {};
for (const [idx, symbol] of Object.entries(known)) {
  if (pairs[symbol] !== undefined) {
    const a = Number(pairs[symbol]),
      b = Number(idx);
    if (!(await cards.nth(a).isDisabled())) {
      await cards.nth(a).click();
      await cards.nth(b).click();
      await page.waitForTimeout(100);
    }
  } else pairs[symbol] = idx;
}
assert.equal(await page.locator(".memory-card.matched").count(), 12);
console.log("✓ Memory Garden pair matching completes");
await page.getByRole("button", { name: "All little adventures" }).click();
await page.getByRole("button", { name: "Little Maze", exact: false }).click();
for (const move of [
  "right",
  "right",
  "right",
  "right",
  "down",
  "down",
  "down",
  "down",
])
  await page.getByRole("button", { name: `Move ${move}`, exact: true }).click();
await page.getByText("A lovely little moment.").waitFor();
console.log("✓ Little Maze is navigable and has a reachable goal");
await page.getByRole("button", { name: "Close Play", exact: true }).click();
await nav("My space").click();
await page.getByLabel("A name for your little cloud").fill("Nimbus");
await page.getByRole("button", { name: "Save name", exact: true }).click();
s = await page.evaluate(() => JSON.parse(localStorage.getItem("couv-save")));
assert.equal(s.name, "Nimbus");
await page.getByRole("switch", { name: "Reduced motion", exact: true }).click();
await page.getByRole("button", { name: "Close Profile", exact: true }).click();
// Remove seeding script before reload so persistence is actually exercised.
await page.evaluate(() => sessionStorage.setItem("tested", "1"));
const persisted = await page.evaluate(() => localStorage.getItem("couv-save"));
const fresh = await browser.newPage({ viewport: { width: 390, height: 844 } });
await fresh.goto("http://localhost:5173");
await fresh.evaluate(
  (value) => localStorage.setItem("couv-save", value),
  persisted,
);
await fresh.reload();
assert.match(await fresh.locator(".cloud-name").innerText(), /Nimbus/);
assert.equal(
  await fresh.evaluate(() => document.documentElement.scrollWidth > innerWidth),
  false,
);
await fresh
  .getByRole("navigation")
  .getByRole("button", { name: "Feelings", exact: true })
  .click();
await fresh.getByRole("heading", { name: "How’s your heart today?" }).waitFor();
await fresh.screenshot({
  path: ".screenshots/mobile-feelings.png",
  fullPage: true,
});
console.log(
  "✓ Rename and progress survive reload; mobile has no horizontal overflow",
);
assert.deepEqual(errors, []);
console.log("✓ No browser runtime errors");
await browser.close();
