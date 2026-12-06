import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Cloud,
  Home,
  Heart,
  Mail,
  Gamepad2,
  Sprout,
  UserRound,
  Wind,
  Volume2,
  VolumeX,
  Droplets,
  Sun,
  Moon,
  ChevronRight,
  Sparkles,
  Hand,
  Cookie,
  X,
  ArrowUpRight,
  Gift,
  Leaf,
  Check,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import {
  loadSave,
  initialSave,
  moods,
  makeLetter,
  localDate,
  type Save,
  type Page,
  type Mood,
} from "./game/logic";
import { useAndroidBack } from "./components/useAndroidBack";
import { useDialogFocus } from "./components/useDialogFocus";
import { useAudio } from "./components/AudioManager";
import { EmotionSystem } from "./components/EmotionSystem";
import {
  AffirmationLetter,
  OrigamiCollection,
  Origami,
} from "./components/AffirmationLetter";
import { MiniGames } from "./components/MiniGames";
import { Garden } from "./components/Garden";
import { Profile } from "./components/Profile";
import { storeVoice, deleteVoices } from "./game/voice";
const ForestWorld = lazy(() => import("./components/ForestWorld"));
const nav: { page: Page; label: string; icon: typeof Home }[] = [
  { page: "Home", label: "My world", icon: Home },
  { page: "Feelings", label: "Feelings", icon: Heart },
  { page: "Letters", label: "Letters", icon: Mail },
  { page: "Play", label: "Little games", icon: Gamepad2 },
  { page: "Garden", label: "Garden", icon: Sprout },
  { page: "Profile", label: "My space", icon: UserRound },
];
export default function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const [page, setPage] = useState<Page>("Home");
  const [requestedGame, setRequestedGame] = useState<string | null>(null);
  const [pendingMood, setPendingMood] = useState<Mood>(save.mood);
  const [action, setAction] = useState("");
  const [toast, setToast] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [snacks, setSnacks] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [preview, setPreview] = useState<{
    accessory: string | null;
    theme: string | null;
  }>({ accessory: null, theme: null });
  const [petCount, setPetCount] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const actionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const audio = useAudio(save.preferences);
  useAndroidBack(() => {
    if (activeLetter) {
      setActiveLetter(null);
      return true;
    }
    if (snacks) {
      setSnacks(false);
      return true;
    }
    if (page !== "Home") {
      setPage("Home");
      return true;
    }
    return false;
  });
  useEffect(() => {
    try {
      localStorage.setItem("couv-save", JSON.stringify(save));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [save]);
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      clearTimeout(actionTimer.current);
    },
    [],
  );
  function notify(message: string) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4200);
  }
  function interact(kind: string) {
    audio.chime(kind);
    setAction(kind);
    clearTimeout(actionTimer.current);
    actionTimer.current = setTimeout(() => setAction(""), 6500);
    if (kind === "pet") {
      setPetCount((n) => n + 1);
      notify(
        `${save.name} leans into your hand. A little love, right back to you.`,
      );
    } else if (kind === "rest")
      notify("Nothing to do. Nowhere to be. Let’s just rest together.");
    else if (kind === "hug")
      notify("A soft little cloud hug. You don’t have to say anything.");
  }
  function navigate(p: Page) {
    if (p === "Play") setRequestedGame(null);
    audio.chime("click");
    setPage(p);
    setSnacks(false);
  }
  async function checkin(mood: Mood, note: string, voice?: Blob) {
    const id = crypto.randomUUID();
    if (voice) await storeVoice(id, voice);
    const letter = makeLetter(mood, note, save.name);
    setSave((s) => ({
      ...s,
      mood,
      entries: [
        ...s.entries,
        { id, date: localDate(), mood, note, voiceId: voice ? id : undefined },
      ],
      letters: [...s.letters, letter],
    }));
    setActiveLetter(letter.id);
    setPage("Home");
    setAction(mood === "Sad" || mood === "Lonely" ? "hug" : "");
    audio.chime("letter");
  }
  function prefs(p: Partial<Save["preferences"]>) {
    if (p.mute === false) audio.start();
    setSave((s) => ({ ...s, preferences: { ...s.preferences, ...p } }));
  }
  function feed(name: string) {
    if (save.dewdrops < 3) {
      notify(
        "A free cloud hug is always here. Play a little game to gather more Dewdrops.",
      );
      return;
    }
    setSave((s) => ({ ...s, dewdrops: s.dewdrops - 3 }));
    setSnacks(false);
    interact("feed");
    notify(
      `${save.name} loved the ${name.toLowerCase()}. A very happy little cloud!`,
    );
  }
  function reward(n: number) {
    setSave((s) => ({ ...s, dewdrops: s.dewdrops + n }));
    notify(`A little gift for your little adventure. +${n} Dewdrops`);
  }
  function gift() {
    if (save.lastGift === localDate()) {
      notify("Today’s little gift is already tucked into your pocket.");
      return;
    }
    setSave((s) => ({
      ...s,
      lastGift: localDate(),
      dewdrops: s.dewdrops + 20,
    }));
    audio.chime("letter");
    notify(
      "A little welcome-back gift. +20 Dewdrops. No streaks. No catching up.",
    );
  }
  const currentMood = moods.find((m) => m.name === save.mood)!;
  const letter = save.letters.find((l) => l.id === activeLetter);
  const lastLetter = save.letters.at(-1);
  const night =
    save.mood === "Tired" || (preview.theme || save.theme) === "Moonlight";
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? "A gentle morning"
      : hour < 18
        ? "A lovely little afternoon"
        : "A quiet little evening";
  return (
    <div
      className={`app ${night ? "night" : ""} ${save.preferences.reducedMotion ? "reduced-motion" : ""}`}
    >
      <header className="topbar">
        <button
          className="brand"
          onClick={() => navigate("Home")}
          aria-label="Couv home"
        >
          <span className="brand-cloud">
            <Cloud size={28} strokeWidth={1.4} />
            <i>••</i>
          </span>
          <span>
            couv<span className="brand-dot">.</span>
          </span>
        </button>
        <div className="brand-tagline">
          a little cloud, a safe little world.
        </div>
        <div className="topbar-actions">
          <span
            className={`local-status ${storageError ? "storage-warning" : ""}`}
          >
            <span />
            {storageError ? "Not saved" : "Locally loved"}
          </span>
          <button
            className="dewdrop-pill"
            onClick={() => {
              navigate("Garden");
            }}
            aria-label={`${save.dewdrops} Dewdrops. Open garden`}
          >
            <Droplets size={17} />
            <strong>{save.dewdrops}</strong>
            <span>Dewdrops</span>
          </button>
          <button
            className="sound-button"
            onClick={() => {
              audio.start();
              prefs({ mute: !save.preferences.mute });
            }}
            aria-label={
              save.preferences.mute ? "Turn sound on" : "Mute all sound"
            }
            title={
              save.preferences.mute ? "Sound off — tap to listen" : "Sound on"
            }
          >
            {save.preferences.mute ? (
              <VolumeX size={19} />
            ) : (
              <Volume2 size={19} />
            )}
          </button>
        </div>
      </header>
      <main className="world-screen">
        <div className="scene-wash" />
        <div className="distant-leaf leaf-left" />
        <div className="distant-leaf leaf-right" />
        <div className="world-intro">
          <span className="eyebrow">
            <span className="tiny-sparkle">✧</span> YOUR OWN LITTLE SANCTUARY
          </span>
          <h1>
            Take a breath.
            <br />
            You’re home<span>.</span>
          </h1>
          <p>
            The world can wait a little.
            <br />
            This moment is just for you.
          </p>
          <div className="intro-flourish">
            <span /> <Leaf size={15} strokeWidth={1.2} /> <span />
          </div>
        </div>
        <div className="world-weather">
          <span className="weather-icon">
            {night ? (
              <Moon size={21} strokeWidth={1.2} />
            ) : save.mood === "Sad" ? (
              <Droplets size={21} strokeWidth={1.2} />
            ) : (
              <Sun size={23} strokeWidth={1.2} />
            )}
          </span>
          <div>
            <span>{greeting}</span>
            <strong>{night ? "Sleepy twilight" : currentMood.weather}</strong>
          </div>
          <span className="weather-dot" />
        </div>
        <div
          className="forest-scene"
          aria-label={`An enchanted 3D forest. ${save.name} is feeling ${save.mood.toLowerCase()}.`}
        >
          <Suspense
            fallback={
              <div className="forest-loading">
                <Cloud size={45} />
                <span>A little world is waking up…</span>
              </div>
            }
          >
            <ForestWorld
              mood={save.mood}
              action={action}
              onPet={() => interact("pet")}
              accessory={preview.accessory || save.accessory}
              theme={preview.theme || save.theme}
              lowQuality={save.preferences.quality}
              still={save.preferences.reducedMotion}
              flowers={save.flowers}
              fallback={save.preferences.fallback}
            />
          </Suspense>
        </div>
        <div className="couv-bubble" key={`${save.mood}-${action}`}>
          <span>
            {action === "pet"
              ? "That feels like a little sunshine. ♡"
              : action === "rest"
                ? "We can do nothing, together."
                : action === "feed"
                  ? "Mmm… a little bite of happiness!"
                  : action === "hug"
                    ? "Come a little closer. I’m here."
                    : save.mood === "Sad"
                      ? "I’ll sit with you through the rain."
                      : save.mood === "Angry"
                        ? "Every cloud is welcome here."
                        : save.mood === "Anxious"
                          ? "One little breath at a time."
                          : `Hi, I’m ${save.name}. I’m happy you’re here.`}
          </span>
          {save.mood === "Anxious" && !action && (
            <button
              className="bubble-action"
              onClick={() => {
                setRequestedGame("Breathing Clouds");
                setPage("Play");
              }}
            >
              <Wind size={13} /> Breathe with me?
            </button>
          )}
          {save.mood === "Tired" && !action && (
            <button className="bubble-action" onClick={() => interact("rest")}>
              <Moon size={13} /> Rest together?
            </button>
          )}
          {save.mood === "Lonely" && !action && (
            <button className="bubble-action" onClick={() => interact("hug")}>
              <Heart size={13} /> A little cloud hug?
            </button>
          )}
          <i />
        </div>
        {petCount > 0 && (
          <div className="pet-hearts" key={petCount}>
            <span>♡</span>
            <span>♡</span>
            <span>♡</span>
          </div>
        )}
        <div className="cloud-name">
          <span className="online-dot" />
          {save.name}
          <span>your little cloud</span>
        </div>
        <aside className="checkin-card">
          <div className="card-heading">
            <span className="eyebrow">A MOMENT FOR YOU</span>
            <Heart size={17} strokeWidth={1.4} />
          </div>
          <h2>How’s your heart?</h2>
          <p>
            Whatever you’re feeling,
            <br />
            there’s room for it here.
          </p>
          <div className="quick-moods">
            {(["Happy", "Calm", "Tired", "Sad"] as Mood[]).map((m) => {
              const item = moods.find((v) => v.name === m)!;
              return (
                <button
                  key={m}
                  onClick={() => {
                    setPendingMood(m);
                    navigate("Feelings");
                  }}
                  aria-label={`I'm feeling ${m.toLowerCase()}`}
                >
                  <span style={{ background: item.color }}>{item.icon}</span>
                  <small>{m}</small>
                </button>
              );
            })}
          </div>
          <button
            className="checkin-link"
            onClick={() => {
              setPendingMood(save.mood);
              navigate("Feelings");
            }}
          >
            Let’s check in <ArrowUpRight size={17} />
          </button>
          <span className="card-footnote">No perfect words needed.</span>
        </aside>
        <button className="daily-gift" onClick={gift}>
          <span className="gift-icon">
            {save.lastGift === localDate() ? (
              <Check size={20} />
            ) : (
              <Gift size={20} strokeWidth={1.4} />
            )}
          </span>
          <span>
            {save.lastGift === localDate()
              ? "A little gift, collected"
              : "A little gift for today"}
            <small>
              {save.lastGift === localDate()
                ? "Come as you are, always."
                : "+20 Dewdrops. Just for being here."}
            </small>
          </span>
          <ChevronRight size={15} />
        </button>
        <button
          className="letter-invite"
          onClick={() =>
            lastLetter ? setActiveLetter(lastLetter.id) : navigate("Feelings")
          }
        >
          <div className="letter-invite-art">
            <Origami style={lastLetter?.style || "Butterfly"} />
            <i>✧</i>
          </div>
          <span className="eyebrow">A LITTLE MAGIC, JUST FOR YOU</span>
          <h3>
            {lastLetter
              ? "A kindness to come back to."
              : "Some feelings become wings."}
          </h3>
          <p>
            {lastLetter
              ? "Your words of comfort are always here."
              : "Share a feeling. Receive a letter.\nKeep a little piece of kindness."}
          </p>
          <span className="letter-invite-link">
            {lastLetter ? "Read your letter" : "Discover your first letter"}
            <ArrowRight size={15} />
          </span>
        </button>
        <div className="interaction-dock">
          <button onClick={() => interact("pet")}>
            <Hand size={19} strokeWidth={1.5} />
            <span>Pet</span>
            <kbd>P</kbd>
          </button>
          <span className="dock-divider" />
          <div className="snack-wrapper">
            <button onClick={() => setSnacks(!snacks)} aria-expanded={snacks}>
              <Cookie size={19} strokeWidth={1.5} />
              <span>Feed</span>
            </button>
            {snacks && (
              <div className="snack-menu">
                <span className="eyebrow">
                  A LITTLE TREAT · 3 <Droplets size={10} />
                </span>
                {["Moonberry", "Cloud cookie", "Starlight tea"].map((s, i) => (
                  <button key={s} onClick={() => feed(s)}>
                    <span>{["🫐", "🍪", "🍵"][i]}</span>
                    {s}
                    <ChevronRight size={13} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="dock-divider" />
          <button
            className={action === "rest" ? "resting" : ""}
            onClick={() => interact("rest")}
          >
            <Moon size={19} strokeWidth={1.5} />
            <span>Rest</span>
          </button>
          <span className="dock-divider" />
          <button
            onClick={() => interact("hug")}
            aria-label="A little cloud hug"
          >
            <Heart size={19} strokeWidth={1.5} />
          </button>
        </div>
        <div className="world-footer">
          <span>
            <ShieldCheck size={12} /> A safe space to simply be.
          </span>
          <span>
            Made of small moments & a little magic <Sparkles size={12} />
          </span>
        </div>
      </main>
      {(preview.accessory || preview.theme) && page === "Home" && (
        <div className="world-preview">
          <EyeIcon />
          Previewing {preview.accessory || preview.theme}
          <button
            className="text-button"
            onClick={() => setPreview({ accessory: null, theme: null })}
          >
            <RotateCcw size={13} /> Undo
          </button>
        </div>
      )}
      {page !== "Home" && !letter && (
        <Panel title={page} onClose={() => navigate("Home")}>
          <>
            {page === "Feelings" && (
              <EmotionSystem
                key={pendingMood}
                name={save.name}
                current={pendingMood}
                entries={save.entries}
                onSubmit={checkin}
              />
            )}{" "}
            {page === "Letters" && (
              <OrigamiCollection
                letters={save.letters}
                onOpen={setActiveLetter}
                onCheckin={() => navigate("Feelings")}
              />
            )}{" "}
            {page === "Play" && (
              <MiniGames
                initialGame={requestedGame}
                onReward={reward}
                onSound={audio.chime}
              />
            )}{" "}
            {page === "Garden" && (
              <Garden
                save={save}
                onPreview={(kind, name) =>
                  setPreview({
                    accessory: kind === "accessory" ? name : null,
                    theme: kind === "theme" ? name : null,
                  })
                }
                onPlant={(color) => {
                  if (save.flowers.length >= 15 || save.dewdrops < 10) return;
                  setSave((s) => ({
                    ...s,
                    dewdrops: s.dewdrops - 10,
                    flowers: [
                      ...s.flowers,
                      { id: crypto.randomUUID(), color, grown: false },
                    ],
                  }));
                  audio.chime("water");
                  notify("A little seed has found a home beside Couv.");
                }}
                onWater={() => {
                  setSave((s) => ({
                    ...s,
                    flowers: s.flowers.map((f) => ({ ...f, grown: true })),
                  }));
                  audio.chime("water");
                  notify(
                    "A little care goes a long way. Your flowers are blooming!",
                  );
                }}
                onCustomize={(kind, name, cost) => {
                  if (save.dewdrops < cost) return;
                  setSave((s) => ({
                    ...s,
                    [kind]: name,
                    dewdrops: s.dewdrops - cost,
                    owned: s.owned.includes(name)
                      ? s.owned
                      : [...s.owned, name],
                  }));
                  notify("A little more you. Your world has been updated.");
                }}
              />
            )}{" "}
            {page === "Profile" && (
              <Profile
                save={save}
                storageError={storageError}
                onName={(name) => setSave((s) => ({ ...s, name }))}
                onPrefs={prefs}
                onDelete={async () => {
                  const { Capacitor } = await import("@capacitor/core");
                  if (Capacitor.isNativePlatform()) {
                    const { clearNativeExports } =
                      await import("./game/nativeExport");
                    await clearNativeExports();
                  }
                  await deleteVoices();
                  localStorage.removeItem("couv-save");
                  setSave(structuredClone(initialSave));
                  setPage("Home");
                  setPendingMood("Calm");
                  setActiveLetter(null);
                  setPreview({ accessory: null, theme: null });
                  notify("A fresh little beginning. Welcome home.");
                }}
              />
            )}
          </>
        </Panel>
      )}
      <nav className="bottom-nav" aria-label="Your little world">
        {nav.map(({ page: p, label, icon: Icon }) => (
          <button
            className={page === p ? "active" : ""}
            key={p}
            onClick={() => navigate(p)}
            aria-current={page === p ? "page" : undefined}
          >
            <span className="nav-icon">
              <Icon size={21} strokeWidth={1.6} />
              {p === "Letters" && save.letters.some((l) => !l.folded) && <i />}
            </span>
            <span>{label}</span>
            {page === p && <i className="nav-active-dot" />}
          </button>
        ))}
      </nav>
      {toast && (
        <div className="toast" role="status">
          <Heart size={16} />
          <span>{toast}</span>
          <button aria-label="Dismiss message" onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {letter && (
        <AffirmationLetter
          key={letter.id}
          letter={letter}
          name={save.name}
          onClose={() => {
            setActiveLetter(null);
            setAction("");
          }}
          onFavorite={() =>
            setSave((s) => ({
              ...s,
              letters: s.letters.map((l) =>
                l.id === letter.id ? { ...l, favorite: !l.favorite } : l,
              ),
            }))
          }
          onFold={() => {
            setSave((s) => ({
              ...s,
              letters: s.letters.map((l) =>
                l.id === letter.id ? { ...l, folded: true } : l,
              ),
              mood: s.mood === "Angry" ? "Calm" : s.mood,
            }));
            audio.chime("letter");
          }}
        />
      )}
      <KeyboardPet
        enabled={page === "Home" && !activeLetter}
        onPet={() => interact("pet")}
      />
    </div>
  );
}
function EyeIcon() {
  return <Sparkles size={14} />;
}
function KeyboardPet({
  enabled,
  onPet,
}: {
  enabled: boolean;
  onPet: () => void;
}) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        enabled &&
        e.key.toLowerCase() === "p" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      )
        onPet();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [enabled, onPet]);
  return null;
}
function Panel({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useDialogFocus(onClose);
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <div
        className="content-panel"
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-top">
          <span>
            <Cloud size={17} /> YOUR LITTLE WORLD{" "}
            <span>/ {title.toUpperCase()}</span>
          </span>
          <button
            className="icon-button"
            aria-label={`Close ${title}`}
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
        <div className="panel-content">{children}</div>
      </div>
    </div>
  );
}
