import { soundscapes, type Soundscape } from "./audioPolicy.ts";
import {
  cleanFeelings,
  composeResponse,
  dominantMood,
  validMood,
} from "./emotions.ts";
import type { Mood } from "./emotions.ts";
export {
  moods,
  moodLabel,
  emotionVisual,
  dominantMood,
  cleanFeelings,
  emotionList,
} from "./emotions.ts";
export type { Mood } from "./emotions.ts";
export type Page = "Home" | "Feelings" | "Letters" | "Play" | "Profile";
export interface Entry {
  id: string;
  date: string;
  mood: Mood;
  feelings: Mood[];
  note: string;
  voiceId?: string;
}
export interface Letter {
  id: string;
  date: string;
  mood: Mood;
  feelings: Mood[];
  message: string;
  favorite: boolean;
  folded: boolean;
  style: string;
}
export interface Save {
  version: 1;
  name: string;
  dewdrops: number;
  mood: Mood;
  feelings: Mood[];
  entries: Entry[];
  letters: Letter[];
  flowers: { id: string; color: string; grown: boolean }[];
  accessory: string;
  theme: string;
  owned: string[];
  lastGift: string;
  preferences: {
    soundscape: Soundscape;
    mute: boolean;
    music: number;
    ambient: number;
    sfx: number;
    quality: boolean;
    reducedMotion: boolean;
    fallback: boolean;
  };
}
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export const initialSave: Save = {
  version: 1,
  name: "Couv",
  dewdrops: 120,
  mood: "Calm",
  feelings: [],
  entries: [],
  letters: [],
  flowers: [],
  accessory: "None",
  theme: "Daydream",
  owned: ["None", "Daydream"],
  lastGift: "",
  preferences: {
    soundscape: "auto",
    mute: true,
    music: 25,
    ambient: 35,
    sfx: 45,
    quality: false,
    reducedMotion: false,
    fallback: false,
  },
};
export function createMessage(
  mood: Mood | Mood[],
  note: string,
  _name = "Couv",
  recent: string[] = [],
) {
  return composeResponse(Array.isArray(mood) ? mood : [mood], note, recent);
}
export function makeLetter(
  mood: Mood | Mood[],
  note: string,
  name: string,
  recent: string[] = [],
): Letter {
  const feelings = Array.isArray(mood) ? cleanFeelings(mood) : [mood];
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    mood: dominantMood(feelings),
    feelings,
    message: createMessage(feelings, note, name, recent),
    favorite: false,
    folded: true,
    style: ["Cloud", "Flower", "Star", "Butterfly", "Heart"][
      Math.floor(Math.random() * 5)
    ],
  };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validString(value: unknown, max: number): value is string {
  return typeof value === "string" && value.length <= max;
}
function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}
const accessories = ["None", "Little sprout", "Flower crown", "Star pin"];
const themes = ["Daydream", "Moonlight"];
export function normalizeSave(raw: unknown): Save {
  const base = structuredClone(initialSave);
  if (typeof matchMedia === "function")
    base.preferences.reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  if (!isRecord(raw) || raw.version !== 1) return base;
  if (validString(raw.name, 1000) && raw.name.trim())
    base.name = raw.name.trim().slice(0, 24);
  if (typeof raw.dewdrops === "number" && Number.isFinite(raw.dewdrops))
    base.dewdrops = Math.max(0, Math.min(999999, Math.floor(raw.dewdrops)));
  base.feelings = cleanFeelings(
    raw.feelings,
    validMood(raw.mood) ? [raw.mood] : [],
  );
  base.mood = dominantMood(base.feelings);
  if (validString(raw.accessory, 30) && accessories.includes(raw.accessory))
    base.accessory = raw.accessory;
  if (validString(raw.theme, 30) && themes.includes(raw.theme))
    base.theme = raw.theme;
  if (validDate(raw.lastGift)) base.lastGift = raw.lastGift.slice(0, 10);
  if (Array.isArray(raw.owned))
    base.owned = Array.from(
      new Set([
        ...base.owned,
        ...raw.owned.filter(
          (v): v is string =>
            typeof v === "string" && [...accessories, ...themes].includes(v),
        ),
      ]),
    );
  if (!base.owned.includes(base.accessory)) base.accessory = "None";
  if (!base.owned.includes(base.theme)) base.theme = "Daydream";
  if (Array.isArray(raw.entries))
    base.entries = raw.entries
      .filter(
        (e): e is Entry =>
          isRecord(e) &&
          validString(e.id, 100) &&
          validDate(e.date) &&
          validMood(e.mood) &&
          validString(e.note, 3000) &&
          (e.voiceId === undefined || validString(e.voiceId, 100)),
      )
      .map((e) => ({
        ...e,
        feelings: cleanFeelings(e.feelings, [e.mood]),
        date: e.date.slice(0, 10),
      }));
  if (Array.isArray(raw.letters))
    base.letters = raw.letters
      .filter(
        (l): l is Letter =>
          isRecord(l) &&
          validString(l.id, 100) &&
          validDate(l.date) &&
          validMood(l.mood) &&
          validString(l.message, 6000) &&
          typeof l.favorite === "boolean" &&
          typeof l.folded === "boolean" &&
          typeof l.style === "string" &&
          ["Cloud", "Flower", "Star", "Butterfly", "Heart"].includes(l.style),
      )
      .map((l) => ({ ...l, feelings: cleanFeelings(l.feelings, [l.mood]) }));
  if (Array.isArray(raw.flowers))
    base.flowers = raw.flowers
      .filter(
        (f): f is Save["flowers"][number] =>
          isRecord(f) &&
          validString(f.id, 100) &&
          typeof f.color === "string" &&
          /^#[0-9a-fA-F]{6}$/.test(f.color) &&
          typeof f.grown === "boolean",
      )
      .slice(0, 15);
  if (isRecord(raw.preferences)) {
    const p = raw.preferences;
    if (soundscapes.includes(p.soundscape as Soundscape))
      base.preferences.soundscape = p.soundscape as Soundscape;
    for (const key of ["mute", "quality", "reducedMotion", "fallback"] as const)
      if (typeof p[key] === "boolean") base.preferences[key] = p[key];
    for (const key of ["music", "ambient", "sfx"] as const)
      if (typeof p[key] === "number" && Number.isFinite(p[key]))
        base.preferences[key] = Math.max(0, Math.min(100, p[key]));
  }
  return base;
}
export function loadSave(): Save {
  try {
    return normalizeSave(
      JSON.parse(localStorage.getItem("couv-save") || "null"),
    );
  } catch {
    return normalizeSave(null);
  }
}
export async function downloadSave(save: Save) {
  const { Capacitor } = await import("@capacitor/core");
  if (Capacitor.isNativePlatform()) {
    const { shareNativeSave } = await import("./nativeExport");
    await shareNativeSave(
      JSON.stringify(save, null, 2),
      `couv-keepsakes-${localDate()}.json`,
    );
    return;
  }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(save, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `couv-keepsakes-${localDate()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
