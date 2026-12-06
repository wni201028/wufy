import { useState } from "react";
import {
  Download,
  Trash2,
  Check,
  ShieldCheck,
  Volume2,
  SlidersHorizontal,
  HelpCircle,
} from "lucide-react";
import { downloadSave, type Save } from "../game/logic";
import type { Soundscape } from "../game/audioPolicy";
export function Profile({
  save,
  onName,
  onPrefs,
  onDelete,
  storageError,
}: {
  save: Save;
  onName: (n: string) => void;
  onPrefs: (p: Partial<Save["preferences"]>) => void;
  onDelete: () => Promise<void>;
  storageError: boolean;
}) {
  const [name, setName] = useState(save.name),
    [saved, setSaved] = useState(false),
    [confirm, setConfirm] = useState(false),
    [confirmation, setConfirmation] = useState(""),
    [deleting, setDeleting] = useState(false),
    [error, setError] = useState(""),
    [exporting, setExporting] = useState(false);
  return (
    <section className="profile-content">
      <div className="section-heading">
        <h1>Sesuai nyamanmu.</h1>
        <p>Atur suara di sini. Semua perubahan langsung tersimpan.</p>
      </div>
      <form
        className="name-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            onName(name.trim().slice(0, 24));
            setSaved(true);
          }
        }}
      >
        <label htmlFor="pet-name">Nama temanmu</label>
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
                <Check size={14} />
                Tersimpan
              </>
            ) : (
              "Simpan"
            )}
          </button>
        </div>
      </form>
      <h2 className="settings-heading">
        <Volume2 size={16} />
        Suara
      </h2>
      <Setting
        label="Nyalakan suara"
        description="Mulai pelan. Boleh tetap bermain tanpa suara."
        checked={!save.preferences.mute}
        onChange={(v) => onPrefs({ mute: !v })}
      />
      <label className="soundscape-label" htmlFor="soundscape">
        Suasana suara
      </label>
      <select
        id="soundscape"
        value={save.preferences.soundscape}
        onChange={(e) => onPrefs({ soundscape: e.target.value as Soundscape })}
      >
        <option value="auto">Ikuti perasaan</option>
        <option value="rain">Hujan lembut</option>
        <option value="breeze">Angin pelan</option>
        <option value="night">Malam hening</option>
        <option value="quiet">Tanpa suara latar</option>
      </select>
      <p className="feature-hint">
        Mode ikuti perasaan: sedih → hujan, marah/cemas → angin, lainnya →
        malam. Kamu bisa memilih cuaca sendiri; tidak memakai lokasi atau
        ramalan cuaca.
      </p>
      {(
        [
          { key: "music", label: "Musik lembut" },
          { key: "ambient", label: "Suara cuaca" },
          { key: "sfx", label: "Sentuhan & nada" },
        ] as const
      ).map(({ key, label }) => (
        <label className="volume-row" key={key}>
          <span>{label}</span>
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
      <p className="feature-hint">
        Nada Hujan hanya memainkan nadamu. Musik, cuaca, dan efek dijeda. Saat
        merekam atau memutar cerita, semua suara Couv dijeda.
      </p>
      <details className="settings-details">
        <summary>
          <SlidersHorizontal size={16} />
          Tampilan & gerakan
        </summary>
        <Setting
          label="Mode ringan"
          description="Kurangi beban grafis jika gerakan tersendat."
          checked={save.preferences.quality}
          onChange={(v) => onPrefs({ quality: v })}
        />
        <Setting
          label="Kurangi gerakan"
          description="Hentikan animasi berulang. Couv tetap bisa kamu geser."
          checked={save.preferences.reducedMotion}
          onChange={(v) => onPrefs({ reducedMotion: v })}
        />
        <Setting
          label="Hutan 2D"
          description="Ilustrasi lebih ringan, dengan kontrol sentuh yang sama."
          checked={save.preferences.fallback}
          onChange={(v) => onPrefs({ fallback: v })}
        />
      </details>
      <details className="settings-details">
        <summary>
          <HelpCircle size={16} />
          Cara bermain
        </summary>
        <ul className="simple-help">
          <li>
            <strong>Bersama:</strong> sentuh Couv untuk mengusap, tahan dan
            geser untuk memindahkan. Panah keyboard juga bisa; Home
            mengembalikan ke tengah.
          </li>
          <li>
            <strong>Camilan / Istirahat:</strong> sentuh tombol untuk memberi
            camilan atau mengajak diam sebentar. Tidak ada kebutuhan atau
            hukuman yang harus dikejar.
          </li>
          <li>
            <strong>Dengar afirmasi:</strong> tanggapan singkat sesuai
            perasaanmu, tersimpan di Catatan → Dari Couv.
          </li>
          <li>
            <strong>Cerita:</strong> tulis atau rekam jika ingin. Buka Pilih
            perasaan untuk memilih beberapa rasa. Simpan untuk mendapat
            tanggapan lokal; boleh juga tanpa cerita.
          </li>
          <li>
            <strong>Bermain:</strong> pilih Nada Hujan, Riak Cahaya, atau Napas
            Bersama. Petunjuk ada di dalam. Kembali kapan saja, tanpa kehilangan
            catatan.
          </li>
          <li>
            <strong>Catatan:</strong> sentuh tanggal untuk membaca cerita lama.
            Dari Couv berisi tanggapan; sentuh hati untuk favorit, lalu Disimpan
            dekat untuk menyaring.
          </li>
          <li>
            <strong>Tombol atas:</strong> speaker untuk bisu/nyala, bingkai
            untuk layar penuh, penggeser untuk pengaturan ini. Di Android, layar
            penuh aktif sejak awal.
          </li>
        </ul>
      </details>
      <details className="privacy-details">
        <summary>
          <ShieldCheck size={16} />
          Data & privasi
        </summary>
        <p>
          Catatan, perasaan, dan rekaman hanya disimpan di perangkat ini, tidak
          dikirim ke layanan AI. Tanggapan berasal dari kalimat yang ditulis dan
          dirangkai secara lokal; Couv tidak menafsirkan isi rekaman.
        </p>
        <p>
          Data belum dienkripsi. Orang yang memakai profil browser atau
          perangkat yang sama mungkin bisa membacanya. Menghapus data
          browser/aplikasi atau mencopot APK dapat menghapus progres.
        </p>
        <p>
          Ekspor JSON berisi teks dan progres, tidak termasuk audio; belum ada
          impor. Salinan yang dibagikan ke aplikasi lain tidak ikut terhapus
          oleh Couv. Tidak ada akun, cloud, iklan, atau pembelian.
        </p>
        <p>
          Couv bukan layanan medis atau darurat. Jika kamu merasa tidak aman,
          hubungi orang yang kamu percaya atau bantuan darurat setempat.
        </p>
        <button
          className="secondary"
          disabled={exporting}
          onClick={async () => {
            setError("");
            setExporting(true);
            try {
              await downloadSave(save);
            } catch {
              setError("Ekspor belum berhasil. Coba lagi.");
            } finally {
              setExporting(false);
            }
          }}
        >
          <Download size={14} />
          {exporting ? "Menyiapkan…" : "Ekspor catatan"}
        </button>
        <p className={storageError ? "inline-error" : "storage-note"}>
          {storageError
            ? "Penyimpanan tidak tersedia. Ekspor untuk menyimpan salinan."
            : "Tersimpan di perangkat ini."}
        </p>
        {!confirm ? (
          <button
            className="text-button danger"
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={13} />
            Hapus data lokal
          </button>
        ) : (
          <div className="delete-confirm">
            <label htmlFor="confirm-delete">
              Ketik <strong>hapus</strong> untuk menghapus catatan, rekaman, dan
              progres secara permanen.
            </label>
            <input
              id="confirm-delete"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="hapus"
              autoComplete="off"
            />
            <div>
              <button
                className="secondary"
                onClick={() => {
                  setConfirm(false);
                  setConfirmation("");
                }}
              >
                Batal
              </button>
              <button
                className="danger-button"
                disabled={confirmation !== "hapus" || deleting}
                onClick={async () => {
                  setDeleting(true);
                  setError("");
                  try {
                    await onDelete();
                    setConfirm(false);
                    setConfirmation("");
                  } catch {
                    setError("Data belum berhasil dihapus. Coba lagi.");
                  } finally {
                    setDeleting(false);
                  }
                }}
              >
                {deleting ? "Menghapus…" : "Hapus permanen"}
              </button>
            </div>
          </div>
        )}
      </details>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
    </section>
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
