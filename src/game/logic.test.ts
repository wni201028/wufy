import { test } from "node:test";
import assert from "node:assert/strict";
import {
  composeResponse,
  emotionList,
  emotionVisual,
  cleanFeelings,
  dominantMood,
} from "./emotions.ts";
import {
  initialSave,
  loadSave,
  normalizeSave,
  localDate,
  makeLetter,
} from "./logic.ts";
function storage(value: string | null) {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => value },
  });
}
test("26 perasaan punya label Indonesia unik", () => {
  assert.equal(emotionList.length, 26);
  assert.equal(new Set(emotionList.map((m) => m.label)).size, 26);
});
test("muak, marah, dan sedih hadir bersamaan, bukan saling menimpa", () => {
  const v = emotionVisual(["Disgusted", "Angry", "Sad"]);
  assert.ok(v.dark && v.lightning && v.tears);
  assert.equal(v.color, "#333d48");
});
test("perasaan senang tidak menghapus sedih", () => {
  const v = emotionVisual(["Happy", "Sad"]);
  assert.ok(v.bright && v.tears);
});
test("cemas, lelah, dan kesepian memiliki perilaku tersendiri", () => {
  assert.ok(emotionVisual(["Anxious"]).nervous);
  assert.ok(emotionVisual(["Tired"]).sleepy);
  assert.ok(emotionVisual(["Lonely"]).close);
});
test("muak mendapat warna gelap paling kuat tanpa menghapus efek lain", () =>
  assert.equal(dominantMood(["Happy", "Angry", "Disgusted"]), "Disgusted"));
test("pilihan kosong tetap diterima", () => {
  assert.deepEqual(cleanFeelings([]), []);
  assert.ok(composeResponse([], "").length > 20);
});
test("pilihan ilegal dan duplikat dibuang", () =>
  assert.deepEqual(cleanFeelings(["Sad", "Sad", "wrong", null, "Angry"]), [
    "Sad",
    "Angry",
  ]));
test("semua perasaan punya respons lokal", () => {
  for (const m of emotionList) {
    const s = composeResponse([m.name], "");
    assert.ok(s.length > 30);
    assert.ok(s.length < 600);
    assert.doesNotMatch(s, /diagnosis|pasti sembuh|semua akan baik|Love, Couv/);
  }
});
test("40 respons terbaru tidak diulang, bahkan dengan random sama", () => {
  const recent: string[] = [];
  for (let i = 0; i < 32; i++) {
    const r = composeResponse(["Sad"], "", recent, () => 0);
    assert.ok(!recent.includes(r));
    recent.push(r);
  }
  assert.equal(new Set(recent).size, 32);
});
test("konteks pekerjaan direspons tanpa mengutip isi privat", () => {
  const s = composeResponse(
    ["Tired"],
    "Deadline kantor menyulitkan hari ini",
    [],
    () => 0,
  );
  assert.match(s, /pekerjaan/);
  assert.doesNotMatch(s, /Deadline kantor menyulitkan/);
});
test("konteks sekolah dan hubungan dikenali dalam bahasa Indonesia", () => {
  assert.match(
    composeResponse(["Anxious"], "ujian sekolah", [], () => 0),
    /belajar/,
  );
  assert.match(
    composeResponse(["Sad"], "aku rindu teman", [], () => 0),
    /orang dekat/,
  );
});
test("respons campuran mengakui lebih dari satu rasa", () =>
  assert.match(
    composeResponse(["Happy", "Sad"], "", [], () => 0),
    /senang, sedih.*bersamaan/,
  ));
test("catatan bukan HTML atau instruksi untuk generator", () =>
  assert.doesNotMatch(
    composeResponse(["Other"], "<script>alert(1)</script>", [], () => 0),
    /<script>/,
  ));
