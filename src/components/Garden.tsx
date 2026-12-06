import { useState } from "react";
import {
  Flower2,
  Droplets,
  Check,
  Sprout,
  Sparkles,
  Eye,
  ShoppingBag,
  Sun,
  Moon,
  ArrowLeft,
} from "lucide-react";
import type { Save } from "../game/logic";
export function Garden({
  save,
  onPlant,
  onWater,
  onCustomize,
  onPreview,
}: {
  save: Save;
  onPlant: (color: string) => void;
  onWater: () => void;
  onCustomize: (
    kind: "accessory" | "theme",
    name: string,
    cost: number,
  ) => void;
  onPreview: (kind: "accessory" | "theme", name: string | null) => void;
}) {
  const [tab, setTab] = useState("garden");
  const [color, setColor] = useState("#e6b7cf");
  const [preview, setPreview] = useState<string | null>(null);
  const items = [
    {
      name: "None",
      kind: "accessory" as const,
      cost: 0,
      icon: "☁",
      desc: "Just your fluffy little self",
    },
    {
      name: "Little sprout",
      kind: "accessory" as const,
      cost: 35,
      icon: "🌱",
      desc: "A tiny sign of new beginnings",
    },
    {
      name: "Flower crown",
      kind: "accessory" as const,
      cost: 60,
      icon: "🌸",
      desc: "A little forest royalty",
    },
    {
      name: "Star pin",
      kind: "accessory" as const,
      cost: 45,
      icon: "✦",
      desc: "Keep a little wish close",
    },
    {
      name: "Daydream",
      kind: "theme" as const,
      cost: 0,
      icon: "☀",
      desc: "Soft light, quiet skies",
    },
    {
      name: "Moonlight",
      kind: "theme" as const,
      cost: 80,
      icon: "☾",
      desc: "A sleepy lavender evening",
    },
  ];
  return (
    <>
      <div className="segmented">
        <button
          className={tab === "garden" ? "active" : ""}
          onClick={() => {
            setTab("garden");
            onPreview("accessory", null);
            onPreview("theme", null);
            setPreview(null);
          }}
        >
          <Sprout size={15} /> My garden
        </button>
        <button
          className={tab === "shop" ? "active" : ""}
          onClick={() => setTab("shop")}
        >
          <ShoppingBag size={15} /> Little treasures
        </button>
      </div>
      {tab === "garden" ? (
        <>
          <div className="section-heading">
            <span className="eyebrow">TEND TO A LITTLE WONDER</span>
            <h2>Good things grow gently.</h2>
            <p>Make this little clearing feel a little more like you.</p>
          </div>
          <div className="garden-illustration">
            <Sun size={35} strokeWidth={1} />
            <span>🌱　🌷　🌸　🌿</span>
            <small>
              {save.flowers.length} little blooms call your forest home
            </small>
          </div>
          <h3 className="subheading">A little patch of color</h3>
          <p className="muted">
            Choose a seed. It’ll appear right beside Couv.
          </p>
          <div className="seed-colors">
            {["#e6b7cf", "#e8cf92", "#c3b3db", "#eee5dd"].map((c) => (
              <button
                aria-label={`Choose ${c} flower seeds`}
                key={c}
                className={c === color ? "selected" : ""}
                style={{ background: c }}
                onClick={() => setColor(c)}
              >
                <Flower2 size={26} />
                {c === color && <Check size={12} />}
              </button>
            ))}
          </div>
          <div className="garden-buttons">
            <button
              className="primary"
              onClick={() => onPlant(color)}
              disabled={save.dewdrops < 10 || save.flowers.length >= 15}
            >
              <Sprout size={17} />
              {save.flowers.length >= 15
                ? "Your garden is full"
                : "Plant a little seed"}
              <span className="button-price">
                10 <Droplets size={12} />
              </span>
            </button>
            <button
              className="secondary"
              onClick={onWater}
              disabled={!save.flowers.some((f) => !f.grown)}
            >
              <Droplets size={16} /> Water my flowers
            </button>
          </div>
          <p className="small-center">
            Your flowers never wilt. They’ll wait for you.
          </p>
          <div className="gentle-card">
            <Flower2 size={23} />
            <div>
              <h3>A world that grows with you.</h3>
              <p>
                Earn Dewdrops through little adventures and daily gifts. No need
                to buy anything to belong.
              </p>
            </div>
          </div>
          <button className="secondary wide" onClick={() => setTab("shop")}>
            <Sparkles size={16} /> Dress up your little world
          </button>
        </>
      ) : (
        <>
          <div className="section-heading">
            <span className="eyebrow">LITTLE EXTRAS. THE SAME BIG HEART.</span>
            <h2>A touch of you.</h2>
            <p>Everything here uses Dewdrops you earn by playing.</p>
          </div>
          <div className="shop-grid">
            {items.map((item) => {
              const owned = save.owned.includes(item.name),
                equipped = save[item.kind] === item.name;
              return (
                <article
                  className={`shop-card ${preview === item.name ? "previewing" : ""}`}
                  key={item.name}
                >
                  <span className="shop-art">{item.icon}</span>
                  <h3>
                    {item.name === "None" ? "Cloud, naturally" : item.name}
                  </h3>
                  <p>{item.desc}</p>
                  <div className="shop-card-actions">
                    <button
                      className="icon-button"
                      aria-label={`Preview ${item.name}`}
                      onClick={() => {
                        const next = preview === item.name ? null : item.name;
                        setPreview(next);
                        onPreview(item.kind, next);
                      }}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className={equipped ? "secondary" : "primary"}
                      disabled={
                        equipped || (!owned && save.dewdrops < item.cost)
                      }
                      onClick={() => {
                        onCustomize(
                          item.kind,
                          item.name,
                          owned ? 0 : item.cost,
                        );
                        setPreview(null);
                        onPreview(item.kind, null);
                      }}
                    >
                      {equipped ? (
                        <>
                          <Check size={13} /> Wearing
                        </>
                      ) : owned ? (
                        "Use this"
                      ) : (
                        <>
                          {item.cost}
                          <Droplets size={13} />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {preview && (
            <div className="preview-banner">
              <Eye size={16} />
              <span>
                Previewing {preview}. Close this panel to see your world.
              </span>
              <button
                className="text-button"
                onClick={() => {
                  setPreview(null);
                  onPreview("accessory", null);
                  onPreview("theme", null);
                }}
              >
                Undo
              </button>
            </div>
          )}
          <div className="gentle-card">
            <Moon size={23} />
            <div>
              <h3>More little worlds, someday.</h3>
              <p>
                Seasonal cosmetic packs may arrive in the future. Real-money
                purchases are not enabled. Your feelings, letters, and
                companionship will always be free.
              </p>
            </div>
          </div>
          <button className="text-button" onClick={() => setTab("garden")}>
            <ArrowLeft size={15} /> Back to my garden
          </button>
        </>
      )}
    </>
  );
}
