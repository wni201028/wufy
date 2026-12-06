import { useState } from "react";
import {
  Cloud,
  ShieldCheck,
  Download,
  Trash2,
  Volume2,
  Music2,
  Trees,
  Sparkles,
  Check,
  HardDrive,
  Info,
  Heart,
} from "lucide-react";
import { downloadSave, type Save } from "../game/logic";
export function Profile({
  save,
  onName,
  onPrefs,
  onDelete,
  storageError,
}: {
  save: Save;
  onName: (name: string) => void;
  onPrefs: (p: Partial<Save["preferences"]>) => void;
  onDelete: () => Promise<void>;
  storageError: boolean;
}) {
  const [name, setName] = useState(save.name);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(false);
  return (
    <>
      <div className="section-heading">
        <span className="eyebrow">YOUR WORLD. YOUR OWN PACE.</span>
        <h2>Make yourself at home.</h2>
        <p>A few little things to make your time here softer.</p>
      </div>
      <div className="guest-card">
        <div className="guest-avatar">
          <Cloud size={30} />
        </div>
        <div>
          <h3>A happy little guest</h3>
          <p>
            <HardDrive size={12} />{" "}
            {storageError
              ? "Storage unavailable — export to keep your progress"
              : "Saved only on this device"}
          </p>
        </div>
        <span className="small-badge">YOU BELONG HERE</span>
      </div>
      <form
        className="name-form"
        onSubmit={(e) => {
          e.preventDefault();
          const n = name.trim();
          if (n) {
            onName(n);
            setSaved(true);
          }
        }}
      >
        <label htmlFor="pet-name">A name for your little cloud</label>
        <div>
          <input
            id="pet-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            maxLength={24}
            required
          />
          <button className="secondary" type="submit">
            {saved ? (
              <>
                <Check size={15} /> Saved
              </>
            ) : (
              "Save name"
            )}
          </button>
        </div>
      </form>
      <h3 className="settings-heading">
        <Volume2 size={17} /> The sound of your sanctuary
      </h3>
      {(
        [
          { key: "music", label: "Soft melodies", icon: Music2 },
          { key: "ambient", label: "Forest ambience", icon: Trees },
          { key: "sfx", label: "Little interactions", icon: Sparkles },
        ] as const
      ).map(({ key, label, icon: Icon }) => (
        <label className="volume-row" key={key}>
          <span>
            <Icon size={15} />
            {label}
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={save.preferences[key]}
            onChange={(e) => onPrefs({ [key]: Number(e.target.value) })}
          />
          <small>{save.preferences[key]}%</small>
        </label>
      ))}
      <Setting
        label="Sound on"
        description="Audio begins only after you choose to listen."
        checked={!save.preferences.mute}
        onChange={(v) => onPrefs({ mute: !v })}
      />
      <h3 className="settings-heading">
        <Sparkles size={17} /> A gentler experience
      </h3>
      <Setting
        label="Lightweight forest"
        description="Lower rendering quality for smaller devices."
        checked={save.preferences.quality}
        onChange={(v) => onPrefs({ quality: v })}
      />
      <Setting
        label="Reduced motion"
        description="Keep Couv and the forest a little more still."
        checked={save.preferences.reducedMotion}
        onChange={(v) => onPrefs({ reducedMotion: v })}
      />
      <Setting
        label="2D sanctuary"
        description="A simpler world, without 3D graphics."
        checked={save.preferences.fallback}
        onChange={(v) => onPrefs({ fallback: v })}
      />
      <h3 className="settings-heading">
        <ShieldCheck size={17} /> A safe little space
      </h3>
      <p className="muted privacy-copy">
        Your journal and letters stay in this browser’s local storage. Voice
        notes stay in this device’s IndexedDB. They are not uploaded or used for
        advertising. Anyone with access to this browser profile may be able to
        read them; local saves are not encrypted. Clearing browser data will
        remove them.
      </p>
      <div className="profile-actions">
        <button
          className="secondary"
          onClick={async () => {
            setError("");
            try {
              await downloadSave(save);
            } catch {
              setError(
                "Your keepsakes couldn’t be exported. Please try again.",
              );
            }
          }}
        >
          <Download size={15} /> Export my keepsakes
        </button>
        <button className="text-button" onClick={() => setInfo(!info)}>
          <Info size={15} /> About accounts & privacy
        </button>
      </div>
      {error && !confirm && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      {info && (
        <div className="gentle-card">
          <ShieldCheck size={23} />
          <div>
            <h3>No account. No expectations.</h3>
            <p>
              This version is local-only. Account creation, cross-device sync,
              and payments are not enabled. Export includes letters, notes, and
              preferences, but not audio recordings. Affirmations are crafted
              locally from your feeling and broad story themes, not sent to an
              AI service.
            </p>
          </div>
        </div>
      )}
      <p className="support-note">
        <Heart size={14} /> Couv is a space for reflection, not medical care or
        crisis support. If you feel unsafe, reach out to someone you trust or
        local emergency support.
      </p>
      {!confirm ? (
        <button className="text-button danger" onClick={() => setConfirm(true)}>
          <Trash2 size={14} /> Delete my local data
        </button>
      ) : (
        <div className="delete-confirm">
          <h3>Let this little world start fresh?</h3>
          <p>
            This permanently deletes your letters, stories, recordings, and
            progress on this device. Export anything you’d like to keep first.
          </p>
          <button className="secondary" onClick={() => setConfirm(false)}>
            Keep my world
          </button>
          <button
            className="danger-button"
            disabled={deleting}
            onClick={async () => {
              setDeleting(true);
              try {
                await onDelete();
              } catch {
                setError("Could not delete all local data. Please try again.");
                setDeleting(false);
              }
            }}
          >
            {deleting ? "Clearing…" : "Yes, delete everything"}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </>
  );
}
function Setting({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="setting-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        className={`toggle ${checked ? "on" : ""}`}
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}
