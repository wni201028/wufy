import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Star,
  Sparkles,
  Puzzle,
  Moon,
  Leaf,
  Music2,
  Wind,
  Route,
  Circle,
  Droplets,
  RotateCcw,
  Play,
  Pause,
  Flower2,
  Check,
  VolumeX,
} from "lucide-react";
import {
  makeMaze,
  makePuzzle,
  puzzleNeighbors,
  puzzleSolved,
  shuffle,
  solvePuzzle,
} from "../game/activities";
export const games = [
  {
    id: "stars",
    name: "Penjaga Bintang",
    tag: "GESER & TANGKAP",
    description: "Antar cahaya menjadi sebuah rasi.",
    icon: Star,
    color: "#d9bc7a",
  },
  {
    id: "bubbles",
    name: "Riak Cahaya",
    tag: "LEPAS & MENGALIR",
    description: "Satu sentuhan. Banyak yang terlepas.",
    icon: Circle,
    color: "#73c9bb",
  },
  {
    id: "memory",
    name: "Rasi Kenangan",
    tag: "TEMUKAN PASANGAN",
    description: "Ada yang saling mengenali di gelap.",
    icon: Moon,
    color: "#91b5de",
  },
  {
    id: "maze",
    name: "Jejak Kunang-kunang",
    tag: "JELAJAHI HUTAN",
    description: "Jalan baru setiap kali kembali.",
    icon: Route,
    color: "#9fc582",
  },
  {
    id: "puzzle",
    name: "Potongan Langit",
    tag: "SUSUN PERLAHAN",
    description: "Sepotong demi sepotong, langit terbentuk.",
    icon: Puzzle,
    color: "#9eafc7",
  },
  {
    id: "garden",
    name: "Kebun Malam",
    tag: "TANAM & RAWAT",
    description: "Cahaya kecil yang tumbuh bersamamu.",
    icon: Leaf,
    color: "#83bda0",
  },
  {
    id: "rain",
    name: "Nada Hujan",
    tag: "CIPTAKAN MELODI",
    description: "Hujan yang berbunyi dengan caramu.",
    icon: Music2,
    color: "#7fb7cc",
  },
  {
    id: "breathing",
    name: "Napas Bersama",
    tag: "TANPA HARUS APA-APA",
    description: "Ikuti kalau nyaman. Berhenti kapan saja.",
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
  onReward,
  onSound,
  initialGame = null,
  still = false,
  muted = true,
  onGrow,
}: {
  onReward: (n: number) => void;
  onSound: (s?: string) => void;
  initialGame?: string | null;
  still?: boolean;
  muted?: boolean;
  onGrow: (color: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(initialGame),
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
    onReward(15);
    onSound("letter");
  }
  const game = games.find((g) => g.id === selected);
  return (
    <section className={`games-content ${game ? "is-playing" : ""}`}>
      {!game ? (
        <>
          <div className="section-heading">
            <span className="eyebrow">BUKAN SOAL MENANG</span>
            <h1>Ikuti rasa ingin main.</h1>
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
              Semua permainan
            </button>
            <span className="eyebrow">{game.tag}</span>
            <h1>{game.name}</h1>
            <span className="game-no-pressure">
              Tak ada yang perlu dikejar.
            </span>
          </div>
          <div key={round} className="game-session">
            {selected === "stars" ? (
              <StarGame onComplete={finish} onSound={onSound} still={still} />
            ) : selected === "bubbles" ? (
              <BubbleGame onComplete={finish} onSound={onSound} />
            ) : selected === "memory" ? (
              <MemoryGame onComplete={finish} onSound={onSound} />
            ) : selected === "maze" ? (
              <MazeGame onComplete={finish} onSound={onSound} />
            ) : selected === "puzzle" ? (
              <PuzzleGame onComplete={finish} onSound={onSound} />
            ) : selected === "garden" ? (
              <FlowerGame
                onComplete={finish}
                onSound={onSound}
                onGrow={onGrow}
              />
            ) : selected === "rain" ? (
              <RainGame onComplete={finish} muted={muted} />
            ) : (
              <Breathing onComplete={finish} />
            )}
          </div>
          {complete && (
            <div className="game-complete" role="status">
              <span>
                <Check size={15} />
                Satu momen untuk dirimu.<small>+15 embun</small>
              </span>
              <button className="secondary" onClick={() => choose(selected)}>
                <RotateCcw size={14} />
                {selected === "stars"
                  ? "Rasi berikutnya"
                  : selected === "maze"
                    ? "Hutan lain"
                    : "Main lagi"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      rr = i % 2 ? r * 0.25 : r;
    ctx.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function StarGame({
  onComplete,
  onSound,
  still,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
  still: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [caught, setCaught] = useState(0);
  const handlers = useRef({ onComplete, onSound });
  handlers.current = { onComplete, onSound };
  const state = useRef({
    x: 0.5,
    target: 0.5,
    stars: Array.from({ length: 9 }, (_, i) => ({
      x: 0.1 + Math.random() * 0.8,
      y: still ? 0.13 + (i % 3) * 0.18 : Math.random() * 0.65 - 0.3,
      speed: 0.07 + Math.random() * 0.06,
    })),
    particles: [] as { x: number; y: number; age: number }[],
    count: 0,
    done: false,
  });
  function collect(i: number) {
    const s = state.current;
    if (s.done) return;
    const star = s.stars[i];
    s.particles.push({ x: star.x, y: star.y, age: 0 });
    star.y = -0.1 - Math.random() * 0.5;
    star.x = 0.08 + Math.random() * 0.84;
    s.count++;
    setCaught(s.count);
    handlers.current.onSound("letter");
    if (s.count >= 8) {
      s.done = true;
      handlers.current.onComplete();
    }
  }
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      w = 1,
      h = 1;
    const resize = () => {
      const box = el.getBoundingClientRect();
      w = box.width;
      h = box.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    function render(now: number) {
      const dt = last ? Math.min((now - last) / 1000, 0.035) : 0;
      last = now;
      const s = state.current;
      ctx!.clearRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        ctx!.globalAlpha = 0.15 + (i % 4) * 0.1;
        ctx!.fillStyle = "#c3dad8";
        ctx!.beginPath();
        ctx!.arc(
          (((i * 137) % 997) / 997) * w,
          (((i * 79) % 431) / 431) * h,
          0.6 + (i % 2) * 0.6,
          0,
          Math.PI * 2,
        );
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      if (!s.done) {
        s.x += (s.target - s.x) * Math.min(1, dt * 12);
        s.stars.forEach((star, i) => {
          if (!still) {
            star.y += star.speed * dt;
            if (star.y > 0.99) {
              star.y = -0.08;
              star.x = 0.08 + Math.random() * 0.84;
            }
            if (
              star.y > 0.79 &&
              star.y < 0.91 &&
              Math.abs(star.x - s.x) < 0.095
            )
              collect(i);
          }
          drawStar(ctx!, star.x * w, star.y * h, 7 + (i % 3) * 2, "#e8cc83");
        });
        const x = s.x * w,
          y = h * 0.85;
        ctx!.fillStyle = "#dcece5";
        ctx!.shadowColor = "#7ed4c4";
        ctx!.shadowBlur = 25;
        ctx!.beginPath();
        ctx!.ellipse(x, y, 38, 23, 0, 0, Math.PI * 2);
        ctx!.ellipse(x - 22, y - 4, 18, 16, 0, 0, Math.PI * 2);
        ctx!.ellipse(x - 5, y - 15, 21, 18, 0, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.shadowBlur = 0;
        ctx!.fillStyle = "#24464d";
        ctx!.beginPath();
        ctx!.arc(x - 10, y, 2.3, 0, Math.PI * 2);
        ctx!.arc(x + 10, y, 2.3, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.strokeStyle = "#24464d";
        ctx!.beginPath();
        ctx!.arc(x, y + 4, 4, 0, Math.PI);
        ctx!.stroke();
      } else {
        const points = [
          [0.2, 0.6],
          [0.35, 0.32],
          [0.51, 0.45],
          [0.64, 0.2],
          [0.78, 0.38],
          [0.65, 0.69],
          [0.43, 0.7],
          [0.35, 0.32],
        ];
        ctx!.strokeStyle = "#669f9d";
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        points.forEach(([x, y], i) =>
          i ? ctx!.lineTo(x * w, y * h) : ctx!.moveTo(x * w, y * h),
        );
        ctx!.stroke();
        points.forEach(([x, y]) => drawStar(ctx!, x * w, y * h, 8, "#e7d6a0"));
      }
      s.particles = s.particles.filter((p) => p.age < 1);
      s.particles.forEach((p) => {
        p.age += dt;
        if (still) return;
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          ctx!.globalAlpha = 1 - p.age;
          drawStar(
            ctx!,
            p.x * w + Math.sin(a) * p.age * 45,
            p.y * h + Math.cos(a) * p.age * 45,
            2,
            "#a9debc",
          );
        }
      });
      ctx!.globalAlpha = 1;
      frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [still]);
  function pointer(e: PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    state.current.target = Math.max(0.06, Math.min(0.94, x));
    if (e.type === "pointerdown") {
      const i = state.current.stars.findIndex(
        (star) =>
          Math.hypot((star.x - x) * r.width, (star.y - y) * r.height) < 30,
      );
      if (i >= 0) collect(i);
    }
  }
  return (
    <>
      <p className="game-instruction">
        {still
          ? "Sentuh bintang untuk membentuk rasi."
          : "Geser Couv untuk menangkap bintang. Boleh juga disentuh."}
      </p>
      <div className="star-stage">
        <canvas
          ref={canvas}
          aria-label="Langit bintang. Geser atau gunakan panah kiri dan kanan untuk menggerakkan Couv."
          tabIndex={0}
          onPointerMove={pointer}
          onPointerDown={pointer}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              state.current.target = Math.max(
                0.06,
                Math.min(
                  0.94,
                  state.current.target + (e.key === "ArrowLeft" ? -0.09 : 0.09),
                ),
              );
            }
          }}
        />
        {still && !state.current.done && (
          <div className="accessible-stars">
            {Array.from({ length: 8 - caught }, (_, i) => (
              <button
                key={`${caught}-${i}`}
                aria-label={`Tangkap bintang ${i + 1}`}
                style={{
                  left: `${15 + ((i * 23) % 70)}%`,
                  top: `${17 + ((i * 17) % 50)}%`,
                }}
                onClick={() => collect(i % 9)}
              >
                <Star size={22} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="game-progress">
        <Star size={13} />
        {caught} / 8{" "}
        <span>{caught === 8 ? "Rasi milikmu." : "Cahaya yang terkumpul"}</span>
      </div>
    </>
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
const memoryIcons = [
  Moon,
  Star,
  Leaf,
  Droplets,
  Wind,
  Flower2,
  Sparkles,
  Circle,
];
function MemoryGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [pairs, setPairs] = useState(6),
    [deck, setDeck] = useState(() =>
      shuffle([...Array(6).keys(), ...Array(6).keys()]),
    ),
    [open, setOpen] = useState<number[]>([]),
    [matched, setMatched] = useState<number[]>([]);
  const callbacks = useRef({ onComplete, onSound });
  callbacks.current = { onComplete, onSound };
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    if (deck[a] === deck[b]) {
      setMatched((m) => {
        const next = [...m, a, b];
        return next;
      });
      setOpen([]);
      callbacks.current.onSound("letter");
    } else {
      const id = setTimeout(() => setOpen([]), 900);
      return () => clearTimeout(id);
    }
  }, [open, deck]);
  useEffect(() => {
    if (matched.length === deck.length) callbacks.current.onComplete();
  }, [matched, deck.length]);
  function restart(n: number) {
    setPairs(n);
    setDeck(shuffle([...Array(n).keys(), ...Array(n).keys()]));
    setOpen([]);
    setMatched([]);
  }
  return (
    <>
      <div className="game-options">
        {[4, 6, 8].map((n) => (
          <button
            key={n}
            disabled={matched.length === deck.length}
            className={pairs === n ? "active" : ""}
            onClick={() => restart(n)}
          >
            {n} pasang
          </button>
        ))}
      </div>
      <p className="game-instruction">
        Balik dua keping. Cari yang saling mengenali.
      </p>
      <div className={`memory-grid pairs-${pairs}`}>
        {deck.map((symbol, i) => {
          const visible = open.includes(i) || matched.includes(i),
            Icon = memoryIcons[symbol];
          return (
            <button
              key={i}
              className={`memory-card ${visible ? "revealed" : ""} ${matched.includes(i) ? "matched" : ""}`}
              disabled={open.length === 2 || visible}
              aria-label={
                visible ? `Simbol ${symbol + 1}` : `Balik keping ${i + 1}`
              }
              onClick={() => setOpen((o) => [...o, i])}
            >
              {visible ? <Icon size={29} strokeWidth={1.3} /> : <span>✧</span>}
              {matched.includes(i) && <i />}
            </button>
          );
        })}
      </div>
      <div className="game-progress">
        <Moon size={13} />
        {matched.length / 2} / {pairs}
        <span>Pasangan ditemukan</span>
      </div>
    </>
  );
}
function PuzzleGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [tiles, setTiles] = useState(makePuzzle),
    [guide, setGuide] = useState(false),
    [hint, setHint] = useState<number | null>(null);
  const solved = puzzleSolved(tiles);
  function move(i: number) {
    const z = tiles.indexOf(0);
    if (solved || !puzzleNeighbors(z).includes(i)) return;
    const a = [...tiles];
    [a[z], a[i]] = [a[i], a[z]];
    setTiles(a);
    setHint(null);
    onSound("water");
    if (puzzleSolved(a)) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Geser keping ke ruang kosong. Susun kembali langitnya.
      </p>
      <div className="puzzle-layout">
        <div className="puzzle-grid">
          {tiles.map((n, i) => (
            <button
              key={n}
              className={`puzzle-tile tile-${n} ${hint === i ? "hinted" : ""}`}
              disabled={n === 0 || solved}
              style={
                n
                  ? {
                      backgroundImage: "url(/sky-puzzle.svg)",
                      backgroundSize: "300% 300%",
                      backgroundPosition: `${((n - 1) % 3) * 50}% ${Math.floor((n - 1) / 3) * 50}%`,
                    }
                  : {}
              }
              aria-label={n ? `Geser keping ${n}` : "Ruang kosong"}
              onClick={() => move(i)}
            >
              {n > 0 && <small>{n}</small>}
            </button>
          ))}
        </div>
        {guide && (
          <img
            className="puzzle-guide"
            src="/sky-puzzle.svg"
            alt="Pola langit yang sudah tersusun"
          />
        )}
      </div>
      <div className="game-tools">
        <button className="secondary" onClick={() => setGuide(!guide)}>
          <Puzzle size={14} />
          {guide ? "Sembunyikan pola" : "Lihat pola"}
        </button>
        <button
          className="text-button"
          disabled={solved}
          onClick={() => {
            const solution = solvePuzzle(tiles);
            setHint(solution[0] ?? null);
          }}
        >
          <Sparkles size={14} />
          Petunjuk satu langkah
        </button>
      </div>
    </>
  );
}
function MazeGame({
  onComplete,
  onSound,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
}) {
  const [size, setSize] = useState(9),
    [maze, setMaze] = useState(() => makeMaze(9)),
    [pos, setPos] = useState([1, 1]),
    [trail, setTrail] = useState<string[]>(["1,1"]);
  const current = useRef({ pos, maze, done: false });
  const done = pos[0] === size - 2 && pos[1] === size - 2;
  current.current = { pos, maze, done };
  const handler = useRef({ onComplete, onSound });
  handler.current = { onComplete, onSound };
  const start = useRef<[number, number] | null>(null);
  function move(dx: number, dy: number) {
    const s = current.current;
    if (s.done) return;
    const [x, y] = [s.pos[0] + dx, s.pos[1] + dy];
    if (s.maze[y]?.[x] !== 0) return;
    current.current.pos = [x, y];
    setPos([x, y]);
    setTrail((t) => (t.includes(`${x},${y}`) ? t : [...t, `${x},${y}`]));
    handler.current.onSound("water");
    if (x === s.maze.length - 2 && y === s.maze.length - 2)
      handler.current.onComplete();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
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
  }, []);
  function restart(n: number) {
    setSize(n);
    setMaze(makeMaze(n));
    setPos([1, 1]);
    setTrail(["1,1"]);
  }
  return (
    <>
      <div className="game-options">
        {[7, 9].map((n) => (
          <button
            key={n}
            className={size === n ? "active" : ""}
            disabled={done}
            onClick={() => restart(n)}
          >
            {n === 7 ? "Jalur pendek" : "Sedikit menjelajah"}
          </button>
        ))}
      </div>
      <p className="game-instruction">
        Ikuti cahaya. Gunakan panah, usap layar, atau sentuh petak di dekat
        Couv.
      </p>
      <div
        className="maze-grid"
        style={{ gridTemplateColumns: `repeat(${size},1fr)` }}
        onPointerDown={(e) => {
          start.current = [e.clientX, e.clientY];
        }}
        onPointerMove={(e) => {
          if (!start.current || !e.buttons) return;
          const dx = e.clientX - start.current[0],
            dy = e.clientY - start.current[1];
          if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
            move(
              Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0,
              Math.abs(dy) >= Math.abs(dx) ? Math.sign(dy) : 0,
            );
            start.current = [e.clientX, e.clientY];
          }
        }}
        onPointerUp={() => (start.current = null)}
        onPointerCancel={() => (start.current = null)}
      >
        {maze.flatMap((row, y) =>
          row.map((wall, x) => (
            <button
              key={`${x}-${y}`}
              disabled={!!wall}
              className={`maze-cell ${wall ? "wall" : ""} ${trail.includes(`${x},${y}`) ? "visited" : ""}`}
              aria-label={wall ? "Pepohonan" : `Jalur ${x},${y}`}
              tabIndex={wall ? -1 : 0}
              onClick={() => {
                const dx = x - pos[0],
                  dy = y - pos[1];
                if (Math.abs(dx) + Math.abs(dy) === 1) move(dx, dy);
              }}
            >
              {x === pos[0] && y === pos[1] ? (
                <CloudGlyph />
              ) : x === size - 2 && y === size - 2 ? (
                <span className="maze-goal">✦</span>
              ) : trail.includes(`${x},${y}`) ? (
                <i />
              ) : null}
            </button>
          )),
        )}
      </div>
      <div className="maze-controls">
        {[
          { n: "kiri", x: -1, y: 0, I: ArrowLeft },
          { n: "atas", x: 0, y: -1, I: ArrowUp },
          { n: "bawah", x: 0, y: 1, I: ArrowDown },
          { n: "kanan", x: 1, y: 0, I: ArrowRight },
        ].map(({ n, x, y, I }) => (
          <button
            key={n}
            className="icon-button"
            aria-label={`Gerak ${n}`}
            onClick={() => move(x, y)}
          >
            <I size={20} />
          </button>
        ))}
      </div>
    </>
  );
}
function FlowerGame({
  onComplete,
  onSound,
  onGrow,
}: {
  onComplete: () => void;
  onSound: (s?: string) => void;
  onGrow: (c: string) => void;
}) {
  const [plots, setPlots] = useState<{ stage: number; species: number }[]>(() =>
      Array.from({ length: 12 }, () => ({ stage: 0, species: 0 })),
    ),
    [species, setSpecies] = useState(0),
    [tool, setTool] = useState("seed");
  const colors = ["#7ed6be", "#d9c27d", "#8ab8d9"];
  const plotsRef = useRef(plots);
  plotsRef.current = plots;
  function tend(i: number) {
    const old = plotsRef.current[i];
    if (
      (tool === "seed" && old.stage !== 0) ||
      (tool === "water" && (old.stage === 0 || old.stage === 3))
    )
      return;
    const next = plotsRef.current.map((p, n) =>
      i === n
        ? {
            stage: tool === "seed" ? 1 : p.stage + 1,
            species: tool === "seed" ? species : p.species,
          }
        : p,
    );
    plotsRef.current = next;
    setPlots(next);
    onSound("water");
    if (next[i].stage === 3) onGrow(colors[next[i].species]);
    if (next.filter((p) => p.stage === 3).length >= 6) onComplete();
  }
  return (
    <>
      <p className="game-instruction">
        Tanam beberapa benih. Pilih air, lalu sapukan untuk merawatnya.
      </p>
      <div className="garden-tools">
        <div className="game-options">
          <button
            className={tool === "seed" ? "active" : ""}
            onClick={() => setTool("seed")}
          >
            <Leaf size={14} />
            Benih
          </button>
          <button
            className={tool === "water" ? "active" : ""}
            onClick={() => setTool("water")}
          >
            <Droplets size={14} />
            Air
          </button>
        </div>
        <div className="species-choices">
          {colors.map((c, i) => (
            <button
              key={c}
              aria-label={["Benih embun", "Benih lentera", "Benih langit"][i]}
              aria-pressed={species === i}
              className={species === i ? "selected" : ""}
              style={{ color: c }}
              onClick={() => {
                setSpecies(i);
                setTool("seed");
              }}
            >
              <Flower2 size={21} />
            </button>
          ))}
        </div>
      </div>
      <div className="flower-game-grid">
        {plots.map((p, i) => (
          <button
            key={i}
            className={`flower-plot grown-${p.stage}`}
            aria-label={`${p.stage === 0 ? "Tanam" : p.stage === 3 ? "Bunga mekar" : "Rawat tanaman"} ${i + 1}`}
            style={{ "--flower-color": colors[p.species] } as CSSProperties}
            onClick={() => tend(i)}
            onPointerEnter={(e) => {
              if (e.buttons === 1) tend(i);
            }}
          >
            {p.stage === 0 ? (
              <span className="empty-soil">+</span>
            ) : (
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d={`M50 88V${p.stage === 1 ? 68 : 35}`}
                  stroke="#6a9c77"
                  strokeWidth="2"
                  fill="none"
                />
                {p.stage > 1 && (
                  <>
                    <ellipse
                      cx="41"
                      cy="64"
                      rx="11"
                      ry="4"
                      fill="#53896a"
                      transform="rotate(30 41 64)"
                    />
                    <ellipse
                      cx="58"
                      cy="52"
                      rx="10"
                      ry="4"
                      fill="#709b6c"
                      transform="rotate(-35 58 52)"
                    />
                  </>
                )}
                {p.stage === 1 ? (
                  <ellipse cx="50" cy="68" rx="5" ry="3" fill="#89ad7a" />
                ) : p.stage === 2 ? (
                  <ellipse
                    cx="50"
                    cy="35"
                    rx="5"
                    ry="8"
                    fill={colors[p.species]}
                  />
                ) : (
                  <g fill={colors[p.species]}>
                    {Array.from({ length: p.species === 1 ? 8 : 5 }, (_, n) => (
                      <ellipse
                        key={n}
                        cx="50"
                        cy="27"
                        rx={p.species === 2 ? 5 : 6}
                        ry="13"
                        transform={`rotate(${(n * 360) / (p.species === 1 ? 8 : 5)} 50 38)`}
                      />
                    ))}
                    <circle cx="50" cy="38" r="5" fill="#e6d798" />
                  </g>
                )}
              </svg>
            )}
            {p.stage === 3 && (
              <span className="bloom-fireflies">
                <i />
                <i />
                <i />
              </span>
            )}
          </button>
        ))}
      </div>
      <p className="small-center">
        Bunga yang mekar juga tumbuh di hutanmu. Tidak akan layu.
      </p>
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
        Buat melodimu sendiri.{" "}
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
