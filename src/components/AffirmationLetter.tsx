import { useState } from "react";
import { Heart, NotebookPen, Sparkles } from "lucide-react";
import { moodLabel, type Letter, type Entry } from "../game/logic";
import { MoodCalendar } from "./EmotionSystem";
export function Origami({
  style = "Butterfly",
  className = "",
}: {
  style?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 100"
      fill="none"
      className={`origami ${className}`}
      aria-label={`${style} lipatan kertas`}
      role="img"
    >
      {style === "Heart" ? (
        <>
          <path
            d="M60 86 12 40 29 15 50 15 60 27 70 15 91 15 108 40Z"
            fill="#dda9bd"
          />
          <path d="m60 27 0 59-29-46Z" fill="#edc4ce" />
          <path d="m60 27 0 59 31-46Z" fill="#e6b6ca" />
        </>
      ) : style === "Star" ? (
        <>
          <path
            d="m60 5 16 29 33 6-23 24 3 33-29-15-29 15 3-33L11 40l33-6Z"
            fill="#e8ce93"
          />
          <path d="m60 5 0 52L11 40l33-6Z" fill="#f6e2ae" />
          <path d="m60 57 26 7 3 33Z" fill="#d7b779" />
        </>
      ) : style === "Cloud" ? (
        <>
          <path d="m12 47 23-25 55 0 18 25-20 30H33Z" fill="#c2c8e1" />
          <path d="m12 47 48 13 48-13-20 30H33Z" fill="#d9dcee" />
          <path d="m35 22 25 38 30-38Z" fill="#ebeaf6" />
        </>
      ) : style === "Flower" ? (
        <>
          <path
            d="m60 50-8-36-27-4 8 35-25 16 36 17L60 98l18-23 33-15-24-18 5-34-29 8Z"
            fill="#c6b4d8"
          />
          <path d="m60 50-8-36-27-4Z" fill="#dfd0e9" />
          <path d="m60 50 32-42-5 34Z" fill="#e6d9ee" />
          <path d="m60 50-16 28L8 61Z" fill="#d7c5e2" />
        </>
      ) : (
        <>
          <path
            d="M60 58 8 11l5 53 32 9-13 18 28-12 28 12-13-18 32-9 5-53Z"
            fill="#b7abc8"
          />
          <path d="M60 58 8 11l37 62Z" fill="#d9c9e3" />
          <path d="m60 58 52-47-37 62Z" fill="#ede1ef" />
          <path d="m60 58-28 33 28-12Z" fill="#c9b9d5" />
          <path d="m60 58 28 33-28-12Z" fill="#e0d1e7" />
          <path d="m60 58 0 21" stroke="#a38eae" />
        </>
      )}
    </svg>
  );
}
export function Notes({
  letters,
  entries,
  onFavorite,
}: {
  letters: Letter[];
  entries: Entry[];
  onFavorite: (id: string) => void;
}) {
  const [tab, setTab] = useState("journal"),
    [favorites, setFavorites] = useState(false);
  const filtered = letters
    .filter((l) => !favorites || l.favorite)
    .slice()
    .reverse();
  return (
    <section className="notes-content">
      <div className="section-heading">
        <span className="eyebrow">TIDAK ADA HARI YANG DINILAI</span>
        <h1>Catatanmu.</h1>
        <p>
          Pilih tanggal untuk membaca. Di Dari Couv, sentuh hati untuk menyimpan
          favorit.
        </p>
      </div>
      <div className="segmented">
        <button
          className={tab === "journal" ? "active" : ""}
          onClick={() => setTab("journal")}
        >
          <NotebookPen size={15} />
          Catatan
        </button>
        <button
          className={tab === "couv" ? "active" : ""}
          onClick={() => setTab("couv")}
        >
          <Sparkles size={15} />
          Dari Couv
        </button>
      </div>
      {tab === "journal" ? (
        <MoodCalendar entries={entries} />
      ) : (
        <>
          <button
            className={`text-button favorite-filter ${favorites ? "active" : ""}`}
            aria-pressed={favorites}
            onClick={() => setFavorites(!favorites)}
          >
            <Heart size={14} fill={favorites ? "currentColor" : "none"} />
            Disimpan dekat
          </button>
          {filtered.length ? (
            filtered.map((l) => (
              <article className="saved-response" key={l.id}>
                <div>
                  <span>
                    {new Date(l.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}{" "}
                    · {(l.feelings || [l.mood]).map(moodLabel).join(", ")}
                  </span>
                  <button
                    className="icon-button"
                    aria-label={l.favorite ? "Lepas favorit" : "Simpan favorit"}
                    onClick={() => onFavorite(l.id)}
                  >
                    <Heart
                      size={16}
                      fill={l.favorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <p>{l.message}</p>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <Origami style="Star" />
              <p>
                {favorites
                  ? "Belum ada yang ditandai."
                  : "Belum ada catatan dari Couv. Tidak perlu buru-buru."}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
