import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Music2,
  Wind,
  Circle,
  Droplets,
  RotateCcw,
  Play,
  Pause,
  Check,
  VolumeX,
} from "lucide-react";
import { requestAudioFocus } from "../game/audioPolicy";
export const games = [
  {
    id: "rain",
    name: "Nada Hujan",
    tag: "SENTUH & DENGARKAN",
    description: "Sentuh lima nada, lalu putar melodimu.",
    icon: Music2,
    color: "#7fb7cc",
  },
  {
    id: "bubbles",
    name: "Riak Cahaya",
    tag: "SENTUH & LEPASKAN",
    description: "Sentuh satu cahaya. Warna yang dekat ikut terlepas.",
    icon: Circle,
    color: "#73c9bb",
  },
  {
    id: "breathing",
    name: "Napas Bersama",
    tag: "IKUTI JIKA NYAMAN",
    description: "Tarik 4 detik, hembuskan 6. Boleh berhenti.",
    icon: Wind,
    color: "#aabfbd",
  },
];
function CloudGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 100" className={className} aria-hidden="true">
      <path
        d="M28 79a25 25 0 0 1-4-49 30 30 0 0 1 53-9 26 26 0 0 1 32 28 19 19 0 0 1-3 30Z"
        fill="#e2eee6"
      />
      <circle cx="51" cy="57" r="2.5" fill="#2e4b54" />
      <circle cx="80" cy="57" r="2.5" fill="#2e4b54" />
      <path
        d="M62 65q4 4 8 0"
        fill="none"
        stroke="#2e4b54"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function MiniGames({
  onSound,
  muted = true,
}: {
  onSound: (s?: string) => void;
  muted?: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null),
    [complete, setComplete] = useState(false),
    [round, setRound] = useState(0);
  const rewarded = useRef(false);
  function choose(id: string | null) {
    setSelected(id);
    setComplete(false);
    rewarded.current = false;
    setRound((r) => r + 1);
  }
  function finish() {
    if (rewarded.current) return;
    rewarded.current = true;
    setComplete(true);
  }
  const game = games.find((g) => g.id === selected);
  return (
    <section className={`games-content ${game ? "is-playing" : ""}`}>
      {!game ? (
        <>
          <div className="section-heading">
            <span className="eyebrow">BUKAN SOAL MENANG</span>
            <h1>Main sebentar.</h1>
            <p>Tanpa batas waktu. Boleh berhenti kapan saja.</p>
          </div>
          <div className="games-grid">
            {games.map((g, i) => (
              <button
                key={g.id}
                className={`game-card game-art-${g.id}`}
                style={{ "--game-color": g.color } as CSSProperties}
                onClick={() => choose(g.id)}
              >
                <span className="game-art">
                  <g.icon size={45} strokeWidth={1} />
                  <svg viewBox="0 0 220 130" aria-hidden="true">
                    <path
                      d={`M20 ${80 - i * 3} 65 45 110 75 160 25 200 60`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth=".6"
                    />
                    {[0, 1, 2, 3, 4].map((n) => (
                      <circle
                        key={n}
                        cx={[20, 65, 110, 160, 200][n]}
                        cy={[80 - i * 3, 45, 75, 25, 60][n]}
                        r={n % 2 ? 2 : 1.5}
                        fill="currentColor"
                      />
                    ))}
                  </svg>
                  <i>0{i + 1}</i>
                </span>
                <span className="game-tag">{g.tag}</span>
                <strong>{g.name}</strong>
                <small>{g.description}</small>
                <ArrowRight className="game-card-arrow" size={16} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="game-heading">
            <button className="back-link" onClick={() => choose(null)}>
              <ArrowLeft size={15} />
              Pilihan main
            </button>
            <span className="eyebrow">{game.tag}</span>
            <h1>{game.name}</h1>
            <span className="game-no-pressure">
              Tak ada yang perlu dikejar.
            </span>
          </div>
          <div key={round} className="game-session">
            {selected === "rain" ? (
              <RainGame onComplete={finish} muted={muted} />
            ) : selected === "bubbles" ? (
              <BubbleGame onComplete={finish} onSound={onSound} />
            ) : (
              <Breathing onComplete={finish} />
            )}
          </div>
          {complete && (
            <div className="game-complete" role="status">
              <span>
                <Check size={15} />
                Satu momen untuk dirimu.
              </span>
              <button className="secondary" onClick={() => choose(selected)}>
                <RotateCcw size={14} />
                Main lagi
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
function BubbleGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [bubbles] = useState(() =>
      Array.from({ length: 16 }, (_, i) => ({
        x: 12 + (i % 4) * 25 + (Math.random() - 0.5) * 7,
        y: 14 + Math.floor(i / 4) * 24 + (Math.random() - 0.5) * 6,
        color: Math.floor(i / 2) % 3,
      })),
    ),
    [popped, setPopped] = useState<number[]>([]),
    [chain, setChain] = useState(0);
  function pop(index: number) {
    if (popped.includes(index)) return;
    const linked = [index];
    for (let p = 0; p < linked.length; p++)
      bubbles.forEach((b, j) => {
        const a = bubbles[linked[p]];
        if (
          !popped.includes(j) &&
          !linked.includes(j) &&
          a.color === b.color &&
          Math.hypot(a.x - b.x, a.y - b.y) < 34
        )
          linked.push(j);
      });
    const next = [...popped, ...linked];
    setPopped(next);
    setChain(linked.length);
    onSound("water");
    if (next.length === 16) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Sentuh cahaya sewarna yang berdekatan. Biarkan merambat.
      </p>
      <div className="bubble-field">
        {bubbles.map((b, i) =>
          popped.includes(i) ? (
            <span
              key={i}
              className="pop-ring"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
            />
          ) : (
            <button
              key={i}
              className={`light-bubble bubble-${b.color}`}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                animationDelay: `${-i * 0.4}s`,
              }}
              onClick={() => pop(i)}
              aria-label={`Lepas cahaya ${i + 1}`}
            >
              <i />
            </button>
          ),
        )}
        {popped.length === 16 && (
          <div className="field-done">
            <Sparkles size={36} />
            <span>Sedikit lebih lapang.</span>
          </div>
        )}
      </div>
      <div className="game-progress">
        <Circle size={13} />
        {popped.length} / 16
        <span>
          {chain > 1
            ? `${chain} cahaya terlepas bersama.`
            : "Satu sentuhan juga cukup."}
        </span>
      </div>
    </>
  );
}
function RainGame({
  onComplete,
  muted,
}: {
  onComplete: () => void;
  muted: boolean;
}) {
  const [notes, setNotes] = useState<number[]>([]),
    [active, setActive] = useState(-1),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    requestAudioFocus("rain", true);
    return () => requestAudioFocus("rain", false);
  }, []);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlaying(false);
    setActive(-1);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function note(i: number, save = true) {
    window.dispatchEvent(
      new CustomEvent("couv-note", {
        detail: [261.63, 293.66, 329.63, 392, 440][i],
      }),
    );
    setActive(i);
    timers.current.push(setTimeout(() => setActive(-1), 400));
    if (save && playing) clear();
    if (save)
      setNotes((n) => {
        const next = [...n, i].slice(-32);
        return next;
      });
  }
  const finished = useRef(onComplete);
  finished.current = onComplete;
  useEffect(() => {
    if (notes.length >= 12) finished.current();
  }, [notes.length]);
  function playback() {
    if (playing) {
      clear();
      return;
    }
    setPlaying(true);
    notes.forEach((n, i) =>
      timers.current.push(setTimeout(() => note(n, false), i * 420)),
    );
    timers.current.push(
      setTimeout(
        () => {
          setPlaying(false);
          setActive(-1);
        },
        notes.length * 420 + 400,
      ),
    );
  }
  return (
    <>
      <p className="game-instruction">
        Sentuh nada untuk membuat melodi. Putar untuk mendengarnya lagi.
        <br />
        <span>Musik dan suara latar dijeda selama di sini.</span>{" "}
        {muted && (
          <span>
            <VolumeX size={12} /> Nyalakan suara di atas untuk mendengar.
          </span>
        )}
      </p>
      <div className="rain-pads">
        {["Do", "Re", "Mi", "Sol", "La"].map((n, i) => (
          <button
            key={n}
            className={`rain-pad ${active === i ? "playing" : ""}`}
            style={
              {
                "--pad-height": `${160 + [0, 30, 65, 15, 40][i]}px`,
              } as CSSProperties
            }
            aria-label={`Nada ${n}`}
            onClick={() => note(i)}
          >
            <Droplets size={28} strokeWidth={1} />
            <span>{n}</span>
          </button>
        ))}
      </div>
      <div className="melody-strip" aria-label="Melodi yang direkam">
        {notes.map((n, i) => (
          <i
            key={i}
            style={{
              height: `${9 + n * 5}px`,
              background: [
                "#6db9b1",
                "#7aadaf",
                "#a7bea4",
                "#a4b6c4",
                "#d2c490",
              ][n],
            }}
          />
        ))}
      </div>
      <div className="game-tools">
        <button
          className="secondary"
          disabled={!notes.length}
          onClick={playback}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? "Berhenti" : "Putar melodiku"}
        </button>
        <button
          className="text-button"
          onClick={() => {
            clear();
            setNotes([]);
          }}
        >
          Mulai nada baru
        </button>
      </div>
    </>
  );
}
function Breathing({ onComplete }: { onComplete: () => void }) {
  const [running, setRunning] = useState(false),
    [seconds, setSeconds] = useState(0);
  const finish = useRef(onComplete);
  finish.current = onComplete;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (seconds >= 30) {
      finish.current();
      setRunning(false);
    }
  }, [seconds]);
  return (
    <>
      <p className="game-instruction">
        Tarik 4 detik, hembuskan 6 detik. Lewati jika tidak nyaman.
      </p>
      <div className={`breathing-scene ${running ? "running" : ""}`}>
        <div className="breath-ring" />
        <div className="breath-ring outer" />
        <CloudGlyph className="breath-cloud" />
        <span aria-live="polite">
          {!running
            ? seconds >= 30
              ? "Cukup untuk saat ini."
              : "Kita diam dulu juga boleh."
            : seconds % 10 < 4
              ? "Tarik perlahan…"
              : "Hembuskan…"}
        </span>
      </div>
      <button
        className="primary centered"
        onClick={() => {
          if (seconds >= 30) setSeconds(0);
          setRunning(!running);
        }}
      >
        {running ? <Pause size={15} /> : <Wind size={16} />}
        {running
          ? "Berhenti dulu"
          : seconds >= 30
            ? "Ulangi kalau ingin"
            : "Mulai bersama"}
      </button>
    </>
  );
}
