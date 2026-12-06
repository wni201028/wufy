import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Sparkles,
  Droplets,
  Wind,
  Flower2,
  Star,
  Puzzle,
  Brain,
  Music2,
  Route,
  Circle,
  Check,
  RotateCcw,
} from "lucide-react";
const games = [
  {
    name: "Star Catcher",
    desc: "A pocketful of little wishes",
    icon: Star,
    color: "#f3e7c9",
  },
  {
    name: "Cloud Puzzle",
    desc: "Little pieces, coming together",
    icon: Puzzle,
    color: "#e6e1f1",
  },
  {
    name: "Flower Garden",
    desc: "Grow at your own pace",
    icon: Flower2,
    color: "#e5ebdb",
  },
  {
    name: "Memory Garden",
    desc: "Find a familiar little friend",
    icon: Brain,
    color: "#efdee8",
  },
  {
    name: "Bubble Pop",
    desc: "Let a little something go",
    icon: Circle,
    color: "#dcebf0",
  },
  {
    name: "Rain Melody",
    desc: "Make your own quiet song",
    icon: Music2,
    color: "#e0e5f1",
  },
  {
    name: "Little Maze",
    desc: "There’s no need to hurry",
    icon: Route,
    color: "#ece4d7",
  },
  {
    name: "Breathing Clouds",
    desc: "One gentle breath at a time",
    icon: Wind,
    color: "#dde9e3",
  },
];
export function MiniGames({
  onReward,
  onSound,
  initialGame = null,
}: {
  onReward: (amount: number) => void;
  onSound: (kind?: string) => void;
  initialGame?: string | null;
}) {
  const [selected, setSelected] = useState<string | null>(initialGame);
  const [complete, setComplete] = useState(false);
  const [round, setRound] = useState(0);
  const rewarded = useRef(false);
  function finish() {
    if (rewarded.current) return;
    rewarded.current = true;
    setComplete(true);
    onReward(15);
    onSound("letter");
  }
  function choose(name: string) {
    setSelected(name);
    setComplete(false);
    rewarded.current = false;
    setRound((r) => r + 1);
  }
  return (
    <>
      {!selected ? (
        <>
          <div className="section-heading">
            <span className="eyebrow">A LITTLE PLAY GOES A LONG WAY</span>
            <h2>Nothing to win. Just a little joy.</h2>
            <p>No timers. No scores to chase. Just you and a little wonder.</p>
          </div>
          <div className="games-grid">
            {games.map((g) => (
              <button
                key={g.name}
                className="game-card"
                onClick={() => choose(g.name)}
              >
                <span className="game-art" style={{ background: g.color }}>
                  <g.icon size={39} strokeWidth={1.2} />
                  <i>✧</i>
                </span>
                <strong>{g.name}</strong>
                <small>{g.desc}</small>
                <span className="game-reward">
                  <Droplets size={12} /> 15 Dewdrops
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            className="text-button back-button"
            onClick={() => setSelected(null)}
          >
            <ArrowLeft size={15} /> All little adventures
          </button>
          <div className="section-heading compact">
            <span className="eyebrow">TAKE YOUR TIME</span>
            <h2>{selected}</h2>
          </div>
          <div key={round}>
            {selected === "Star Catcher" || selected === "Bubble Pop" ? (
              <CatchGame
                kind={selected}
                onComplete={finish}
                onSound={onSound}
              />
            ) : selected === "Memory Garden" ? (
              <MemoryGame onComplete={finish} onSound={onSound} />
            ) : selected === "Cloud Puzzle" ? (
              <PuzzleGame onComplete={finish} />
            ) : selected === "Breathing Clouds" ? (
              <Breathing onComplete={finish} />
            ) : selected === "Flower Garden" ? (
              <FlowerGame onComplete={finish} onSound={onSound} />
            ) : selected === "Rain Melody" ? (
              <RainGame onComplete={finish} onSound={onSound} />
            ) : (
              <MazeGame onComplete={finish} />
            )}
          </div>
          {complete && (
            <div className="game-complete">
              <span>
                <Check size={18} /> A lovely little moment. +15{" "}
                <Droplets size={15} />
              </span>
              <button className="secondary" onClick={() => choose(selected)}>
                <RotateCcw size={14} /> Play again
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
function CatchGame({
  kind,
  onComplete,
  onSound,
}: {
  kind: string;
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [caught, setCaught] = useState<number[]>([]);
  const star = kind === "Star Catcher";
  const count = star ? 7 : 10;
  function catchOne(i: number) {
    if (caught.includes(i)) return;
    onSound(star ? "letter" : "water");
    setCaught((c) => [...c, i]);
    if (caught.length + 1 === count) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        {star
          ? "Gather the little stars as they drift by. Each one is a wish."
          : "Tap the bubbles. Imagine each one carrying a little worry away."}
      </p>
      <div className={`catch-field ${star ? "star-field" : "bubble-field"}`}>
        {Array.from(
          { length: count },
          (_, i) =>
            !caught.includes(i) && (
              <button
                key={i}
                className={star ? "catch-star" : "catch-bubble"}
                style={{
                  left: `${8 + ((i * 31) % 78)}%`,
                  top: star ? "-45px" : `${10 + ((i * 23) % 65)}%`,
                  animationDelay: `${i * -0.67}s`,
                  animationDuration: `${5 + (i % 3)}s`,
                }}
                onClick={() => catchOne(i)}
                aria-label={`${star ? "Catch star" : "Pop bubble"} ${i + 1}`}
              >
                {star ? "✦" : ""}
              </button>
            ),
        )}
        {caught.length === count && (
          <div className="field-done">
            {star ? "A pocketful of wishes." : "A little lighter."}
            <Sparkles size={34} />
          </div>
        )}
      </div>
      <p className="small-center">
        {caught.length} of {count} little{" "}
        {star ? "stars collected" : "bubbles released"}
      </p>
    </>
  );
}
const objects = ["✿", "☾", "✧", "☁", "♡", "☀"];
function MemoryGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [deck] = useState(() =>
    [...objects, ...objects]
      .map((v, i) => ({ v, id: i }))
      .sort(() => Math.random() - 0.5),
  );
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    if (deck[a].v === deck[b].v) {
      setMatched((m) => [...m, a, b]);
      setOpen([]);
      onSound("letter");
    } else {
      const t = setTimeout(() => setOpen([]), 1000);
      return () => clearTimeout(t);
    }
  }, [open, deck, onSound]);
  useEffect(() => {
    if (matched.length === 12) onComplete();
  }, [matched.length, onComplete]);
  return (
    <>
      <p className="game-instruction">
        Turn over two little tiles. Find the ones that belong together.
      </p>
      <div className="memory-grid">
        {deck.map((c, i) => (
          <button
            key={c.id}
            className={`memory-card ${open.includes(i) || matched.includes(i) ? "revealed" : ""} ${matched.includes(i) ? "matched" : ""}`}
            disabled={
              open.length === 2 || matched.includes(i) || open.includes(i)
            }
            onClick={() => setOpen((o) => [...o, i])}
            aria-label={
              open.includes(i) || matched.includes(i)
                ? c.v
                : `Turn over tile ${i + 1}`
            }
          >
            {open.includes(i) || matched.includes(i) ? c.v : "✧"}
          </button>
        ))}
      </div>
      <p className="small-center">{matched.length / 2} of 6 pairs together</p>
    </>
  );
}
function shuffledPuzzle() {
  let a = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let prev = -1;
  for (let k = 0; k < 32; k++) {
    const z = a.indexOf(0),
      opts = [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(
        (n) => n >= 0 && n < 9 && n !== prev,
      );
    const n = opts[Math.floor(Math.random() * opts.length)];
    [a[z], a[n]] = [a[n], a[z]];
    prev = z;
  }
  if (a.every((v, i) => v === (i + 1) % 9)) a = [1, 2, 3, 4, 5, 6, 7, 0, 8];
  return a;
}
function PuzzleGame({ onComplete }: { onComplete: () => void }) {
  const [tiles, setTiles] = useState(shuffledPuzzle);
  const [help, setHelp] = useState(false);
  const complete = tiles.every((v, i) => v === (i + 1) % 9);
  function move(i: number) {
    const z = tiles.indexOf(0);
    if (
      Math.abs(Math.floor(z / 3) - Math.floor(i / 3)) +
        Math.abs((z % 3) - (i % 3)) !==
      1
    )
      return;
    const next = [...tiles];
    [next[z], next[i]] = [next[i], next[z]];
    setTiles(next);
    if (next.every((v, j) => v === (j + 1) % 9)) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Slide a tile into the empty space. Put the cloud picture together, from
        1 to 8.
      </p>
      <div className="puzzle-grid">
        {tiles.map((n, i) => (
          <button
            key={n}
            disabled={n === 0 || complete}
            className={`puzzle-tile tile-${n}`}
            onClick={() => move(i)}
            aria-label={n ? `Move tile ${n}` : "Empty space"}
          >
            {n !== 0 && (
              <>
                <span>{["", "☁", "☀", "☁", "✿", "♡", "✿", "❀", "☁"][n]}</span>
                <small>{n}</small>
              </>
            )}
          </button>
        ))}
      </div>
      <button className="text-button centered" onClick={() => setHelp(!help)}>
        {help ? "Hide guide" : "A little guidance?"}
      </button>
      {help && (
        <p className="small-center">
          The finished picture reads 1–2–3, 4–5–6, 7–8–empty.
          <br />
          Start with the top row. There’s no rush.
        </p>
      )}
    </>
  );
}
function Breathing({ onComplete }: { onComplete: () => void }) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (seconds >= 30) {
      onComplete();
      setRunning(false);
    }
  }, [seconds, onComplete]);
  const phase = seconds % 10;
  return (
    <>
      <p className="game-instruction">
        Follow along if it feels comfortable. Or simply sit with Couv.
        <br />
        You can stop at any moment.
      </p>
      <div className={`breathing-scene ${running ? "running" : ""}`}>
        <div className="breath-ring" />
        <div className="breath-cloud">☁</div>
        <span>
          {!running
            ? seconds >= 30
              ? "A little more space."
              : "A moment of quiet."
            : phase < 4
              ? "Breathe in…"
              : "Breathe out…"}
        </span>
      </div>
      <button
        className="primary centered"
        onClick={() => {
          if (seconds >= 30) setSeconds(0);
          setRunning(!running);
        }}
      >
        <Wind size={17} />
        {running
          ? "Rest here"
          : seconds >= 30
            ? "Breathe again"
            : "Let’s breathe together"}
      </button>
      <p className="small-center">
        4 seconds in · 6 seconds out · three gentle breaths
      </p>
    </>
  );
}
function FlowerGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [plots, setPlots] = useState([0, 0, 0, 0, 0, 0]);
  function tend(i: number) {
    if (plots[i] >= 3) return;
    const next = plots.map((v, n) => (n === i ? v + 1 : v));
    setPlots(next);
    onSound("water");
    if (next.every((v) => v === 3)) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Tap a patch to plant a seed. A little water, a little care, a little
        bloom.
      </p>
      <div className="flower-game-grid">
        {plots.map((p, i) => (
          <button
            key={i}
            onClick={() => tend(i)}
            className={`flower-plot grown-${p}`}
            aria-label={`${["Plant seed", "Water sprout", "Help flower bloom", "Blooming flower"][p]} ${i + 1}`}
          >
            <span>{["·", "🌱", "🌷", "🌸"][p]}</span>
            <small>
              {
                [
                  "Plant a seed",
                  "A little water",
                  "One more sprinkle",
                  "Hello, little flower",
                ][p]
              }
            </small>
          </button>
        ))}
      </div>
      <p className="small-center">
        A tiny practice garden. Visit Garden to grow flowers in your world.
      </p>
    </>
  );
}
function RainGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [notes, setNotes] = useState(0);
  const ctx = useRef<AudioContext | null>(null);
  const [active, setActive] = useState(-1);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      if (ctx.current) void ctx.current.close();
      clearTimeout(timeout.current);
    },
    [],
  );
  function play(i: number) {
    onSound("water");
    setActive(i);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setActive(-1), 600);
    setNotes((n) => n + 1);
    if (notes === 7) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Tap the raindrops and make a tiny melody. Turn sound on to listen.
      </p>
      <div className="rain-pads">
        {["C", "D", "E", "G", "A"].map((n, i) => (
          <button
            key={n}
            className={`rain-pad ${active === i ? "playing" : ""}`}
            style={{ height: `${150 + [0, 35, 65, 20, 45][i]}px` }}
            onClick={() => {
              play(i);
              window.dispatchEvent(
                new CustomEvent("couv-note", {
                  detail: [261.63, 293.66, 329.63, 392, 440][i],
                }),
              );
            }}
            aria-label={`Play note ${n}`}
          >
            <Droplets size={28} strokeWidth={1.2} />
            <span>{n}</span>
          </button>
        ))}
      </div>
      <p className="small-center">
        {notes < 8
          ? `${notes} little notes in your song`
          : "Your forest has a melody of its own."}
      </p>
    </>
  );
}
const maze = [
  "1111111",
  "1000001",
  "1011101",
  "1000101",
  "1110101",
  "1000001",
  "1111111",
];
function MazeGame({ onComplete }: { onComplete: () => void }) {
  const [pos, setPos] = useState([1, 1]);
  const done = pos[0] === 5 && pos[1] === 5;
  function move(dx: number, dy: number) {
    if (done) return;
    const x = pos[0] + dx,
      y = pos[1] + dy;
    if (maze[y]?.[x] !== "0") return;
    setPos([x, y]);
    if (x === 5 && y === 5) onComplete();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const dirs: Record<string, number[]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      if (dirs[e.key]) {
        e.preventDefault();
        move(...(dirs[e.key] as [number, number]));
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <>
      <p className="game-instruction">
        Help Couv find the flower. Use the arrows below or your keyboard.
      </p>
      <div className="maze-grid">
        {maze.flatMap((row, y) =>
          row.split("").map((v, x) => (
            <div
              key={`${x}-${y}`}
              className={`maze-cell ${v === "1" ? "wall" : ""}`}
            >
              {x === pos[0] && y === pos[1]
                ? "☁"
                : x === 5 && y === 5
                  ? "✿"
                  : ""}
            </div>
          )),
        )}
      </div>
      <div className="maze-controls">
        <button
          className="icon-button"
          aria-label="Move left"
          onClick={() => move(-1, 0)}
        >
          <ArrowLeft />
        </button>
        <div>
          <button
            className="icon-button"
            aria-label="Move up"
            onClick={() => move(0, -1)}
          >
            <ArrowUp />
          </button>
          <button
            className="icon-button"
            aria-label="Move down"
            onClick={() => move(0, 1)}
          >
            <ArrowDown />
          </button>
        </div>
        <button
          className="icon-button"
          aria-label="Move right"
          onClick={() => move(1, 0)}
        >
          <ArrowRight />
        </button>
      </div>
    </>
  );
}
