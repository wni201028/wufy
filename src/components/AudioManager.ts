import { useEffect, useRef, useState } from "react";
import type { Mood, Save } from "../game/logic";
import { audioLevels, resolveSoundscape } from "../game/audioPolicy";
type Engine = {
  ctx: AudioContext;
  music: GainNode;
  ambient: GainNode;
  sfx: GainNode;
  instrument: GainNode;
  filter: BiquadFilterNode;
  timer: ReturnType<typeof setInterval>;
};
export function useAudio(prefs: Save["preferences"], feelings: Mood[]) {
  const engine = useRef<Engine | null>(null),
    current = useRef({ prefs, feelings }),
    owners = useRef(new Set<string>());
  const [focus, setFocus] = useState("background");
  current.current = { prefs, feelings };
  function apply() {
    const e = engine.current;
    if (!e) return;
    const { prefs, feelings } = current.current,
      weather = resolveSoundscape(prefs.soundscape, feelings);
    const levels = audioLevels(prefs, [...owners.current], weather);
    for (const key of ["music", "ambient", "sfx", "instrument"] as const)
      e[key].gain.setTargetAtTime(
        levels[key],
        e.ctx.currentTime,
        levels[key] === 0 ? 0.02 : key === "instrument" ? 0.025 : 0.5,
      );
    e.filter.frequency.setTargetAtTime(
      weather === "rain" ? 1250 : weather === "breeze" ? 440 : 250,
      e.ctx.currentTime,
      1.5,
    );
  }
  function tone(
    frequency: number,
    bus: GainNode,
    volume: number,
    duration: number,
    attack: number,
  ) {
    const e = engine.current;
    if (!e) return;
    const t = e.ctx.currentTime,
      osc = e.ctx.createOscillator(),
      g = e.ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g).connect(bus);
    osc.start();
    osc.stop(t + duration + 0.05);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }
  function chord() {
    const e = engine.current;
    if (
      !e ||
      document.hidden ||
      e.ctx.state !== "running" ||
      owners.current.size ||
      current.current.prefs.mute
    )
      return;
    const weather = resolveSoundscape(
      current.current.prefs.soundscape,
      current.current.feelings,
    );
    if (weather === "quiet") return;
    // One fixed consonant voicing per weather, no random high bells or sharp transients.
    const notes =
      weather === "rain"
        ? [130.81, 196, 293.66]
        : weather === "breeze"
          ? [146.83, 220, 329.63]
          : [130.81, 196, 261.63];
    notes.forEach((f) => tone(f, e.music, 0.045, 14, 3));
  }
  function start() {
    if (engine.current) {
      if (!document.hidden) void engine.current.ctx.resume().catch(() => {});
      return;
    }
    try {
      const ctx = new AudioContext(),
        master = ctx.createGain(),
        limiter = ctx.createDynamicsCompressor();
      master.gain.value = 0.72;
      limiter.threshold.value = -18;
      limiter.ratio.value = 4;
      master.connect(limiter).connect(ctx.destination);
      const music = ctx.createGain(),
        ambient = ctx.createGain(),
        sfx = ctx.createGain(),
        instrument = ctx.createGain();
      for (const g of [music, ambient, sfx, instrument]) {
        g.gain.value = 0;
        g.connect(master);
      }
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate),
        data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        last = (last + (Math.random() * 2 - 1) * 0.025) / 1.018;
        data[i] = last * 2.5;
      }
      // Fade the loop seam rather than clicking every few seconds.
      const edge = Math.floor(ctx.sampleRate * 0.15);
      for (let i = 0; i < edge; i++) {
        data[i] *= i / edge;
        data[data.length - 1 - i] *= i / edge;
      }
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      noise.buffer = buffer;
      noise.loop = true;
      filter.type = "lowpass";
      filter.Q.value = 0.4;
      noise.connect(filter).connect(ambient);
      noise.start();
      engine.current = {
        ctx,
        music,
        ambient,
        sfx,
        instrument,
        filter,
        timer: setInterval(chord, 11000),
      };
      apply();
      chord();
    } catch {
      /* Audio unavailable: the companion and text still work. */
    }
  }
  useEffect(() => {
    apply();
  }, [prefs, feelings]);
  useEffect(
    () => () => {
      const e = engine.current;
      if (e) {
        clearInterval(e.timer);
        void e.ctx.close();
        engine.current = null;
      }
    },
    [],
  );
  useEffect(() => {
    function update() {
      setFocus(
        owners.current.size ? [...owners.current].join(" ") : "background",
      );
      apply();
    }
    function focusEvent(event: Event) {
      const d = (event as CustomEvent<{ owner: string; active: boolean }>)
        .detail;
      if (!d || typeof d.owner !== "string") return;
      if (d.active && d.owner === "recording")
        document
          .querySelectorAll("audio,video")
          .forEach((el) => (el as HTMLMediaElement).pause());
      if (d.active) owners.current.add(d.owner);
      else owners.current.delete(d.owner);
      update();
    }
    const mediaIds = new WeakMap<HTMLMediaElement, string>();
    let nextId = 0;
    function media(event: Event) {
      const el = event.target;
      if (!(el instanceof HTMLMediaElement)) return;
      let id = mediaIds.get(el);
      if (!id) {
        id = `media-${++nextId}`;
        mediaIds.set(el, id);
      }
      if (event.type === "play") {
        document.querySelectorAll("audio,video").forEach((other) => {
          if (other !== el) (other as HTMLMediaElement).pause();
        });
        owners.current.add(id);
      } else owners.current.delete(id);
      update();
    }
    function note(event: Event) {
      if (
        current.current.prefs.mute ||
        !owners.current.has("rain") ||
        [...owners.current].some((o) => o !== "rain")
      )
        return;
      const f = (event as CustomEvent<number>).detail;
      if (!Number.isFinite(f)) return;
      start();
      const e = engine.current;
      if (e)
        tone(Math.min(880, Math.max(100, f)), e.instrument, 0.22, 1.4, 0.025);
    }
    function visibility() {
      const e = engine.current;
      if (!e) return;
      if (document.hidden) void e.ctx.suspend();
      else if (!current.current.prefs.mute) void e.ctx.resume().catch(() => {});
    }
    // A removed audio player may not fire pause; release its ownership on DOM removal.
    const observer = new MutationObserver(() => {
      let changed = false;
      for (const id of [...owners.current])
        if (
          id.startsWith("media-") &&
          ![...document.querySelectorAll("audio,video")].some(
            (el) => mediaIds.get(el as HTMLMediaElement) === id,
          )
        ) {
          owners.current.delete(id);
          changed = true;
        }
      if (changed) update();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("couv-audio-focus", focusEvent);
    window.addEventListener("couv-note", note);
    document.addEventListener("visibilitychange", visibility);
    for (const kind of ["play", "pause", "ended"])
      document.addEventListener(kind, media, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("couv-audio-focus", focusEvent);
      window.removeEventListener("couv-note", note);
      document.removeEventListener("visibilitychange", visibility);
      for (const kind of ["play", "pause", "ended"])
        document.removeEventListener(kind, media, true);
    };
  }, []);
  function chime(kind = "pet") {
    // Navigation is silent. Melody and recordings have exclusive audio priority.
    if (kind === "click" || current.current.prefs.mute || owners.current.size)
      return;
    start();
    const e = engine.current;
    if (e)
      tone(
        kind === "feed" ? 196 : kind === "rest" ? 146.83 : 220,
        e.sfx,
        0.12,
        0.8,
        0.07,
      );
  }
  return {
    start,
    chime,
    focus,
    weather: resolveSoundscape(prefs.soundscape, feelings),
  };
}
