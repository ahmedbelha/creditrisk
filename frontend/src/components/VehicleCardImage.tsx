import React from "react";
import { Zap, Fuel, Shield } from "lucide-react";

interface VehicleCardImageProps {
  brand: string;
  model: string;
  trim?: string;
}

// ─── Brand identity: colors, tagline, font style ─────────────────────────────
interface BrandIdentity {
  /** Main brand color used for the large name text */
  nameColor: string;
  /** Gradient for the card background */
  bgGradient: string;
  /** Thin accent line color */
  accentLine: string;
  /** Short brand tagline shown below the name */
  tagline: string;
  /** Font weight for the brand name */
  fontWeight: number;
  /** Letter spacing for the brand name */
  letterSpacing: string;
  /** Optional second color for a gradient text effect (CSS) */
  nameGradient?: string;
  /** Segment badge color */
  segmentColor: string;
}

const brandIdentity: Record<string, BrandIdentity> = {
  "Mercedes-Benz": {
    nameColor: "#1a1a1a",
    bgGradient: "linear-gradient(145deg, #f0f0f0 0%, #fafafa 55%, #e8e8e8 100%)",
    accentLine: "#888",
    tagline: "The best or nothing.",
    fontWeight: 300,
    letterSpacing: "0.18em",
    segmentColor: "#555",
  },
  BMW: {
    nameColor: "#1c69d4",
    bgGradient: "linear-gradient(145deg, #dbeafe 0%, #eff6ff 55%, #f0f7ff 100%)",
    accentLine: "#1c69d4",
    tagline: "Sheer Driving Pleasure.",
    fontWeight: 800,
    letterSpacing: "0.04em",
    nameGradient: "linear-gradient(90deg, #1c69d4 0%, #1e3a8a 100%)",
    segmentColor: "#1c69d4",
  },
  Audi: {
    nameColor: "#bb0a21",
    bgGradient: "linear-gradient(145deg, #fdecea 0%, #fff5f5 55%, #fff 100%)",
    accentLine: "#bb0a21",
    tagline: "Vorsprung durch Technik.",
    fontWeight: 900,
    letterSpacing: "0.12em",
    segmentColor: "#bb0a21",
  },
  Toyota: {
    nameColor: "#eb0a1e",
    bgGradient: "linear-gradient(145deg, #ffe8eb 0%, #fff5f5 55%, #fff 100%)",
    accentLine: "#eb0a1e",
    tagline: "Let's Go Places.",
    fontWeight: 800,
    letterSpacing: "0.06em",
    segmentColor: "#eb0a1e",
  },
  Volkswagen: {
    nameColor: "#001e50",
    bgGradient: "linear-gradient(145deg, #e8eef5 0%, #f0f4fa 55%, #f8faff 100%)",
    accentLine: "#001e50",
    tagline: "Das Auto.",
    fontWeight: 700,
    letterSpacing: "0.08em",
    segmentColor: "#001e50",
  },
  Porsche: {
    nameColor: "#d5001c",
    bgGradient: "linear-gradient(145deg, #fff8f0 0%, #fff5f0 55%, #fff 100%)",
    accentLine: "#d5001c",
    tagline: "There is no substitute.",
    fontWeight: 900,
    letterSpacing: "0.14em",
    segmentColor: "#d5001c",
  },
  Tesla: {
    nameColor: "#cc0000",
    bgGradient: "linear-gradient(145deg, #1a1a1a 0%, #2a2a2a 55%, #1f1f1f 100%)",
    accentLine: "#cc0000",
    tagline: "Accelerating the world to sustainable energy.",
    fontWeight: 300,
    letterSpacing: "0.22em",
    segmentColor: "#cc0000",
  },
  Kia: {
    nameColor: "#05141f",
    bgGradient: "linear-gradient(145deg, #e8eef5 0%, #f0f4fa 55%, #f8faff 100%)",
    accentLine: "#05141f",
    tagline: "Movement that inspires.",
    fontWeight: 900,
    letterSpacing: "0.1em",
    segmentColor: "#05141f",
  },
  "Land Rover": {
    nameColor: "#004225",
    bgGradient: "linear-gradient(145deg, #e8f5f0 0%, #f0faf5 55%, #f8fff8 100%)",
    accentLine: "#004225",
    tagline: "Above and Beyond.",
    fontWeight: 700,
    letterSpacing: "0.1em",
    segmentColor: "#004225",
  },
  Peugeot: {
    nameColor: "#004b87",
    bgGradient: "linear-gradient(145deg, #e8eef5 0%, #f0f4fa 55%, #f8faff 100%)",
    accentLine: "#004b87",
    tagline: "Motion & e-motion.",
    fontWeight: 800,
    letterSpacing: "0.08em",
    segmentColor: "#004b87",
  },
  Nissan: {
    nameColor: "#c41e3a",
    bgGradient: "linear-gradient(145deg, #fdecea 0%, #fff5f5 55%, #fff 100%)",
    accentLine: "#c41e3a",
    tagline: "Innovation that excites.",
    fontWeight: 800,
    letterSpacing: "0.06em",
    segmentColor: "#c41e3a",
  },
  Mazda: {
    nameColor: "#b3212e",
    bgGradient: "linear-gradient(145deg, #fdecea 0%, #fff5f5 55%, #fff 100%)",
    accentLine: "#b3212e",
    tagline: "Zoom-Zoom.",
    fontWeight: 700,
    letterSpacing: "0.1em",
    segmentColor: "#b3212e",
  },
};

