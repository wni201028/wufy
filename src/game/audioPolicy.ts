import type { Mood } from "./emotions.ts";
export const soundscapes = [
  "auto",
  "rain",
  "breeze",
  "night",
  "quiet",
] as const;
export type Soundscape = (typeof soundscapes)[number];
export type WeatherSound = Exclude<Soundscape, "auto">;
export function resolveSoundscape(
  choice: Soundscape,
  feelings: readonly Mood[],
): WeatherSound {
  if (choice !== "auto") return choice;
  if (
    feelings.some((m) =>
      ["Angry", "Disgusted", "Anxious", "Overwhelmed", "Afraid"].includes(m),
    )
  )
    return "breeze";
  if (
    feelings.some((m) =>
      ["Sad", "Hurt", "Missing", "Lonely", "Disappointed"].includes(m),
    )
  )
    return "rain";
  return "night";
}
export function audioLevels(
  prefs: { mute: boolean; music: number; ambient: number; sfx: number },
  owners: readonly string[],
  weather: WeatherSound,
) {
  const silent = prefs.mute || owners.some((o) => o !== "rain");
  const solo = owners.includes("rain");
  const background = !silent && !solo && weather !== "quiet";
  return {
    music: background ? (prefs.music / 100) * 0.34 : 0,
    ambient: background ? (prefs.ambient / 100) * 0.25 : 0,
    sfx: !silent && !solo ? (prefs.sfx / 100) * 0.3 : 0,
    instrument: !silent && solo ? (prefs.sfx / 100) * 0.6 : 0,
  };
}
/** Internal, local audio ownership; no microphone/story content in events. */
export function requestAudioFocus(owner: string, active: boolean) {
  window.dispatchEvent(
    new CustomEvent("couv-audio-focus", { detail: { owner, active } }),
  );
}
