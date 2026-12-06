import { useEffect, useRef, useState, useId } from "react";
import {
  ArrowUpRight,
  Mic,
  Square,
  Trash2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  ArrowLeft,
  Check,
} from "lucide-react";
import {
  emotionList,
  moodLabel,
  cleanFeelings,
  localDate,
  type Entry,
  type Mood,
} from "../game/logic";
import { getVoice } from "../game/voice";
import { requestAudioFocus } from "../game/audioPolicy";
import { MoodIcon } from "./MoodIcon";
function useRecorder() {
  const owner = `recording-${useId()}`;
  const [recording, setRecording] = useState(false),
    [voice, setVoice] = useState<Blob>(),
    [seconds, setSeconds] = useState(0),
    [error, setError] = useState(""),
    [preview, setPreview] = useState("");
  const recorder = useRef<MediaRecorder | null>(null),
    stream = useRef<MediaStream | null>(null),
    mounted = useRef(true),
    pending = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      requestAudioFocus(owner, false);
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    if (!voice) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(voice);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [voice]);
  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);
  useEffect(() => {
    if (seconds >= 120 && recording) recorder.current?.stop();
  }, [seconds, recording]);
  async function toggle() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    if (pending.current) return;
    pending.current = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        setError(
          "Rekaman tidak didukung di perangkat ini. Teks tetap bisa dipakai.",
        );
        return;
      }
      requestAudioFocus(owner, true);
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      const r = new MediaRecorder(media);
      recorder.current = r;
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onerror = () => {
        requestAudioFocus(owner, false);
        media.getTracks().forEach((t) => t.stop());
        if (mounted.current) {
          setRecording(false);
          setError("Rekaman terhenti. Kamu bisa mencoba lagi.");
        }
      };
      r.onstop = () => {
        requestAudioFocus(owner, false);
        media.getTracks().forEach((t) => t.stop());
        if (mounted.current) {
          setVoice(new Blob(chunks, { type: r.mimeType }));
          setRecording(false);
        }
      };
      setSeconds(0);
      setError("");
      r.start();
      setRecording(true);
    } catch {
      requestAudioFocus(owner, false);
      stream.current?.getTracks().forEach((t) => t.stop());
      setError(
        "Mikrofon belum bisa dipakai. Kamu tetap bisa menulis atau memilih perasaan.",
      );
    } finally {
      pending.current = false;
      if (!mounted.current) requestAudioFocus(owner, false);
    }
  }
  return {
    recording,
    voice,
    seconds,
    error,
    preview,
    toggle,
    clear: () => setVoice(undefined),
  };
}
export function EmotionSystem({
  feelings,
  onChange,
  onSubmit,
  onBack,
  note,
  onNote,
}: {
  feelings: Mood[];
  onChange: (m: Mood[]) => void;
  onSubmit: (m: Mood[], note: string, voice?: Blob) => Promise<string>;
  onBack: () => void;
  note: string;
  onNote: (n: string) => void;
}) {
  const [response, setResponse] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const rec = useRecorder();
  async function submit() {
    if (busy || rec.recording) return;
    setBusy(true);
    setError("");
    try {
      setResponse(await onSubmit(feelings, note.trim(), rec.voice));
      onNote("");
      rec.clear();
    } catch {
      setError(
        "Belum tersimpan. Ceritamu masih di sini; coba lagi kalau siap.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="feelings-content" aria-label="Perasaan">
      <div className="section-heading">
        <h1>Aku mendengarkan.</h1>
        <p>Tulis, rekam, atau cukup pilih perasaan. Semuanya opsional.</p>
      </div>
      <details className="feelings-picker">
        <summary>
          Pilih perasaan{" "}
          {feelings.length
            ? `· ${feelings.map(moodLabel).join(", ")}`
            : "· boleh lebih dari satu"}
        </summary>
        <p className="feature-hint">
          Sentuh untuk memilih. Sentuh lagi untuk melepas. Couv ikut berubah.
        </p>
        <div className="mood-grid">
          {emotionList.map((m) => (
            <button
              key={m.name}
              className={`mood-card ${feelings.includes(m.name) ? "selected" : ""}`}
              style={{ "--mood-color": m.color } as React.CSSProperties}
              aria-pressed={feelings.includes(m.name)}
              aria-label={m.label}
              onClick={() => {
                onChange(
                  feelings.includes(m.name)
                    ? feelings.filter((f) => f !== m.name)
                    : [...feelings, m.name],
                );
                setResponse("");
              }}
            >
              <MoodIcon mood={m.name} size={17} />
              <span>{m.label}</span>
              {feelings.includes(m.name) && (
                <Check size={12} className="mood-check" />
              )}
            </button>
          ))}
        </div>
        {feelings.length > 0 && (
          <button
            className="text-button clear-feelings"
            onClick={() => {
              onChange([]);
              setResponse("");
            }}
          >
            Lepas semua pilihan
          </button>
        )}
      </details>
      <div className="story-editor">
        <label htmlFor="story">Aku dengar.</label>
        <textarea
          id="story"
          value={note}
          maxLength={3000}
          onChange={(e) => {
            onNote(e.target.value);
            setResponse("");
          }}
          placeholder="Mulai dari mana saja…"
          rows={3}
        />
        <p className="feature-hint">
          Tulisan boleh singkat. Rekam maksimal 2 menit; suara latar dijeda.
        </p>
        <div className="record-row">
          <button
            className={`text-button ${rec.recording ? "recording" : ""}`}
            onClick={() => {
              setResponse("");
              void rec.toggle();
            }}
          >
            {rec.recording ? <Square size={14} /> : <Mic size={15} />}
            {rec.recording
              ? `Selesai rekam · ${rec.seconds} dtk`
              : "Rekam suara"}
          </button>
          <span>{note.length}/3000</span>
        </div>
        {rec.voice && (
          <div className="voice-preview">
            <audio controls src={rec.preview} />
            <button
              className="icon-button"
              aria-label="Hapus rekaman"
              onClick={rec.clear}
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
        {rec.error && (
          <p className="inline-error" role="status">
            {rec.error}
          </p>
        )}
        <small className="privacy-note">
          <ShieldCheck size={12} /> Tersimpan di perangkatmu. Tidak dikirim ke
          layanan AI.
        </small>
      </div>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      <p className="feature-hint">
        Simpan untuk mendapat tanggapan lokal, bukan penilaian.
      </p>
      {response ? (
        <div className="companion-response" role="status">
          <span className="response-source">
            <span className="live-dot" />
            Couv
          </span>
          <p>{response}</p>
          <button className="text-button" onClick={onBack}>
            Kembali duduk bersama <ArrowUpRight size={14} />
          </button>
        </div>
      ) : (
        <button
          className="primary wide"
          disabled={busy || rec.recording}
          onClick={() => void submit()}
        >
          {busy
            ? "Sebentar…"
            : note.trim() || rec.voice
              ? "Simpan ceritaku"
              : "Cukup ini dulu"}
          <ArrowUpRight size={16} />
        </button>
      )}
    </section>
  );
}
export function MoodCalendar({ entries }: { entries: Entry[] }) {
  const [month, setMonth] = useState(
      () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    [selected, setSelected] = useState(localDate()),
    [audio, setAudio] = useState(""),
    [error, setError] = useState("");
  useEffect(
    () => () => {
      if (audio) URL.revokeObjectURL(audio);
    },
    [audio],
  );
  const y = month.getFullYear(),
    m = month.getMonth(),
    offset = (new Date(y, m, 1).getDay() + 6) % 7,
    days = new Date(y, m + 1, 0).getDate();
  const forDay = entries.filter((e) => e.date === selected);
  async function play(id: string) {
    try {
      const b = await getVoice(id);
      if (b) setAudio(URL.createObjectURL(b));
      else setError("Rekaman tidak ditemukan di perangkat ini.");
    } catch {
      setError("Rekaman belum bisa dibuka.");
    }
  }
  return (
    <>
      <div className="calendar-heading">
        <button
          className="icon-button"
          aria-label="Bulan sebelumnya"
          onClick={() => setMonth(new Date(y, m - 1, 1))}
        >
          <ChevronLeft size={18} />
        </button>
        <h3>
          {month.toLocaleDateString("id-ID", {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <button
          className="icon-button"
          aria-label="Bulan berikutnya"
          onClick={() => setMonth(new Date(y, m + 1, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="calendar-grid">
        {["S", "S", "R", "K", "J", "S", "M"].map((d, i) => (
          <span className="weekday" key={i}>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = `${y}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
            e = entries.filter((e) => e.date === date).at(-1),
            fs = e ? cleanFeelings(e.feelings, [e.mood]) : [];
          return (
            <button
              key={date}
              className={`calendar-day ${selected === date ? "selected" : ""} ${date === localDate() ? "today" : ""}`}
              onClick={() => setSelected(date)}
              aria-label={`${i + 1} ${month.toLocaleDateString("id-ID", { month: "long" })}${fs.length ? ": " + fs.map(moodLabel).join(", ") : ""}`}
            >
              <small>{i + 1}</small>
              <div>
                {fs.slice(0, 3).map((f) => (
                  <i
                    key={f}
                    style={{
                      background: emotionList.find((m) => m.name === f)?.color,
                    }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
      <h3 className="day-title">
        {new Date(selected + "T12:00:00").toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
        })}
      </h3>
      {forDay.length ? (
        forDay.map((e) => (
          <article className="journal-entry" key={e.id}>
            <div className="entry-feelings">
              {cleanFeelings(e.feelings, [e.mood]).map((f) => (
                <span key={f}>
                  <MoodIcon mood={f} size={13} />
                  {moodLabel(f)}
                </span>
              ))}
            </div>
            <p>{e.note || "Tanpa cerita. Tetap punya tempat."}</p>
            {e.voiceId && (
              <button
                className="text-button"
                onClick={() => void play(e.voiceId!)}
              >
                <Play size={13} /> Putar rekaman
              </button>
            )}
          </article>
        ))
      ) : (
        <p className="empty-note">
          Tidak ada catatan. Tidak ada yang perlu dikejar.
        </p>
      )}
      {audio && (
        <audio src={audio} controls autoPlay aria-label="Rekaman ceritamu" />
      )}
      {error && (
        <p className="inline-error" role="status">
          {error}
        </p>
      )}
    </>
  );
}
export function BackToForest({ onClick }: { onClick: () => void }) {
  return (
    <button className="back-link" onClick={onClick}>
      <ArrowLeft size={15} /> Hutan
    </button>
  );
}