const defaultIdentity: BrandIdentity = {
  nameColor: "#1d4ed8",
  bgGradient: "linear-gradient(145deg, #dbeafe 0%, #eff6ff 55%, #fff 100%)",
  accentLine: "#1d4ed8",
  tagline: "Premium Lease Vehicle.",
  fontWeight: 700,
  letterSpacing: "0.08em",
  segmentColor: "#1d4ed8",
};

// ─── Vehicle category ─────────────────────────────────────────────────────────
type VehicleCategory = "sedan" | "suv" | "electric" | "truck" | "hatchback" | "sports";

function getVehicleCategory(brand: string, model: string): VehicleCategory {
  const lower = model.toLowerCase();
  const electricModels = ["model s","model 3","model x","model y","e-tron","id.4","ariya","taycan","ev6","e-208"];
  if (electricModels.some(k => lower.includes(k))) return "electric";
  const suvModels = ["x1","x3","x5","x6","q3","q5","q7","glc","gle","rav4","qashqai","karoq","sportage","sorento","formentor","wrangler","compass","range rover","discovery","defender","tiguan","t-roc","tucson","kona","cx-5","cx-30","cx-60","3008","x-trail","juke","macan","cayenne"];
  if (suvModels.some(k => lower.includes(k))) return "suv";
  if (["hilux","ranger","l200"].some(k => lower.includes(k))) return "truck";
  if (["911","m3","stinger","mx-5","panamera"].some(k => lower.includes(k))) return "sports";
  if (["yaris","fabia","golf","polo","ibiza","fiesta","corsa","208","clio","a1","a3","118","116","120"].some(k => lower.includes(k))) return "hatchback";
  return "sedan";
}

const CATEGORY_LABELS: Record<VehicleCategory, string> = {
  sedan: "Sedan", suv: "SUV", electric: "Electric", truck: "Truck", hatchback: "Hatchback", sports: "Sports",
};

// ─── Tesla dark-mode text helper ──────────────────────────────────────────────
function isTesla(brand: string) { return brand === "Tesla"; }

