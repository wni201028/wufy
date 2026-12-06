import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Cloud,
  Heart,
  Gamepad2,
  NotebookPen,
  Settings2,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Hand,
  Cookie,
  Moon,
  ArrowLeft,
} from "lucide-react";
import { Capacitor, SystemBars } from "@capacitor/core";
import {
  loadSave,
  initialSave,
  makeLetter,
  localDate,
  dominantMood,
  moodLabel,
  emotionVisual,
  type Save,
  type Page,
  type Mood,
} from "./game/logic";
import { useAudio } from "./components/AudioManager";
import { useAndroidBack } from "./components/useAndroidBack";
import { EmotionSystem } from "./components/EmotionSystem";
import { Notes } from "./components/AffirmationLetter";
import { MiniGames } from "./components/MiniGames";
import { MoodIcon } from "./components/MoodIcon";
import { Profile } from "./components/Profile";
import { storeVoice, deleteVoices } from "./game/voice";
const ForestWorld = lazy(() => import("./components/ForestWorld"));
const nav: { page: Page; label: string; icon: typeof Cloud }[] = [
  { page: "Home", label: "Bersama", icon: Cloud },
  { page: "Feelings", label: "Cerita", icon: Heart },
  { page: "Play", label: "Bermain", icon: Gamepad2 },
  { page: "Letters", label: "Catatan", icon: NotebookPen },
];
export default function App() {
  const [save, setSave] = useState<Save>(loadSave),
    [page, setPage] = useState<Page>("Home"),
    [action, setAction] = useState(""),
    [line, setLine] = useState("Aku di sini. Mau ditemani?"),
    [note, setNote] = useState(""),
    [storageError, setStorageError] = useState(false),
    [full, setFull] = useState(Capacitor.isNativePlatform());
  const content = useRef<HTMLDivElement>(null),
    counter = useRef(0),
    actionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    interactionLines = useRef<string[]>([]);
  const audio = useAudio(save.preferences, save.feelings),
    v = emotionVisual(save.feelings);
  useEffect(() => {
    try {
      localStorage.setItem("couv-save", JSON.stringify(save));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [save]);
  useEffect(() => () => clearTimeout(actionTimer.current), []);
  useEffect(() => {
    if (page !== "Home") content.current?.focus();
  }, [page]);
  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPage("Home");
      if (
        e.key.toLowerCase() === "p" &&
        page === "Home" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      )
        interact("pet");
    };
    document.addEventListener("fullscreenchange", update);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      window.removeEventListener("keydown", key);
    };
  }, [page]);
  useAndroidBack(() => {
    if (page !== "Home") {
      setPage("Home");
      return true;
    }
    return false;
  });
  function navigate(next: Page) {
    audio.chime("click");
    setPage(next);
  }
  function liveFeelings(feelings: Mood[]) {
    setSave((s) => ({ ...s, feelings, mood: dominantMood(feelings) }));
    setLine(
      feelings.length
        ? "Aku temani. Tidak harus langsung berubah."
        : "Kita di sini saja dulu.",
    );
    audio.chime("click");
  }
  function interact(kind: string) {
    audio.chime(kind);
    setAction(`${kind}:${++counter.current}`);
    clearTimeout(actionTimer.current);
    actionTimer.current = setTimeout(() => setAction(""), 5000);
    const choices =
      kind === "pet"
        ? [
            "Makasih. Aku tetap di sini.",
            "Hm… nyaman.",
            "Kita pelan-pelan saja.",
            "Boleh kok, diam begini.",
          ]
        : kind === "move"
          ? [
              "Di sini juga nyaman.",
              "Aku di sini, dekatmu.",
              "Mau duduk di sebelah sini?",
            ]
          : kind === "feed"
            ? [
                "Enak. Makasih, ya.",
                "Camilan kecil, jeda sebentar.",
                "Mau istirahat sambil di sini?",
              ]
            : [
                "Aku ikut istirahat di sebelahmu.",
                "Tidak harus melakukan apa-apa sekarang.",
                "Kita dengarkan hutan sebentar.",
              ];
    const available = choices.filter(
      (t) => !interactionLines.current.slice(-2).includes(t),
    );
    const next =
      available[Math.floor(Math.random() * available.length)] ?? choices[0];
    interactionLines.current.push(next);
    setLine(next);
  }
  async function checkin(feelings: Mood[], story: string, voice?: Blob) {
    const id = crypto.randomUUID();
    if (voice) await storeVoice(id, voice);
    const letter = makeLetter(
      feelings,
      story,
      save.name,
      save.letters.map((l) => l.message),
    );
    setSave((s) => ({
      ...s,
      feelings,
      mood: dominantMood(feelings),
      entries: [
        ...s.entries,
        {
          id,
          date: localDate(),
          mood: dominantMood(feelings),
          feelings: [...feelings],
          note: story,
          voiceId: voice ? id : undefined,
        },
      ],
      letters: [...s.letters, letter],
    }));
    setLine(letter.message);
    audio.chime("letter");
    return letter.message;
  }
  function preferences(p: Partial<Save["preferences"]>) {
    if (p.mute === false) audio.start();
    setSave((s) => ({ ...s, preferences: { ...s.preferences, ...p } }));
  }
  async function fullscreen() {
    try {
      if (Capacitor.isNativePlatform()) {
        if (full) await SystemBars.show();
        else await SystemBars.hide();
        setFull(!full);
      } else if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen();
      else setLine("Layar penuh tidak didukung di browser ini.");
    } catch {
      setLine("Layar penuh belum bisa dibuka di sini.");
    }
  }
  async function clearData() {
    if (Capacitor.isNativePlatform()) {
      const { clearNativeExports } = await import("./game/nativeExport");
      await clearNativeExports();
    }
    await deleteVoices();
    localStorage.removeItem("couv-save");
    setSave(structuredClone(initialSave));
    setNote("");
    setLine("Mulai lagi, pelan-pelan.");
    setAction("");
    setPage("Home");
  }
  const worldVisible = page === "Home" || page === "Feelings";
  return (
    <div
      className={`app page-${page.toLowerCase()} ${save.preferences.reducedMotion ? "reduced-motion" : ""}`}
      data-audio-focus={audio.focus}
      data-soundscape={audio.weather}
      data-lightning={v.lightning}
      data-tears={v.tears}
      data-dark={v.dark}
    >
      <header className="topbar">
        <button
          className="brand"
          onClick={() => navigate("Home")}
          aria-label="COUV, kembali ke hutan"
        >
          <span className="brand-cloud">
            <Cloud size={27} strokeWidth={1.2} />
            <i />
          </span>
          <span>
            couv<span className="brand-dot">.</span>
          </span>
        </button>
        <div className="sanctuary-label" aria-hidden="true">
          <span className="live-dot" />
          HUTAN SENYAP
          <span className="label-separator" />
          RUANG UNTUK JEDA
        </div>
        <div className="topbar-actions">
          {storageError && (
            <span className="save-error" role="status">
              Belum tersimpan
            </span>
          )}
          <button
            className="icon-button"
            aria-label={
              save.preferences.mute ? "Nyalakan suara" : "Matikan suara"
            }
            title={save.preferences.mute ? "Nyalakan suara" : "Matikan suara"}
            onClick={() => {
              audio.start();
              preferences({ mute: !save.preferences.mute });
            }}
          >
            {save.preferences.mute ? (
              <VolumeX size={19} />
            ) : (
              <Volume2 size={19} />
            )}
          </button>
          <button
            className="icon-button fullscreen-control"
            onClick={() => void fullscreen()}
            aria-label={full ? "Keluar layar penuh" : "Layar penuh"}
            title="Layar penuh"
          >
            {full ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
          <button
            className={`icon-button ${page === "Profile" ? "selected" : ""}`}
            onClick={() => navigate(page === "Profile" ? "Home" : "Profile")}
            aria-label="Pengaturan"
            title="Pengaturan"
          >
            <Settings2 size={19} />
          </button>
        </div>
      </header>
      <main className="sanctuary-main">
        {worldVisible && (
          <div
            className="forest-scene"
            aria-label={`Hutan magis. ${save.name}${save.feelings.length ? " merasakan " + save.feelings.map(moodLabel).join(", ") : " menemanimu"}.`}
          >
            <Suspense
              fallback={
                <div className="forest-loading">
                  <Cloud size={35} />
                  <span>Hutannya sedang bangun…</span>
                </div>
              }
            >
              <ForestWorld
                feelings={save.feelings}
                action={action}
                onPet={() => interact("pet")}
                accessory={save.accessory}
                lowQuality={save.preferences.quality}
                still={save.preferences.reducedMotion}
                onMove={() => interact("move")}
                fallback={save.preferences.fallback}
              />
            </Suspense>
          </div>
        )}
        {page === "Home" && (
          <div className="home-ui">
            <div className="home-heading">
              <h1>
                {save.name}
                <span>.</span>
              </h1>
              <p>Sentuh untuk usap · geser untuk pindahkan.</p>
            </div>
            <div className="companion-caption">
              <span className="couv-name">
                <span className="live-dot" />
                {save.name}
              </span>
              <p key={line} aria-live="polite">
                {line}
              </p>
            </div>
            <div className="interaction-dock">
              <button onClick={() => interact("pet")} title="Usap Couv (P)">
                <Hand size={19} strokeWidth={1.4} />
                <span>Usap</span>
              </button>
              <i />
              <button onClick={() => interact("feed")}>
                <Cookie size={19} strokeWidth={1.4} />
                <span>Camilan</span>
              </button>
              <i />
              <button
                className={action.startsWith("rest") ? "active" : ""}
                onClick={() => interact("rest")}
              >
                <Moon size={18} strokeWidth={1.4} />
                <span>Istirahat</span>
              </button>
            </div>
            <div className="home-story-actions">
              <button className="primary" onClick={() => navigate("Feelings")}>
                <Heart size={16} />
                Cerita ke Couv
              </button>
              <button
                className="text-button"
                onClick={() => {
                  const letter = makeLetter(
                    save.feelings,
                    "",
                    save.name,
                    save.letters.map((l) => l.message),
                  );
                  setSave((s) => ({ ...s, letters: [...s.letters, letter] }));
                  setLine(letter.message);
                }}
              >
                Dengar afirmasi
              </button>
            </div>
          </div>
        )}
        {page !== "Home" && (
          <div
            className={`page-content ${page === "Feelings" ? "with-companion" : ""}`}
            ref={content}
            tabIndex={-1}
          >
            <div className="page-inner">
              <button
                className="back-link page-back"
                onClick={() => navigate("Home")}
              >
                <ArrowLeft size={15} />
                Kembali ke Couv
              </button>
              {page === "Feelings" && (
                <EmotionSystem
                  feelings={save.feelings}
                  onChange={liveFeelings}
                  onSubmit={checkin}
                  onBack={() => navigate("Home")}
                  note={note}
                  onNote={setNote}
                />
              )}
              {page === "Play" && (
                <MiniGames
                  onSound={audio.chime}
                  muted={save.preferences.mute}
                />
              )}
              {page === "Letters" && (
                <Notes
                  letters={save.letters}
                  entries={save.entries}
                  onFavorite={(id) =>
                    setSave((s) => ({
                      ...s,
                      letters: s.letters.map((l) =>
                        l.id === id ? { ...l, favorite: !l.favorite } : l,
                      ),
                    }))
                  }
                />
              )}
              {page === "Profile" && (
                <Profile
                  save={save}
                  storageError={storageError}
                  onName={(name) => setSave((s) => ({ ...s, name }))}
                  onPrefs={preferences}
                  onDelete={clearData}
                />
              )}
            </div>
            {page === "Feelings" && (
              <div className="feelings-world-note">
                <span className="couv-name">
                  <span className="live-dot" />
                  {save.name}
                </span>
                <p>
                  {save.feelings.length
                    ? "Aku mendengarkan. Tidak harus langsung menemukan jawaban."
                    : "Kamu boleh sekadar duduk di sini."}
                </p>
                <div className="selected-feelings">
                  {save.feelings.map((m) => (
                    <span key={m}>
                      <MoodIcon mood={m} size={13} />
                      {moodLabel(m)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <nav className="bottom-nav" aria-label="Ruang Couv">
        {nav.map(({ page: p, label, icon: Icon }) => (
          <button
            key={p}
            className={page === p ? "active" : ""}
            onClick={() => navigate(p)}
            aria-current={page === p ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={1.4} />
            <span>{label}</span>
            {page === p && <i />}
          </button>
        ))}
      </nav>
    </div>
  );
}
