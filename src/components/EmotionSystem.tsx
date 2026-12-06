import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Mic,
  Square,
  Trash2,
  CalendarDays,
  Heart,
  ShieldCheck,
  Feather,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import { moods, localDate, type Entry, type Mood } from "../game/logic";
import { getVoice } from "../game/voice";
export function EmotionSystem({
  name,
  current,
  onSubmit,
  entries,
}: {
  name: string;
  current: Mood;
  onSubmit: (mood: Mood, note: string, voice?: Blob) => Promise<void>;
  entries: Entry[];
}) {
  const [tab, setTab] = useState("checkin");
  const [selected, setSelected] = useState<Mood>(current);
  const [note, setNote] = useState("");
  const [recording, setRecording] = useState(false);
  const [voice, setVoice] = useState<Blob>();
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const voiceUrl = useRef<string>("");
  const [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
      if (voiceUrl.current) URL.revokeObjectURL(voiceUrl.current);
    },
    [],
  );
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(() => {
    if (seconds >= 120 && recording) recorder.current?.stop();
  }, [seconds, recording]);
  async function record() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        setError(
          "Voice recording isn’t supported here. You can always write instead.",
        );
        return;
      }
      stream.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const r = new MediaRecorder(stream.current);
      recorder.current = r;
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        const blob = new Blob(chunks, { type: r.mimeType });
        setVoice(blob);
        if (voiceUrl.current) URL.revokeObjectURL(voiceUrl.current);
        voiceUrl.current = URL.createObjectURL(blob);
        setPreview(voiceUrl.current);
        setRecording(false);
        stream.current?.getTracks().forEach((t) => t.stop());
      };
      setSeconds(0);
      setError("");
      r.start();
      setRecording(true);
    } catch {
      setError(
        "Microphone access wasn’t available. Your words are just as welcome in writing.",
      );
    }
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      await onSubmit(selected, note.trim(), voice);
    } catch {
      setError(
        "We couldn’t save that just now. Your words are still here. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="segmented">
        <button
          className={tab === "checkin" ? "active" : ""}
          onClick={() => setTab("checkin")}
        >
          <Heart size={15} /> A little check-in
        </button>
        <button
          className={tab === "calendar" ? "active" : ""}
          onClick={() => setTab("calendar")}
        >
          <CalendarDays size={15} /> Mood calendar
        </button>
      </div>
      {tab === "checkin" ? (
        <>
          <div className="section-heading">
            <span className="eyebrow">ALL OF YOU IS WELCOME HERE</span>
            <h2>How’s your heart today?</h2>
            <p>No right or wrong answers. {name} is here to listen.</p>
          </div>
          <div className="mood-grid">
            {moods.map((m) => (
              <button
                key={m.name}
                className={`mood-card ${selected === m.name ? "selected" : ""}`}
                onClick={() => setSelected(m.name)}
                aria-pressed={selected === m.name}
              >
                <span style={{ background: m.color }}>{m.icon}</span>
                {m.name}
              </button>
            ))}
          </div>
          <label className="input-label" htmlFor="story">
            <Feather size={15} /> A little more, if you’d like{" "}
            <span>optional</span>
          </label>
          <textarea
            id="story"
            maxLength={3000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What’s taking up space in your mind? You don’t have to find the perfect words."
            rows={4}
          />
          <div className="record-row">
            <button
              className={`text-button ${recording ? "recording" : ""}`}
              onClick={() => void record()}
            >
              {recording ? <Square size={15} /> : <Mic size={16} />}{" "}
              {recording
                ? `Stop recording · ${seconds}s`
                : "Leave a voice note"}
            </button>
            <span>{note.length}/3000</span>
          </div>
          {voice && (
            <div className="voice-preview">
              <audio controls src={preview} />
              <button
                className="icon-button"
                aria-label="Remove voice note"
                onClick={() => {
                  setVoice(undefined);
                  setPreview("");
                  URL.revokeObjectURL(voiceUrl.current);
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
          {error && (
            <p className="inline-error" role="alert">
              {error}
            </p>
          )}
          <p className="privacy-note">
            <ShieldCheck size={14} /> Just for you. Your story and voice stay on
            this device.
          </p>
          <button
            className="primary wide"
            onClick={() => void submit()}
            disabled={recording || busy}
          >
            {busy ? "Making a little space…" : `Share a moment with ${name}`}
            <ArrowRight size={17} />
          </button>
          <p className="small-center">
            A feeling is enough. You don’t have to tell a story.
          </p>
        </>
      ) : (
        <MoodCalendar entries={entries} />
      )}
    </>
  );
}
export function MoodCalendar({ entries }: { entries: Entry[] }) {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selected, setSelected] = useState(localDate());
  const [audio, setAudio] = useState("");
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (audio) URL.revokeObjectURL(audio);
    },
    [audio],
  );
  const year = month.getFullYear(),
    m = month.getMonth(),
    offset = (new Date(year, m, 1).getDay() + 6) % 7,
    days = new Date(year, m + 1, 0).getDate();
  const inMonth = entries.filter((e) =>
    e.date.startsWith(`${year}-${String(m + 1).padStart(2, "0")}`),
  );
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekly = entries.filter((e) => e.date >= localDate(weekAgo));
  const forDay = entries.filter((e) => e.date === selected);
  async function play(id: string) {
    try {
      const blob = await getVoice(id);
      if (blob) {
        setAudio(URL.createObjectURL(blob));
        setError("");
      } else setError("This recording isn’t available on this device.");
    } catch {
      setError("This recording couldn’t be opened.");
    }
  }
  return (
    <>
      <div className="section-heading">
        <span className="eyebrow">EVERY DAY TELLS A LITTLE STORY</span>
        <h2>Your days, in color.</h2>
        <p>A place to remember, not a measure of how you’re doing.</p>
      </div>
      <div className="calendar-heading">
        <button
          className="icon-button"
          aria-label="Previous month"
          onClick={() => setMonth(new Date(year, m - 1, 1))}
        >
          <ChevronLeft size={18} />
        </button>
        <h3>
          {month.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <button
          className="icon-button"
          aria-label="Next month"
          onClick={() => setMonth(new Date(year, m + 1, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="calendar-grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span className="weekday" key={i}>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = `${year}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
          const entry = entries.filter((e) => e.date === date).at(-1);
          const mood = moods.find((m) => m.name === entry?.mood);
          return (
            <button
              key={date}
              className={`calendar-day ${date === selected ? "selected" : ""} ${date === localDate() ? "today" : ""}`}
              style={{ background: mood?.color }}
              onClick={() => setSelected(date)}
            >
              <small>{i + 1}</small>
              {mood && <span aria-label={mood.name}>{mood.icon}</span>}
            </button>
          );
        })}
      </div>
      <div className="calendar-summary">
        <div>
          <strong>{new Set(weekly.map((e) => e.date)).size}</strong>
          <span>days checked in this week</span>
        </div>
        <div>
          <strong>{new Set(inMonth.map((e) => e.date)).size}</strong>
          <span>little pauses this month</span>
        </div>
      </div>
      <h3 className="day-title">
        {new Date(selected + "T12:00:00").toLocaleDateString(undefined, {
          month: "long",
          day: "numeric",
        })}
      </h3>
      {forDay.length ? (
        forDay.map((e) => (
          <article className="journal-entry" key={e.id}>
            <span className="entry-mood">
              {moods.find((m) => m.name === e.mood)?.icon} {e.mood}
            </span>
            <p>{e.note || "A feeling, quietly noticed."}</p>
            {e.voiceId && (
              <button
                className="text-button"
                onClick={() => void play(e.voiceId!)}
              >
                <Play size={14} /> Listen to your voice note
              </button>
            )}
          </article>
        ))
      ) : (
        <p className="empty-note">
          No check-in on this day. There’s nothing to catch up on.
        </p>
      )}
      {audio && <audio src={audio} controls autoPlay />}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
