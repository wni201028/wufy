import { launchBrowser } from "./browser.mjs";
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
          preferences: { fallback: true, mute: true, reducedMotion: true },
        }),
      );
    window.__audioGains = [];
    const original = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const node = original.call(this);
      window.__audioGains.push(node);
      return node;
    };
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:5173");
  const nav = (n) =>
    page.getByRole("navigation").getByRole("button", { name: n, exact: true });
  const gainValues = () =>
    page.evaluate(() =>
      window.__audioGains.slice(1, 5).map((g) => g.gain.value),
    );
  const focus = () => page.locator(".app").getAttribute("data-audio-focus");
  const choose = async (n) =>
    await page
      .locator(".game-card")
      .filter({ has: page.getByText(n, { exact: true }) })
      .click();
  const back = async () =>
    await page
      .getByRole("button", { name: "Pilihan main", exact: true })
      .click();
  const done = async () =>
    await page
      .getByText("Satu momen untuk dirimu.", { exact: false })
      .waitFor();
  // Direct touch/mouse/keyboard companion controls work even without WebGL.
  const pet = page.locator(".pet-handle");
  await pet.click();
  assert.match(
    await page.locator(".companion-caption").innerText(),
    /Makasih|nyaman|pelan|diam/,
  );
  const box = await pet.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 140,
    box.y + box.height / 2 - 50,
    { steps: 6 },
  );
  await page.mouse.up();
  assert.ok(
    Number(await page.locator(".pet-positioner").getAttribute("data-x")) > 2,
  );
  await page.getByRole("button", { name: "Ke tengah", exact: true }).click();
  assert.equal(
    await page.locator(".pet-positioner").getAttribute("data-x"),
    "0.00",
  );
  await pet.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(
    await page.locator(".pet-positioner").getAttribute("data-x"),
    "3.00",
  );
  await page.keyboard.press("Home");
  assert.equal(
    await page.locator(".pet-positioner").getAttribute("data-x"),
    "0.00",
  );
  await page.getByRole("button", { name: "Camilan", exact: true }).click();
  assert.equal(await page.locator(".pet-treat").count(), 1);
  await page.getByRole("button", { name: "Istirahat", exact: true }).click();
  assert.equal(await page.locator(".pet-rest").count(), 1);
  await page
    .getByRole("button", { name: "Dengar afirmasi", exact: true })
    .click();
  const affirmation = await page.locator(".companion-caption>p").innerText();
  await page
    .getByRole("button", { name: "Dengar afirmasi", exact: true })
    .click();
  assert.notEqual(
    await page.locator(".companion-caption>p").innerText(),
    affirmation,
  );
  console.log(
    "✓ Couv besar: usap, geser, panah, kembali ke tengah, camilan, istirahat, afirmasi berbeda",
  );
  // Start via a user gesture and inspect actual Web Audio buses, not just labels.
  await page
    .getByRole("button", { name: "Nyalakan suara", exact: true })
    .click();
  await page.waitForTimeout(1100);
  let gains = await gainValues();
  assert.equal(gains.length, 4);
  assert.ok(gains[0] > 0 && gains[1] > 0);
  assert.equal(gains[3], 0);
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await page.getByLabel("Suasana suara", { exact: true }).selectOption("rain");
  assert.equal(
    await page.locator(".app").getAttribute("data-soundscape"),
    "rain",
  );
  await page.getByLabel("Suasana suara", { exact: true }).selectOption("auto");
  await nav("Cerita").click();
  await page.locator(".feelings-picker summary").click();
  await page.getByRole("button", { name: "Sedih", exact: true }).click();
  assert.equal(
    await page.locator(".app").getAttribute("data-soundscape"),
    "rain",
  );
  await page.getByRole("button", { name: "Marah", exact: true }).click();
  assert.equal(
    await page.locator(".app").getAttribute("data-soundscape"),
    "breeze",
  );
  console.log(
    "✓ Suasana cuaca manual/otomatis mengikuti perasaan, kontrol volume tetap lokal",
  );
  await nav("Bermain").click();
  assert.equal(await page.locator(".game-card").count(), 3);
  assert.equal(await page.getByText("Kebun Malam", { exact: true }).count(), 0);
  await choose("Nada Hujan");
  assert.equal(await focus(), "rain");
  await page.waitForTimeout(450);
  gains = await gainValues();
  assert.ok(gains.slice(0, 3).every((g) => g < 0.0001));
  assert.ok(gains[3] > 0.05);
  for (let i = 0; i < 12; i++)
    await page
      .getByRole("button", {
        name: `Nada ${["Do", "Re", "Mi", "Sol", "La"][i % 5]}`,
        exact: true,
      })
      .click();
  await done();
  assert.equal(await focus(), "rain");
  await page
    .getByRole("button", { name: "Putar melodiku", exact: true })
    .click();
  await page.waitForTimeout(500);
  assert.equal(
    await page.getByRole("button", { name: "Berhenti", exact: true }).count(),
    1,
  );
  await page.getByRole("button", { name: "Nada Mi", exact: true }).click();
  assert.equal(
    await page.getByRole("button", { name: "Berhenti", exact: true }).count(),
    0,
  );
  assert.equal(await page.locator(".melody-strip>i").count(), 13);
  await page
    .getByRole("button", { name: "Matikan suara", exact: true })
    .click();
  await page.waitForTimeout(450);
  assert.ok((await gainValues()).every((g) => g < 0.0001));
  await page
    .getByRole("button", { name: "Nyalakan suara", exact: true })
    .click();
  await back();
  await page.waitForTimeout(1100);
  gains = await gainValues();
  assert.equal(await focus(), "background");
  assert.ok(gains[0] > 0 && gains[1] > 0);
  assert.ok(gains[3] < 0.0001);
  console.log(
    "✓ Nada Hujan eksklusif: musik/cuaca/SFX benar-benar diam, replay berhenti ketika disentuh, mute bekerja",
  );
  await choose("Riak Cahaya");
  let clicks = 0;
  while (await page.locator(".light-bubble").count()) {
    await page.locator(".light-bubble").first().click();
    clicks++;
  }
  await done();
  assert.ok(clicks < 16);
  await back();
  await choose("Napas Bersama");
  await page.clock.install();
  await page
    .getByRole("button", { name: "Mulai bersama", exact: true })
    .click();
  await page.clock.runFor(31000);
  await done();
  await page.clock.resume();
  let save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.equal(save.dewdrops, 120);
  console.log("✓ Tiga permainan selesai tanpa hadiah/poin atau kebun");
  await nav("Cerita").click();
  await page.getByRole("button", { name: "Rekam suara", exact: true }).click();
  await page
    .getByRole("button", { name: "Selesai rekam", exact: false })
    .waitFor();
  assert.match(await focus(), /^recording-/);
  await page.waitForTimeout(600);
  assert.ok((await gainValues()).every((g) => g < 0.0001));
  await page
    .getByRole("button", { name: "Selesai rekam", exact: false })
    .click();
  await page.locator(".voice-preview audio").waitFor();
  assert.equal(await focus(), "background");
  await page.locator(".voice-preview audio").evaluate((el) => el.play());
  await page.waitForTimeout(350);
  assert.match(await focus(), /media-/);
  assert.ok((await gainValues()).every((g) => g < 0.0001));
  await page.locator(".voice-preview audio").evaluate((el) => el.pause());
  assert.equal(await focus(), "background");
  await page
    .getByRole("button", { name: "Simpan ceritaku", exact: true })
    .click();
  await page.locator(".companion-response").waitFor();
  save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.ok(save.entries[0].voiceId);
  console.log(
    "✓ Saat merekam/memutar cerita, semua bus Couv diam; audio tersimpan lokal",
  );
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await page.getByText("Cara bermain", { exact: true }).click();
  assert.ok((await page.locator(".simple-help li").count()) >= 7);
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
    "✓ Petunjuk tersedia, hapus data membersihkan audio dan teks, tanpa pop-up/error runtime",
  );
} finally {
  await browser.close();
}
