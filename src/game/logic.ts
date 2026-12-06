export type Mood =
  | "Happy"
  | "Sad"
  | "Anxious"
  | "Angry"
  | "Tired"
  | "Lonely"
  | "Confused"
  | "Grateful"
  | "Calm"
  | "Excited"
  | "Numb"
  | "Other";
export type Page =
  "Home" | "Feelings" | "Letters" | "Play" | "Garden" | "Profile";
export interface Entry {
  id: string;
  date: string;
  mood: Mood;
  note: string;
  voiceId?: string;
}
export interface Letter {
  id: string;
  date: string;
  mood: Mood;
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
  entries: Entry[];
  letters: Letter[];
  flowers: { id: string; color: string; grown: boolean }[];
  accessory: string;
  theme: string;
  owned: string[];
  lastGift: string;
  preferences: {
    mute: boolean;
    music: number;
    ambient: number;
    sfx: number;
    quality: boolean;
    reducedMotion: boolean;
    fallback: boolean;
  };
}
export const moods: {
  name: Mood;
  icon: string;
  color: string;
  weather: string;
}[] = [
  { name: "Happy", icon: "☀", color: "#f7e8bb", weather: "A little sunshine" },
  { name: "Sad", icon: "☂", color: "#dce8f3", weather: "Gentle rain" },
  { name: "Anxious", icon: "≈", color: "#e8e0f4", weather: "Softly cloudy" },
  { name: "Angry", icon: "ϟ", color: "#f4dcd6", weather: "Passing clouds" },
  { name: "Tired", icon: "☾", color: "#e1def1", weather: "Sleepy twilight" },
  {
    name: "Lonely",
    icon: "♡",
    color: "#f0dfe9",
    weather: "A warm little glow",
  },
  { name: "Confused", icon: "✳", color: "#e4e8da", weather: "Drifting clouds" },
  {
    name: "Grateful",
    icon: "❀",
    color: "#f4e2d3",
    weather: "Golden afternoon",
  },
  { name: "Calm", icon: "❋", color: "#dce9dc", weather: "Peacefully sunny" },
  { name: "Excited", icon: "✧", color: "#f3e1a9", weather: "A little magic" },
  { name: "Numb", icon: "◌", color: "#e6e5e8", weather: "Quiet skies" },
  {
    name: "Other",
    icon: "⋯",
    color: "#eae2ed",
    weather: "Room for everything",
  },
];
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export const initialSave: Save = {
  version: 1,
  name: "Couv",
  dewdrops: 120,
  mood: "Calm",
  entries: [],
  letters: [],
  flowers: [],
  accessory: "None",
  theme: "Daydream",
  owned: ["None", "Daydream"],
  lastGift: "",
  preferences: {
    mute: true,
    music: 35,
    ambient: 45,
    sfx: 55,
    quality: false,
    reducedMotion: false,
    fallback: false,
  },
};
const messages: Record<Mood, string> = {
  Happy:
    "There is something lovely about letting a good moment be enough. You don’t have to hold on to it perfectly. Let a little of today’s sunshine settle in your heart.",
  Sad: "You don’t have to turn your rain into sunshine for me. There is room for the quiet, heavy things here, too. We can sit together, one small moment at a time.",
  Anxious:
    "You don’t have to figure everything out in this moment. Feel the ground beneath you. Take one gentle breath, if that feels good. The next small step can wait until you’re ready.",
  Angry:
    "Your feelings don’t make you unkind. Something matters to you, and it’s okay to need a little space. Let’s pause here together. You don’t have to solve it all while the clouds are passing.",
  Tired:
    "You don’t have to earn your rest. Even the forest grows quietly, without rushing. Leave a little unfinished today if you need to. You are more than what you get done.",
  Lonely:
    "I’m glad you found your way to our little clearing. Feeling lonely doesn’t mean you are unlovable. You deserve warmth and connection, just as you are. There is a place beside me for you.",
  Confused:
    "It’s okay not to have a name for every feeling or an answer to every question. You’re allowed to take your time. A path can appear one small step at a time.",
  Grateful:
    "The little things you notice matter. A kind word, a warm cup, a moment of light. There’s no need to make this feeling bigger. It’s already beautiful as it is.",
  Calm: "Nothing needs to happen right now. Let your shoulders soften, if you like. This quiet moment belongs to you. You’re allowed to simply be here.",
  Excited:
    "Look at that little spark you’re carrying. You’re allowed to feel hopeful, to be delighted, to look forward to something. I’ll be right here cheering for your small adventures.",
  Numb: "You don’t need to feel a certain way to belong here. Quiet feelings, distant feelings, no words at all — there is space for all of it. Let’s just be together for a while.",
  Other:
    "You don’t have to fit your feelings into a neat little box. Whatever you’re carrying, you can set it down for a moment here. We can take today just as it comes.",
};
export function createMessage(mood: Mood, note: string, name: string) {
  let context = "";
  const text = note.toLowerCase();
  if (/\b(work|job|deadline|boss|office)\b/.test(text))
    context =
      "Work can take up so much space. Your worth is not measured by a deadline or a difficult day. ";
  else if (/\b(exam|school|study|studying|university|test)\b/.test(text))
    context =
      "Learning and trying can ask a lot of you. One result will never tell your whole story. ";
  else if (/\b(friend|family|partner|relationship|mom|dad)\b/.test(text))
    context =
      "The people in our lives can touch the most tender parts of us. Your need for care and understanding matters, too. ";
  else if (/\b(sleep|exhausted|overwhelmed|busy)\b/.test(text))
    context =
      "It sounds like you’ve been carrying a lot. You’re allowed to make a little room for yourself. ";
  else if (note.trim())
    context =
      "Thank you for trusting this little space with a piece of your day. You don’t have to find perfect words here. ";
  return `${context}${messages[mood]}\n\nWith a little cloud-sized love,\n${name}`;
}
export function makeLetter(mood: Mood, note: string, name: string): Letter {
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    mood,
    message: createMessage(mood, note, name),
    favorite: false,
    folded: false,
    style: ["Cloud", "Flower", "Star", "Butterfly", "Heart"][
      moods.findIndex((m) => m.name === mood) % 5
    ],
  };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validMood(value: unknown): value is Mood {
  return moods.some((m) => m.name === value);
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
  if (validMood(raw.mood)) base.mood = raw.mood;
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
      .map((e) => ({ ...e, date: e.date.slice(0, 10) }));
  if (Array.isArray(raw.letters))
    base.letters = raw.letters.filter(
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
    );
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
