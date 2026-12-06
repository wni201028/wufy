import { launchBrowser } from "./browser.mjs";
import assert from "node:assert/strict";
const browser = await launchBrowser([
  "--use-fake-device-for-media-stream",
  "--use-fake-ui-for-media-stream",
]);
try {
  const context = await browser.newContext({ permissions: ["microphone"] });
  const page = await context.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await page.addInitScript(() => {
    if (!localStorage.getItem("couv-save"))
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
  await nav("Little games").click();
  await page
    .getByRole("button", { name: "Star Catcher", exact: false })
    .click();
  for (let i = 1; i <= 7; i++)
    await page
      .getByRole("button", { name: `Catch star ${i}`, exact: true })
      .click();
  await page.getByText("A lovely little moment.").waitFor();
  console.log("✓ Star Catcher collects all seven stars");
  await page.getByRole("button", { name: "All little adventures" }).click();
  await page
    .getByRole("button", { name: "Flower Garden", exact: false })
    .click();
  for (let i = 0; i < 6; i++) {
    await page.locator(".flower-plot").nth(i).click();
    await page.locator(".flower-plot").nth(i).click();
    await page.locator(".flower-plot").nth(i).click();
  }
  await page.getByText("A lovely little moment.").waitFor();
  console.log("✓ Flower Garden plants, waters and blooms every patch");
  await page.getByRole("button", { name: "All little adventures" }).click();
  await page.getByRole("button", { name: "Rain Melody", exact: false }).click();
  for (let i = 0; i < 8; i++)
    await page
      .getByRole("button", {
        name: `Play note ${["C", "D", "E", "G", "A"][i % 5]}`,
        exact: true,
      })
      .click();
  await page.getByText("A lovely little moment.").waitFor();
  console.log("✓ Rain Melody accepts notes and completes a little song");
  await page.getByRole("button", { name: "All little adventures" }).click();
  await page
    .getByRole("button", { name: "Cloud Puzzle", exact: false })
    .click();
  let board = await page
    .locator(".puzzle-tile")
    .evaluateAll((tiles) =>
      tiles.map((t) => Number(t.className.match(/tile-(\d)/)[1])),
    );
  const goal = "123456780",
    start = board.join("");
  // Bidirectional breadth-first search finds a legal path to the generated puzzle.
  let front = new Map([[start, []]]),
    back = new Map([[goal, []]]),
    seenF = new Map(front),
    seenB = new Map(back),
    solution = null;
  for (let layer = 0; layer < 32 && !solution; layer++) {
    const forward = front.size <= back.size,
      current = forward ? front : back,
      seen = forward ? seenF : seenB,
      other = forward ? seenB : seenF,
      next = new Map();
    for (const [state, path] of current) {
      const z = state.indexOf("0"),
        neighbors = [
          z - 3,
          z + 3,
          z % 3 ? z - 1 : -1,
          z % 3 < 2 ? z + 1 : -1,
        ].filter((n) => n >= 0 && n < 9);
      for (const n of neighbors) {
        const a = state.split("");
        [a[z], a[n]] = [a[n], a[z]];
        const key = a.join("");
        if (seen.has(key)) continue;
        const np = [...path, n];
        seen.set(key, np);
        next.set(key, np);
        if (other.has(key)) {
          // Reconstruct from the saved backward path: replay from goal to the meeting state,
          // then reverse the blank positions to return from the meeting state to the goal.
          const fp = forward ? np : other.get(key),
            bp = forward ? other.get(key) : np;
          let b = goal.split(""),
            zeros = [];
          for (const target of bp) {
            const old = b.indexOf("0");
            zeros.push(old);
            [b[old], b[target]] = [b[target], b[old]];
          }
          solution = [...fp, ...zeros.reverse()];
          break;
        }
      }
      if (solution) break;
    }
    if (forward) front = next;
    else back = next;
  }
  assert.ok(solution, "Generated puzzle should have a reachable solution");
  for (const idx of solution)
    await page.locator(".puzzle-tile").nth(idx).click();
  await page.getByText("A lovely little moment.").waitFor();
  console.log("✓ Cloud Puzzle is solvable through legal sliding moves");
  await page.getByRole("button", { name: "All little adventures" }).click();
  await page
    .getByRole("button", { name: "Breathing Clouds", exact: false })
    .click();
  await page.clock.install();
  await page
    .getByRole("button", { name: "Let’s breathe together", exact: true })
    .click();
  await page.clock.runFor(31000);
  await page.getByText("A lovely little moment.").waitFor();
  console.log("✓ Breathing Clouds completes three gentle breathing cycles");
  await page.clock.resume();
  await page.getByRole("button", { name: "Close Play", exact: true }).click();
  await nav("Feelings").click();
  await page.locator(".mood-card").filter({ hasText: "Anxious" }).click();
  await page
    .getByRole("button", { name: "Leave a voice note", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Stop recording", exact: false })
    .waitFor();
  await page.waitForTimeout(1200);
  await page
    .getByRole("button", { name: "Stop recording", exact: false })
    .click();
  await page.locator(".voice-preview audio").waitFor();
  await page.getByRole("button", { name: "Share a moment with Couv" }).click();
  await page.getByRole("button", { name: "Close letter", exact: true }).click();
  let save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.ok(save.entries[0].voiceId);
  const size = await page.evaluate(async (id) => {
    return await new Promise((resolve, reject) => {
      const req = indexedDB.open("couv-voice");
      req.onsuccess = () => {
        const db = req.result,
          r = db.transaction("notes").objectStore("notes").get(id);
        r.onsuccess = () => {
          resolve(r.result?.size);
          db.close();
        };
        r.onerror = () => reject(r.error);
      };
      req.onerror = () => reject(req.error);
    });
  }, save.entries[0].voiceId);
  assert.ok(size > 0);
  await page
    .getByRole("button", { name: "Breathe with me?", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Breathing Clouds", exact: true })
    .waitFor();
  console.log(
    "✓ Real microphone flow stores an audio blob locally; anxious Couv offers breathing",
  );
  await page.getByRole("button", { name: "Close Play", exact: true }).click();
  await nav("My space").click();
  await page
    .getByRole("button", { name: "Delete my local data", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Yes, delete everything", exact: true })
    .click();
  await page.getByText("A fresh little beginning. Welcome home.").waitFor();
  save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.equal(save.entries.length, 0);
  assert.equal(save.letters.length, 0);
  assert.equal(save.dewdrops, 120);
  const count = await page.evaluate(
    async () =>
      await new Promise((resolve, reject) => {
        const req = indexedDB.open("couv-voice");
        req.onsuccess = () => {
          const db = req.result,
            r = db.transaction("notes").objectStore("notes").count();
          r.onsuccess = () => {
            resolve(r.result);
            db.close();
          };
          r.onerror = () => reject(r.error);
        };
        req.onerror = () => reject(req.error);
      }),
  );
  assert.equal(count, 0);
  console.log(
    "✓ Delete clears both journal/save data and recorded voice blobs",
  );
} finally {
  await browser.close();
}
