import { useState } from "react";
import { ArrowRight, Heart, Mail, Sparkles, Check, X } from "lucide-react";
import { useDialogFocus } from "./useDialogFocus";
import type { Letter } from "../game/logic";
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
      aria-label={`${style} paper keepsake`}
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
export function AffirmationLetter({
  letter,
  name,
  onFold,
  onFavorite,
  onClose,
}: {
  letter: Letter;
  name: string;
  onFold: () => void;
  onFavorite: () => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState(letter.folded ? "read" : "envelope");
  const dialog = useDialogFocus(onClose);
  return (
    <div
      ref={dialog}
      tabIndex={-1}
      className="letter-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`A letter from ${name}`}
    >
      <button
        className="close-letter icon-button"
        aria-label="Close letter"
        onClick={onClose}
      >
        <X size={22} />
      </button>
      {stage === "envelope" ? (
        <div className="letter-arrival">
          <span className="eyebrow">A LITTLE SOMETHING, JUST FOR YOU</span>
          <button
            className="magic-envelope"
            aria-label="Open your letter"
            onClick={() => setStage("read")}
          >
            <Mail size={104} strokeWidth={0.8} />
            <span>♡</span>
            <i>✧</i>
          </button>
          <h2>{name} wrote you a letter.</h2>
          <p>There’s no rush. Open it when you’re ready.</p>
          <button className="primary" onClick={() => setStage("read")}>
            Open my letter <ArrowRight size={17} />
          </button>
        </div>
      ) : stage === "folded" ? (
        <div className="folded-arrival">
          <div className="keepsake-halo">
            <Origami style={letter.style} />
            <Sparkles className="keepsake-sparkle" size={23} />
          </div>
          <span className="eyebrow">A FEELING, HELD WITH CARE</span>
          <h2>A small thing to keep.</h2>
          <p>
            Your letter has become a little {letter.style.toLowerCase()}{" "}
            keepsake.
            <br />
            Its words will always be waiting in your collection.
          </p>
          <button className="primary" onClick={onClose}>
            <Check size={17} /> Take it to my collection
          </button>
        </div>
      ) : (
        <div className="paper-wrapper">
          <article
            className={`letter-paper paper-${letter.style.toLowerCase()}`}
          >
            <div className="paper-top">
              <span>COUV POST · A LETTER FOR YOU</span>
              <span>✧</span>
            </div>
            <p className="letter-date">
              {new Date(letter.date).toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <h2>Dear little human,</h2>
            <div className="letter-message">{letter.message}</div>
            <div className="paper-bottom">
              a little cloud, a safe little world. <Heart size={15} />
            </div>
          </article>
          <div className="letter-actions">
            <button
              className={`secondary ${letter.favorite ? "favorited" : ""}`}
              onClick={onFavorite}
            >
              <Heart
                size={17}
                fill={letter.favorite ? "currentColor" : "none"}
              />
              {letter.favorite ? "A favorite" : "Keep close"}
            </button>
            {!letter.folded ? (
              <button
                className="primary"
                onClick={() => {
                  onFold();
                  setStage("folded");
                }}
              >
                Fold into a keepsake <Sparkles size={16} />
              </button>
            ) : (
              <button className="primary" onClick={onClose}>
                Back to my little world <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export function OrigamiCollection({
  letters,
  onOpen,
  onCheckin,
}: {
  letters: Letter[];
  onOpen: (id: string) => void;
  onCheckin: () => void;
}) {
  const [favorites, setFavorites] = useState(false);
  const filtered = letters.filter((l) => !favorites || l.favorite);
  return (
    <>
      <div className="section-heading">
        <span className="eyebrow">WORDS THAT STAY WITH YOU</span>
        <h2>A little collection of care.</h2>
        <p>Every feeling leaves a little something beautiful.</p>
      </div>
      <div className="collection-tabs">
        <button
          className={!favorites ? "active" : ""}
          onClick={() => setFavorites(false)}
        >
          All letters <span>{letters.length}</span>
        </button>
        <button
          className={favorites ? "active" : ""}
          onClick={() => setFavorites(true)}
        >
          <Heart size={14} /> Kept close
        </button>
      </div>
      {filtered.length ? (
        <div className="letter-grid">
          {filtered
            .slice()
            .reverse()
            .map((l) => (
              <button
                className="letter-tile"
                key={l.id}
                onClick={() => onOpen(l.id)}
              >
                <span className="letter-tile-art">
                  <Origami style={l.style} />
                  {l.favorite && (
                    <Heart
                      className="tile-heart"
                      size={14}
                      fill="currentColor"
                    />
                  )}
                </span>
                <span className="tile-mood">
                  A little {l.mood.toLowerCase()} moment
                </span>
                <span className="tile-date">
                  {new Date(l.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  · {l.folded ? l.style + " keepsake" : "Unfolded letter"}
                </span>
              </button>
            ))}
        </div>
      ) : (
        <div className="empty-state">
          <Origami />
          <h3>
            {favorites
              ? "Keep a little kindness close."
              : "Your first letter is waiting to happen."}
          </h3>
          <p>
            {favorites
              ? "Tap the heart on a letter to find it here."
              : "Share a feeling and Couv will make something just for you."}
          </p>
          <button className="primary" onClick={onCheckin}>
            A moment for me <ArrowRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
