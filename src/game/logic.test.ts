import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createMessage,
  initialSave,
  loadSave,
  localDate,
  makeLetter,
  moods,
} from "./logic.ts";
function storage(value: string | null) {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => value },
  });
}
test("all twelve feelings produce caring, distinct letters", () => {
  const all = moods.map((m) => createMessage(m.name, "", "Nimbus"));
  assert.equal(new Set(all).size, 12);
  all.forEach((m) => {
    assert.ok(m.endsWith("Nimbus"));
    assert.ok(m.length > 100);
    assert.ok(!m.includes("diagnosis"));
  });
});
test("a story about work has work-specific context", () => {
  const text = createMessage("Tired", "My work deadline is tomorrow", "Couv");
  assert.match(text, /deadline/);
  assert.match(text, /earn your rest/);
});
test("a story about school has learning-specific context", () =>
  assert.match(
    createMessage("Anxious", "An exam at school", "Couv"),
    /One result/,
  ));
test("relationship context is handled gently", () =>
  assert.match(
    createMessage("Sad", "I miss my friend", "Couv"),
    /understanding matters/,
  ));
test("blank story is allowed and does not pretend the user told a story", () =>
  assert.doesNotMatch(createMessage("Calm", "", "Couv"), /trusting/));
test("stories are not quoted or interpolated into letters", () => {
  const text = createMessage("Other", "<script>bad()</script>", "Couv");
  assert.doesNotMatch(text, /<script>/);
});
test("new letters get unique IDs and are initially unfolded", () => {
  const a = makeLetter("Happy", "", "Couv"),
    b = makeLetter("Happy", "", "Couv");
  assert.notEqual(a.id, b.id);
  assert.equal(a.folded, false);
  assert.equal(a.favorite, false);
  assert.equal(a.style, "Cloud");
});
test("dates use local calendar components, not UTC conversion", () =>
  assert.equal(localDate(new Date(2026, 0, 3, 23, 30)), "2026-01-03"));
test("a new guest has everything needed to begin", () => {
  storage(null);
  const s = loadSave();
  assert.equal(s.name, "Couv");
  assert.equal(s.dewdrops, 120);
  assert.equal(s.preferences.mute, true);
  assert.deepEqual(s.entries, []);
});
test("missing and corrupt saves gracefully start fresh", () => {
  storage("{bad");
  assert.equal(loadSave().version, 1);
  storage('{"version":7}');
  assert.equal(loadSave().name, "Couv");
});
test("valid guest progress survives a load", () => {
  storage(
    JSON.stringify({
      ...initialSave,
      name: "Nimbus",
      dewdrops: 174,
      mood: "Happy",
    }),
  );
  const s = loadSave();
  assert.equal(s.name, "Nimbus");
  assert.equal(s.dewdrops, 174);
  assert.equal(s.mood, "Happy");
});
test("newly introduced preferences receive defaults", () => {
  storage(
    JSON.stringify({ version: 1, name: "Couv", preferences: { mute: false } }),
  );
  const s = loadSave();
  assert.equal(s.preferences.mute, false);
  assert.equal(s.preferences.fallback, false);
  assert.equal(s.preferences.music, 35);
});
test("unknown moods and excessively long names are normalized", () => {
  storage(
    JSON.stringify({ version: 1, name: "x".repeat(80), mood: "invalid" }),
  );
  const s = loadSave();
  assert.equal(s.name.length, 24);
  assert.equal(s.mood, "Calm");
});
test("fresh save instances do not mutate defaults", () => {
  storage(null);
  const a = loadSave();
  a.owned.push("extra");
  assert.ok(!initialSave.owned.includes("extra"));
});
test("malformed journal records are discarded instead of crashing the calendar", () => {
  storage(
    JSON.stringify({
      version: 1,
      entries: [null, { date: 42 }, "bad"],
      letters: [{}],
      flowers: [{}],
    }),
  );
  const s = loadSave();
  assert.deepEqual(s.entries, []);
  assert.deepEqual(s.letters, []);
  assert.deepEqual(s.flowers, []);
});
test("balances and sound preferences are bounded", () => {
  storage(
    JSON.stringify({
      version: 1,
      dewdrops: -400,
      preferences: { music: 1000, ambient: -5, sfx: "loud", mute: "yes" },
    }),
  );
  const s = loadSave();
  assert.equal(s.dewdrops, 0);
  assert.equal(s.preferences.music, 100);
  assert.equal(s.preferences.ambient, 0);
  assert.equal(s.preferences.sfx, 55);
  assert.equal(s.preferences.mute, true);
});