// ─── Main component ───────────────────────────────────────────────────────────
export default function VehicleCardImage({ brand, model, trim }: VehicleCardImageProps) {
  const id = brandIdentity[brand] || defaultIdentity;
  const category = getVehicleCategory(brand, model);
  const dark = isTesla(brand);

  // Text colors adapt for dark (Tesla) background
  const subtleText  = dark ? "rgba(255,255,255,0.45)" : "#94a3b8";
  const taglineText = dark ? "rgba(255,255,255,0.6)"  : "#64748b";
  const dividerColor = dark ? "rgba(255,255,255,0.12)" : `${id.accentLine}20`;

  return (
    <div
      style={{
        borderRadius: "12px 12px 0 0",
        overflow: "hidden",
        background: id.bgGradient,
        minHeight: 210,
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        position: "relative",
        borderBottom: `1px solid ${id.accentLine}22`,
      }}
    >
      {/* ── Dot-grid texture ── */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        opacity: dark ? 0.15 : 0.2,
        backgroundImage: `radial-gradient(${id.accentLine}50 1px, transparent 1px)`,
        backgroundSize: "20px 20px",
      }} />

      {/* ── Decorative glow blobs ── */}
      <div style={{ position: "absolute", top: -70, right: -70, width: 260, height: 260, borderRadius: "50%", background: `${id.accentLine}09`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -50, left: -50, width: 200, height: 200, borderRadius: "50%", background: `${id.accentLine}06`, pointerEvents: "none" }} />

      {/* ── Top accent bar ── */}
      <div style={{ height: 3, background: id.nameGradient || id.accentLine, flexShrink: 0 }} />

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "22px 28px 18px", position: "relative", zIndex: 1 }}>

        {/* Category + available row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "4px 11px", borderRadius: 20,
            background: `${id.segmentColor}14`,
            color: id.segmentColor,
            fontSize: "0.68rem", fontWeight: 700,
            textTransform: "uppercase", letterSpacing: "0.7px",
            border: `1px solid ${id.segmentColor}22`,
          }}>
            {category === "electric" ? <Zap size={10} /> : <Fuel size={10} />}
            {CATEGORY_LABELS[category]}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.68rem", color: "#16a34a", fontWeight: 600 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", display: "inline-block", boxShadow: "0 0 0 2px #bbf7d0" }} />
            Available
          </div>
        </div>

        {/* ── BRAND NAME — the hero element ── */}
        <div style={{ marginBottom: 6 }}>
          {id.nameGradient ? (
            <span style={{
              display: "block",
              fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
              fontWeight: id.fontWeight,
              letterSpacing: id.letterSpacing,
              lineHeight: 1.1,
              background: id.nameGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontFamily: "'Segoe UI', system-ui, sans-serif",
            }}>
              {brand.toUpperCase()}
            </span>
          ) : (
            <span style={{
              display: "block",
              fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
              fontWeight: id.fontWeight,
              letterSpacing: id.letterSpacing,
              lineHeight: 1.1,
              color: id.nameColor,
              fontFamily: "'Segoe UI', system-ui, sans-serif",
            }}>
              {brand.toUpperCase()}
            </span>
          )}
        </div>

        {/* Tagline */}
        <p style={{ margin: "0 0 16px", fontSize: "0.75rem", color: taglineText, fontStyle: "italic", letterSpacing: "0.02em" }}>
          {id.tagline}
        </p>

        {/* Divider */}
        <div style={{ height: 1, background: dividerColor, marginBottom: 14 }} />

        {/* Model + trim row */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <span style={{
            fontSize: "1.05rem", fontWeight: 700,
            color: dark ? "rgba(255,255,255,0.9)" : id.accentLine,
            letterSpacing: "0.02em",
          }}>
            {model}
          </span>
          {trim && (
            <span style={{ fontSize: "0.78rem", color: subtleText, fontWeight: 500 }}>
              · {trim}
            </span>
          )}
        </div>
      </div>

      {/* ── Bottom lease badge strip ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 28px",
        background: dark ? "rgba(255,255,255,0.05)" : `${id.accentLine}08`,
        borderTop: `1px solid ${dividerColor}`,
        position: "relative", zIndex: 1,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.68rem", fontWeight: 700, color: dark ? "rgba(255,255,255,0.55)" : id.segmentColor, textTransform: "uppercase", letterSpacing: "0.5px" }}>
          <Shield size={11} />
          Compass Drive Finance
        </div>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "3px 10px", borderRadius: 12,
          background: "rgba(29,78,216,0.1)",
          color: "#1d4ed8",
          fontSize: "0.65rem", fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.4px",
        }}>
          ✓ Premium Lease
        </div>
      </div>
    </div>
  );
}
