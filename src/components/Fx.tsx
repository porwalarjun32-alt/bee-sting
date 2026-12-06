import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, P, OUT, pop, slam, wave, lerp } from "../util";

/** Camera: scale/pan around an origin, optional whip-blur. */
export const Camera: React.FC<{
  z?: number; ox?: number; oy?: number; px?: number; py?: number; blur?: number; rot?: number; children: React.ReactNode;
}> = ({ z = 1, ox = 540, oy = 960, px = 0, py = 0, blur = 0, rot = 0, children }) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${ox}px ${oy}px`,
      transform: `translate(${px}px, ${py}px) scale(${z}) rotate(${rot}deg)`,
      filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Rubber stamp that slams down. */
export const Stamp: React.FC<{
  text: string; x: number; y: number; t: number; at: number; color?: string; size?: number; rot?: number;
}> = ({ text, x, y, t, at, color = "#E0182D", size = 120, rot = -9 }) => {
  if (t < at) return null;
  const s = slam(t, at);
  const k = t - at;
  const shake = k < 0.35 ? wave(k, 14) * (1 - k / 0.35) * 8 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) translateX(${shake}px) rotate(${rot}deg) scale(${lerp(3.2, 1, Math.min(1, s))})`,
        opacity: Math.min(1, s * 2),
        border: `${Math.round(size * 0.08)}px solid ${color}`,
        borderRadius: 18,
        padding: `${size * 0.08}px ${size * 0.3}px`,
        color,
        fontFamily: "Anton, Impact, sans-serif",
        fontSize: size,
        letterSpacing: 4,
        whiteSpace: "nowrap",
        background: "rgba(255,245,230,0.12)",
        textShadow: "0 3px 0 rgba(0,0,0,0.25)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
};

/** Hand-drawn red cross that strokes itself in. */
export const RedX: React.FC<{ x: number; y: number; size: number; t: number; at: number; color?: string }> = ({
  x, y, size, t, at, color = "#FF1F3D",
}) => {
  if (t < at) return null;
  const p1 = P(t, at, at + 0.14, OUT);
  const p2 = P(t, at + 0.12, at + 0.26, OUT);
  const sw = 15;
  const k = t - at;
  const sc = 1 + (k < 0.4 ? wave(k, 6) * 0.06 * (1 - k / 0.4) : 0);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${sc})`, filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.5))" }}
    >
      <line x1="12" y1="12" x2={12 + 76 * p1} y2={12 + 76 * p1} stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <line x1="88" y1="12" x2={88 - 76 * p2} y2={12 + 76 * p2} stroke={color} strokeWidth={sw} strokeLinecap="round" />
    </svg>
  );
};

export const StepBadge: React.FC<{ n: string; x: number; y: number; t: number; at?: number; size?: number }> = ({
  n, x, y, t, at = 0, size = 190,
}) => {
  const s = pop(t, at, 9, 150);
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, #FFF6DE, #F2D88E)",
        border: "8px solid #1a1a1a",
        boxShadow: "0 14px 28px rgba(0,0,0,0.45)",
        transform: `scale(${s}) rotate(${(1 - Math.min(1, s)) * -80 + wave(t, 0.4) * 3}deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        lineHeight: 0.9,
      }}
    >
      <div style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: size * 0.17, letterSpacing: 3, color: "#333" }}>STEP</div>
      <div style={{ fontFamily: "Anton, sans-serif", fontSize: size * 0.58, color: "#D3182E" }}>{n}</div>
    </div>
  );
};

/** Small label chip. */
export const Chip: React.FC<{ text: string; x: number; y: number; t: number; at: number; bg?: string; color?: string; size?: number }> = ({
  text, x, y, t, at, bg = "#FFF3D1", color = "#222", size = 56,
}) => {
  const s = pop(t, at, 10, 140);
  if (t < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${s}) rotate(${wave(t, 0.3, x) * 1.5}deg)`,
        background: bg,
        color,
        padding: `${size * 0.2}px ${size * 0.55}px`,
        borderRadius: 999,
        border: "5px solid #1a1a1a",
        fontFamily: "Anton, sans-serif",
        fontSize: size,
        letterSpacing: 2,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 22px rgba(0,0,0,0.4)",
      }}
    >
      {text}
    </div>
  );
};

/** Brass flip counter (like the reference). value computed per frame by caller. */
export const FlipCounter: React.FC<{
  x: number; y: number; valueAt: (frame: number) => number; suffix?: string; digits?: number; scale?: number; tint?: string;
}> = ({ x, y, valueAt, suffix = "s", digits = 2, scale = 1, tint = "#FF4A3D" }) => {
  const f = useCurrentFrame();
  const str = String(Math.max(0, Math.round(valueAt(f)))).padStart(digits, "0");
  const cells = str.split("").map((ch, i) => {
    let age = 99;
    for (let k = 0; k < 6; k++) {
      const prev = String(Math.max(0, Math.round(valueAt(f - k - 1)))).padStart(digits, "0");
      if (prev[i] !== ch) { age = k; break; }
    }
    return { ch, sy: age < 6 ? 0.2 + 0.8 * (age / 5) : 1 };
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${scale})`,
        display: "flex",
        gap: 14,
        padding: "14px 22px",
        borderRadius: 22,
        background: "linear-gradient(180deg,#e6c27a,#9a6b25 55%,#6d4713)",
        boxShadow: "0 18px 30px rgba(0,0,0,0.5), inset 0 2px 3px rgba(255,255,255,0.5)",
      }}
    >
      {cells.map((c, i) => (
        <div
          key={i}
          style={{
            width: 118,
            height: 170,
            borderRadius: 14,
            background: "linear-gradient(180deg,#f4efe4 0%,#f4efe4 49%,#d8d1c2 51%,#f8f4ea 100%)",
            boxShadow: "inset 0 0 14px rgba(0,0,0,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: "Anton, sans-serif", fontSize: 150, color: "#1d1d1d", transform: `scaleY(${c.sy})` }}>{c.ch}</div>
        </div>
      ))}
      <div style={{ alignSelf: "center", fontFamily: "Anton, sans-serif", fontSize: 96, color: "#2b1a06", marginLeft: 4, textShadow: `0 0 18px ${tint}` }}>{suffix}</div>
    </div>
  );
};

/** Paper speech bubble with a tail. */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; t: number; at: number; tailX: number; tailY: number; children: React.ReactNode }> = ({
  x, y, w, h, t, at, tailX, tailY, children,
}) => {
  const s = pop(t, at, 9, 120);
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) scale(${s}) rotate(${wave(t, 0.35) * 2.2 + 3}deg)`, filter: "drop-shadow(0 16px 24px rgba(0,0,0,0.45))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#FFF6E2", border: "8px solid #1c1c1c", borderRadius: 64 }} />
      <div
        style={{
          position: "absolute",
          left: tailX,
          top: tailY,
          width: 70,
          height: 70,
          background: "#FFF6E2",
          borderLeft: "8px solid #1c1c1c",
          borderBottom: "8px solid #1c1c1c",
          transform: "rotate(-40deg) skew(12deg)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>{children}</div>
    </div>
  );
};
