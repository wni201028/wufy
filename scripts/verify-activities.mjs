import { launchBrowser } from "./browser.mjs";
import { solvePuzzle } from "../src/game/activities.ts";
import assert from "node:assert/strict";
const browser = await launchBrowser([
  "--use-fake-device-for-media-stream",
  "--use-fake-ui-for-media-stream",
]);
try {
  const context = await browser.newContext({
    permissions: ["microphone"],
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1000 },
  });
  await context.addInitScript(() => {
    if (!localStorage.getItem("couv-save"))
      localStorage.setItem(
        "couv-save",
        JSON.stringify({
          version: 1,
          feelings: [],
          preferences: { fallback: true, mute: true, reducedMotion: true },
        }),
      );
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:5173");
  const nav = (n) =>
    page.getByRole("navigation").getByRole("button", { name: n, exact: true });
  await nav("Bermain").click();
  const choose = async (name) => {
    await page
      .locator(".game-card")
      .filter({ has: page.getByText(name, { exact: true }) })
      .click();
  };
  const back = async () =>
    await page
      .getByRole("button", { name: "Semua permainan", exact: true })
      .click();
  const done = async () =>
    await page
      .getByText("Satu momen untuk dirimu.", { exact: false })
      .waitFor();
  await choose("Penjaga Bintang");
  for (let i = 0; i < 8; i++)
    await page
      .getByRole("button", { name: "Tangkap bintang 1", exact: true })
      .click();
  await done();
  console.log("✓ Bintang bisa dikumpulkan dan membentuk rasi, tanpa timer");
  await back();
  await choose("Riak Cahaya");
  let clicks = 0;
  while (await page.locator(".light-bubble").count()) {
    await page.locator(".light-bubble").first().click();
    clicks++;
  }
  await done();
  assert.ok(clicks < 16);
  console.log("✓ Riak cahaya benar-benar memicu reaksi berantai");
  await back();
  await choose("Rasi Kenangan");
  await page.getByRole("button", { name: "4 pasang", exact: true }).click();
  const cards = page.locator(".memory-card"),
    known = {};
  for (let i = 0; i < 8; i += 2) {
    await cards.nth(i).click();
    known[i] = await cards.nth(i).getAttribute("aria-label");
    await cards.nth(i + 1).click();
    known[i + 1] = await cards.nth(i + 1).getAttribute("aria-label");
    await page.waitForTimeout(980);
  }
  const pairs = {};
  for (const [idx, symbol] of Object.entries(known)) {
    if (pairs[symbol] !== undefined) {
      const a = Number(pairs[symbol]),
        b = Number(idx);
      if (!(await cards.nth(a).isDisabled())) {
        await cards.nth(a).click();
        await cards.nth(b).click();
        await page.waitForTimeout(80);
      }
    } else pairs[symbol] = idx;
  }
  await done();
  assert.equal(await page.locator(".memory-card.matched").count(), 8);
  console.log("✓ Memori mendukung ukuran pilihan dan pasangan lengkap");
  await back();
  await choose("Jejak Kunang-kunang");
  await page.getByRole("button", { name: "Jalur pendek", exact: true }).click();
  const maze = await page.locator(".maze-cell").evaluateAll((els) => {
    const n = Math.sqrt(els.length);
    return Array.from({ length: n }, (_, y) =>
      els.slice(y * n, y * n + n).map((e) => (e.disabled ? 1 : 0)),
    );
  });
  const queue = [{ x: 1, y: 1, path: [] }],
    visited = new Set(["1,1"]);
  let route = [];
  for (let i = 0; i < queue.length; i++) {
    const { x, y, path } = queue[i];
    if (x === maze.length - 2 && y === maze.length - 2) {
      route = path;
      break;
    }
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const xx = x + dx,
        yy = y + dy,
        k = `${xx},${yy}`;
      if (maze[yy]?.[xx] === 0 && !visited.has(k)) {
        visited.add(k);
        queue.push({ x: xx, y: yy, path: [...path, [xx, yy]] });
      }
    }
  }
  assert.ok(route.length);
  for (const [x, y] of route)
    await page
      .getByRole("button", { name: `Jalur ${x},${y}`, exact: true })
      .click();
  await done();
  console.log("✓ Labirin prosedural dapat diselesaikan melalui jalur legal");
  await back();
  await choose("Potongan Langit");
  const board = await page
    .locator(".puzzle-tile")
    .evaluateAll((els) =>
      els.map((e) => Number(e.className.match(/tile-(\d)/)[1])),
    );
  const solution = solvePuzzle(board);
  assert.ok(solution.length);
  await page
    .getByRole("button", { name: "Petunjuk satu langkah", exact: true })
    .click();
  assert.equal(await page.locator(".puzzle-tile.hinted").count(), 1);
  for (const index of solution)
    await page.locator(".puzzle-tile").nth(index).click();
  await done();
  console.log("✓ Puzzle gambar, petunjuk, dan solusi bekerja");
  await back();
  await choose("Kebun Malam");
  for (let i = 0; i < 6; i++)
    await page
      .getByRole("button", { name: `Tanam ${i + 1}`, exact: true })
      .click();
  await page.getByRole("button", { name: "Air", exact: true }).click();
  for (let i = 0; i < 6; i++) {
    await page
      .getByRole("button", { name: `Rawat tanaman ${i + 1}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: `Rawat tanaman ${i + 1}`, exact: true })
      .click();
  }
  await done();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("couv-save")).flowers.length,
    ),
    6,
  );
  console.log("✓ Bunga dari permainan tumbuh permanen di hutan");
  await back();
  await choose("Nada Hujan");
  for (let i = 0; i < 12; i++)
    await page
      .getByRole("button", {
        name: `Nada ${["Do", "Re", "Mi", "Sol", "La"][i % 5]}`,
        exact: true,
      })
      .click();
  await done();
  await page
    .getByRole("button", { name: "Putar melodiku", exact: true })
    .click();
  await page.getByRole("button", { name: "Berhenti", exact: true }).click();
  assert.equal(await page.locator(".melody-strip>i").count(), 12);
  console.log("✓ Melodi bisa dibuat, diputar ulang, dan dihentikan");
  await nav("Perasaan").click();
  await page.getByRole("button", { name: "Cemas", exact: true }).click();
  await page
    .getByRole("button", { name: "Kalau ingin cerita", exact: true })
    .click();
  await page.getByRole("button", { name: "Rekam suara", exact: true }).click();
  await page
    .getByRole("button", { name: "Selesai rekam", exact: false })
    .waitFor();
  await page.waitForTimeout(1100);
  await page
    .getByRole("button", { name: "Selesai rekam", exact: false })
    .click();
  await page.locator(".voice-preview audio").waitFor();
  await page
    .getByRole("button", { name: "Simpan ceritaku", exact: true })
    .click();
  await page.locator(".companion-response").waitFor();
  let save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.ok(save.entries[0].voiceId);
  console.log("✓ Voice note opsional direkam dan tersimpan lokal");
  await nav("Bersama").click();
  await page
    .getByRole("button", { name: "Napas bersama, kalau ingin", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Napas Bersama", exact: true })
    .waitFor();
  await page.clock.install();
  await page
    .getByRole("button", { name: "Mulai bersama", exact: true })
    .click();
  await page.clock.runFor(31000);
  await done();
  await page.clock.resume();
  console.log("✓ Couv menawarkan napas tanpa paksaan; tiga siklus selesai");
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await page.locator(".privacy-details summary").click();
  await page
    .getByRole("button", { name: "Hapus data lokal", exact: true })
    .click();
  await page.getByLabel("Ketik hapus", { exact: false }).fill("hapus");
  await page
    .getByRole("button", { name: "Hapus permanen", exact: true })
    .click();
  await page.locator(".home-heading").waitFor();
  save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.equal(save.entries.length, 0);
  assert.equal(save.letters.length, 0);
  assert.equal(save.flowers.length, 0);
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
  assert.equal(await page.getByRole("dialog").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "✓ Penghapusan inline membersihkan cerita, progres, dan audio; tidak ada pop-up/error runtime",
  );
} finally {
  await browser.close();
}
