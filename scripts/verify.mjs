import { launchBrowser } from "./browser.mjs";
import assert from "node:assert/strict";
const browser = await launchBrowser();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    hasTouch: true,
    isMobile: true,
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
  const nav = (name) =>
    page.getByRole("navigation").getByRole("button", { name, exact: true });
  assert.equal(await page.locator("html").getAttribute("lang"), "id");
  assert.equal(await page.getByRole("dialog").count(), 0);
  await nav("Cerita").click();
  await page.locator(".feelings-picker summary").click();
  assert.equal(await page.locator(".mood-card").count(), 26);
  for (const name of ["Marah", "Sedih", "Muak"])
    await page.getByRole("button", { name, exact: true }).click();
  for (const attr of ["data-lightning", "data-tears", "data-dark"])
    assert.equal(await page.locator(".app").getAttribute(attr), "true");
  for (const name of ["Marah", "Sedih", "Muak"])
    assert.equal(
      await page
        .getByRole("button", { name, exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
  await page
    .getByRole("button", { name: "Cukup ini dulu", exact: true })
    .click();
  await page.locator(".companion-response").waitFor();
  let save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.deepEqual(save.feelings, ["Angry", "Sad", "Disgusted"]);
  assert.equal(save.entries.length, 1);
  assert.equal(save.entries[0].note, "");
  assert.equal(await page.getByRole("dialog").count(), 0);
  const response = await page.locator(".companion-response>p").innerText();
  console.log(
    "✓ 26 pilihan Indonesia; tiga perasaan sekaligus, efek bertumpuk, dan check-in tanpa cerita/pop-up",
  );
  await page
    .getByRole("button", { name: "Lepas semua pilihan", exact: true })
    .click();
  await page.getByRole("button", { name: "Lelah", exact: true }).click();
  await page
    .getByLabel("Aku dengar.")
    .fill("Pekerjaan di kantor melelahkan hari ini.");
  await nav("Bermain").click();
  await nav("Cerita").click();
  assert.equal(
    await page.getByLabel("Aku dengar.").inputValue(),
    "Pekerjaan di kantor melelahkan hari ini.",
  );
  await page
    .getByRole("button", { name: "Simpan ceritaku", exact: true })
    .click();
  await page.locator(".companion-response").waitFor();
  assert.notEqual(
    await page.locator(".companion-response>p").innerText(),
    response,
  );
  save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.equal(save.entries.length, 2);
  assert.match(save.letters[1].message, /pekerjaan|kerja/i);
  console.log(
    "✓ Draf tulisan tidak hilang saat pindah halaman; respons lokal sesuai konteks dan tidak sama",
  );
  await nav("Catatan").click();
  assert.equal(await page.locator(".journal-entry").count(), 2);
  await page.getByRole("button", { name: "Dari Couv", exact: true }).click();
  await page
    .getByRole("button", { name: "Simpan favorit", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Disimpan dekat", exact: true })
    .click();
  assert.equal(await page.locator(".saved-response").count(), 1);
  console.log(
    "✓ Kalender menyimpan semua perasaan dan cerita; respons bisa difavoritkan tanpa dialog",
  );
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await page.getByLabel("Nama temanmu", { exact: true }).fill("Nimbus");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await page.locator(".privacy-details summary").click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Ekspor catatan", exact: true })
    .click();
  assert.match((await download).suggestedFilename(), /couv-keepsakes/);
  await page.reload();
  await page.locator(".home-heading").waitFor();
  assert.match(await page.locator(".home-heading").innerText(), /Nimbus/);
  save = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("couv-save")),
  );
  assert.equal(save.entries.length, 2);
  assert.deepEqual(save.feelings, ["Tired"]);
  console.log(
    "✓ Nama, multi-perasaan, dan progres tersimpan; ekspor JSON bekerja",
  );
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 360, height: 640 },
    { width: 768, height: 1024 },
    { width: 320, height: 568 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    await nav("Cerita").click();
    await page.locator(".feelings-picker summary").click();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    const navBox = await page.getByRole("navigation").boundingBox();
    assert.ok(navBox.y + navBox.height <= viewport.height);
    if (
      (await page
        .getByRole("button", { name: "Sedih", exact: true })
        .getAttribute("aria-pressed")) !== "true"
    )
      await page.getByRole("button", { name: "Sedih", exact: true }).click();
    assert.equal(await page.locator(".app").getAttribute("data-tears"), "true");
    await nav("Bermain").click();
    assert.equal(await page.locator(".game-card").count(), 3);
    assert.equal(await page.getByRole("dialog").count(), 0);
    if (viewport.width === 390)
      await page.screenshot({ path: ".screenshots/mobile-games.png" });
    await nav("Bersama").click();
  }
  await page.setViewportSize({ width: 320, height: 568 });
  const petBox = await page.locator(".pet-handle").boundingBox(),
    session = await context.newCDPSession(page);
  const tx = petBox.x + petBox.width / 2,
    ty = petBox.y + petBox.height / 2;
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: tx, y: ty }],
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: tx + 35, y: ty + 12 }],
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.ok(
    Number(await page.locator(".pet-positioner").getAttribute("data-x")) > 1,
  );
  await page.getByRole("button", { name: "Ke tengah", exact: true }).tap();
  await page.waitForFunction(
    () =>
      document.querySelector(".pet-positioner")?.getAttribute("data-x") ===
      "0.00",
  );
  assert.equal(
    await page.locator(".pet-positioner").getAttribute("data-x"),
    "0.00",
  );
  for (const selector of [
    ".bottom-nav",
    ".interaction-dock",
    ".home-story-actions",
  ]) {
    const b = await page.locator(selector).boundingBox();
    assert.ok(
      b.x >= 0 && b.y >= 0 && b.x + b.width <= 321 && b.y + b.height <= 569,
    );
  }
  await session.detach();
  assert.deepEqual(errors, []);
  console.log(
    "✓ Layar ponsel/tablet tidak meluber, navigasi terlihat, dan tidak ada error runtime",
  );
} finally {
  await browser.close();
}
