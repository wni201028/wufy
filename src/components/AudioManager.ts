import { useEffect, useRef } from "react";
import type { Save } from "../game/logic";
type Prefs = Save["preferences"];
export function useAudio(prefs: Prefs) {
  const engine = useRef<{
    ctx: AudioContext;
    music: GainNode;
    ambient: GainNode;
    sfx: GainNode;
    timer: ReturnType<typeof setInterval>;
  } | null>(null);
  const p = useRef(prefs);
  p.current = prefs;
  const start = () => {
    if (engine.current) {
      void engine.current.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    const music = ctx.createGain(),
      ambient = ctx.createGain(),
      sfx = ctx.createGain();
    [music, ambient, sfx].forEach((g) => g.connect(ctx.destination));
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + Math.random() * 0.04 - 0.02) / 1.025;
      data[i] = last * 4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 650;
    noise.connect(filter).connect(ambient);
    noise.start();
    const playNote = () => {
      if (p.current.mute || ctx.state !== "running" || document.hidden) return;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = [174.61, 220, 261.63, 349.23, 440, 523.25][
        Math.floor(Math.random() * 6)
      ];
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4);
      osc.connect(gain).connect(music);
      osc.start();
      osc.stop(ctx.currentTime + 4.1);
    };
    engine.current = {
      ctx,
      music,
      ambient,
      sfx,
      timer: setInterval(playNote, 2400),
    };
    apply();
    playNote();
  };
  function apply() {
    const e = engine.current;
    if (!e) return;
    const factor = p.current.mute ? 0 : 1;
    e.music.gain.setTargetAtTime(
      (p.current.music / 100) * factor,
      e.ctx.currentTime,
      0.2,
    );
    e.ambient.gain.setTargetAtTime(
      (p.current.ambient / 100) * 0.32 * factor,
      e.ctx.currentTime,
      0.2,
    );
    e.sfx.gain.setTargetAtTime(
      (p.current.sfx / 100) * factor,
      e.ctx.currentTime,
      0.05,
    );
  }
  useEffect(() => {
    apply();
  }, [prefs]);
  useEffect(
    () => () => {
      const e = engine.current;
      if (e) {
        clearInterval(e.timer);
        void e.ctx.close();
      }
    },
    [],
  );
  useEffect(() => {
    function note(event: Event) {
      const e = engine.current;
      const frequency = (event as CustomEvent<number>).detail;
      if (!e || p.current.mute || !Number.isFinite(frequency)) return;
      const osc = e.ctx.createOscillator(),
        g = e.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = Math.min(2000, Math.max(80, frequency));
      g.gain.setValueAtTime(0.18, e.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, e.ctx.currentTime + 1.8);
      osc.connect(g).connect(e.sfx);
      osc.start();
      osc.stop(e.ctx.currentTime + 1.9);
    }
    function visibility() {
      const e = engine.current;
      if (!e) return;
      if (document.hidden) void e.ctx.suspend();
      else if (!p.current.mute) void e.ctx.resume();
    }
    window.addEventListener("couv-note", note);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("couv-note", note);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const chime = (kind = "pet") => {
    if (p.current.mute) return;
    start();
    const e = engine.current!;
    [0, 1].forEach((n) => {
      const osc = e.ctx.createOscillator(),
        g = e.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value =
        (kind === "water" ? 330 : kind === "letter" ? 660 : 520) *
        (n ? 1.5 : 1);
      g.gain.setValueAtTime(0.12, e.ctx.currentTime + n * 0.09);
      g.gain.exponentialRampToValueAtTime(
        0.001,
        e.ctx.currentTime + 0.7 + n * 0.09,
      );
      osc.connect(g).connect(e.sfx);
      osc.start(e.ctx.currentTime + n * 0.09);
      osc.stop(e.ctx.currentTime + 0.8 + n * 0.09);
    });
  };
  return { start, chime };
}
