import { test } from "node:test";
import assert from "node:assert/strict";
import { audioLevels, resolveSoundscape } from "./audioPolicy.ts";
import { normalizeSave } from "./logic.ts";
const prefs = { mute: false, music: 50, ambient: 60, sfx: 70 };
test("mode otomatis memilih hujan untuk sedih dan angin untuk perasaan intens", () => {
  assert.equal(resolveSoundscape("auto", ["Sad"]), "rain");
  assert.equal(resolveSoundscape("auto", ["Sad", "Angry"]), "breeze");
  assert.equal(resolveSoundscape("auto", ["Disgusted"]), "breeze");
  assert.equal(resolveSoundscape("auto", ["Calm"]), "night");
});
test("pilihan cuaca manual mengalahkan perasaan tanpa memerlukan lokasi", () => {
  for (const choice of ["rain", "breeze", "night", "quiet"] as const)
    assert.equal(resolveSoundscape(choice, ["Sad", "Angry"]), choice);
});
test("Nada Hujan memiliki bus sendiri tanpa musik, cuaca atau SFX", () => {
  const l = audioLevels(prefs, ["rain"], "night");
  assert.equal(l.music, 0);
  assert.equal(l.ambient, 0);
  assert.equal(l.sfx, 0);
  assert.ok(l.instrument > 0);
});
test("rekaman mendapat prioritas tertinggi, termasuk ketika melodi aktif", () => {
  for (const owners of [["recording"], ["rain", "recording"], ["media-1"]])
    assert.deepEqual(audioLevels(prefs, owners, "rain"), {
      music: 0,
      ambient: 0,
      sfx: 0,
      instrument: 0,
    });
});
test("mute menghentikan semua bus termasuk melodi", () =>
  assert.deepEqual(audioLevels({ ...prefs, mute: true }, ["rain"], "night"), {
    music: 0,
    ambient: 0,
    sfx: 0,
    instrument: 0,
  }));
test("sesudah game ditutup, latar kembali dan bus instrumen diam", () => {
  const l = audioLevels(prefs, [], "rain");
  assert.ok(l.music > 0 && l.ambient > 0);
  assert.equal(l.instrument, 0);
});
test("tanpa latar tidak mematikan nada yang sengaja dimainkan user", () => {
  const l = audioLevels(prefs, [], "quiet");
  assert.equal(l.music, 0);
  assert.equal(l.ambient, 0);
  assert.ok(audioLevels(prefs, ["rain"], "quiet").instrument > 0);
});
test("suasana suara tersimpan dan save lama mendapat mode otomatis", () => {
  assert.equal(
    normalizeSave({ version: 1, preferences: { soundscape: "rain" } })
      .preferences.soundscape,
    "rain",
  );
  assert.equal(
    normalizeSave({ version: 1, preferences: { soundscape: "illegal" } })
      .preferences.soundscape,
    "auto",
  );
  assert.equal(normalizeSave({ version: 1 }).preferences.soundscape, "auto");
});
test("slider nol benar-benar diam meski suara dinyalakan", () =>
  assert.deepEqual(
    audioLevels({ mute: false, music: 0, ambient: 0, sfx: 0 }, [], "night"),
    { music: 0, ambient: 0, sfx: 0, instrument: 0 },
  ));