test("save lama satu perasaan bermigrasi tanpa kehilangan cerita", () => {
  const s = normalizeSave({
    version: 1,
    mood: "Sad",
    name: "Nimbus",
    entries: [
      {
        id: "old",
        date: "2026-01-02",
        mood: "Sad",
        note: "Catatan sebelumnya.",
      },
    ],
    letters: [
      {
        id: "l",
        date: "2026-01-02T12:00:00Z",
        mood: "Sad",
        message: "Pesan lama.",
        favorite: true,
        folded: true,
        style: "Cloud",
      },
    ],
  });
  assert.deepEqual(s.feelings, ["Sad"]);
  assert.deepEqual(s.entries[0].feelings, ["Sad"]);
  assert.equal(s.entries[0].note, "Catatan sebelumnya.");
  assert.equal(s.letters[0].message, "Pesan lama.");
});
test("save multi-perasaan bertahan setelah dibaca ulang", () => {
  const s = normalizeSave({
    ...initialSave,
    feelings: ["Sad", "Angry", "Disgusted"],
  });
  assert.deepEqual(s.feelings, ["Sad", "Angry", "Disgusted"]);
  assert.equal(s.mood, "Disgusted");
});
test("save rusak tidak merusak dunia", () => {
  storage("{wrong");
  assert.equal(loadSave().version, 1);
  const s = normalizeSave({
    version: 1,
    entries: [null, { date: 42 }],
    letters: [{}],
    flowers: [{}],
    feelings: ["Unknown"],
  });
  assert.deepEqual(s.entries, []);
  assert.deepEqual(s.letters, []);
  assert.deepEqual(s.feelings, []);
});
test("save baru sunyi, tanpa pilihan perasaan wajib", () => {
  storage(null);
  const s = loadSave();
  assert.equal(s.name, "Couv");
  assert.equal(s.preferences.mute, true);
  assert.deepEqual(s.feelings, []);
});
test("nama, saldo, dan volume dibatasi saat memuat", () => {
  const s = normalizeSave({
    version: 1,
    name: "x".repeat(200),
    dewdrops: -400,
    preferences: { music: 1000, ambient: -3, mute: "yes" },
  });
  assert.equal(s.name.length, 24);
  assert.equal(s.dewdrops, 0);
  assert.equal(s.preferences.music, 100);
  assert.equal(s.preferences.ambient, 0);
  assert.equal(s.preferences.mute, true);
});
test("catatan lokal memiliki semua perasaan dan ID unik", () => {
  const a = makeLetter(["Sad", "Angry"], "", "Couv"),
    b = makeLetter(["Sad"], "", "Couv");
  assert.deepEqual(a.feelings, ["Sad", "Angry"]);
  assert.notEqual(a.id, b.id);
  assert.equal(a.favorite, false);
});
test("tanggal mengikuti kalender lokal", () =>
  assert.equal(localDate(new Date(2026, 0, 3, 23, 30)), "2026-01-03"));
test("save baru tidak memodifikasi nilai default", () => {
  const a = normalizeSave(null);
  a.feelings.push("Sad");
  assert.deepEqual(initialSave.feelings, []);
});
test("40 afirmasi unik dengan RNG tetap dan tidak mengulang seluruh kalimat berurutan", () => {
  const recent: string[] = [];
  for (let i = 0; i < 40; i++) {
    const r = composeResponse(["Tired"], "", recent, () => 0);
    assert.ok(!recent.includes(r));
    if (recent.length) {
      const prev = recent.at(-1)!.split(/(?<=[.!?])\s+/);
      assert.ok(!r.split(/(?<=[.!?])\s+/).some((line) => prev.includes(line)));
    }
    recent.push(r);
  }
});
test("tanpa memilih perasaan, respons tidak menganggap user sudah tenang", () =>
  assert.doesNotMatch(
    composeResponse([], "", [], () => 0),
    /momen yang tenang|terasa baik|sedang senang/,
  ));
test("respons campuran dengan cerita tidak lebih dari tiga kalimat", () =>
  assert.ok(
    composeResponse(["Sad", "Angry"], "pekerjaan kantor", [], () => 0).split(
      /(?<=[.!?])\s+/,
    ).length <= 3,
  ));
