import React from "react";
import { useCurrentFrame } from "remotion";
import { CAPTIONS, SCENES } from "../timeline";
import { FPS, P, OUT, pop, ThemeName } from "../util";

const GRAD: Record<ThemeName, { a: string; b: string; glow: string }> = {
  mustard: { a: "#FFFFFF", b: "#FFD25A", glow: "rgba(255,120,20,0.65)" },
  teal: { a: "#FFFFFF", b: "#8DFFE0", glow: "rgba(40,255,200,0.55)" },
  crimson: { a: "#FFFFFF", b: "#FFB547", glow: "rgba(255,70,40,0.7)" },
  slate: { a: "#FFFFFF", b: "#8FE3FF", glow: "rgba(60,200,255,0.6)" },
  charcoal: { a: "#FFFFFF", b: "#FF8A5C", glow: "rgba(255,50,50,0.7)" },
};

const END = 109.62;

/** Upper-left stacked caption: small white line + 2x gradient condensed line. */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const idx = CAPTIONS.reduce((acc, c, i) => (t >= c.t ? i : acc), 0);
  const cap = CAPTIONS[idx];
  const end = CAPTIONS[idx + 1]?.t ?? END;
  const local = t - cap.t;
  const out = P(t, end - 0.14, end, OUT);
  const scene = SCENES.find((s) => t >= s.a && t < s.b) ?? SCENES[SCENES.length - 1];
  const g = GRAD[scene.theme];

  const s1 = P(local, 0, 0.22, OUT);
  const s2 = pop(local, 0.05, 12, 170);
  const size2 = Math.min(104, 930 / (cap.l2.length * 0.5));
  const size1 = Math.round(size2 * 0.48);

  return (
    <div style={{ position: "absolute", left: 68, top: 100, width: 944, opacity: 1 - out, transform: `translateY(${-out * 18}px)` }}>
      <div
        style={{
          fontFamily: "Oswald, sans-serif",
          fontWeight: 700,
          fontSize: size1,
          letterSpacing: 3,
          color: "#fff",
          textTransform: "uppercase",
          opacity: s1,
          transform: `translateX(${(1 - s1) * -50}px)`,
          textShadow: "0 3px 10px rgba(0,0,0,0.65)",
          lineHeight: 1.05,
          whiteSpace: "nowrap",
        }}
      >
        {cap.l1}
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: "Anton, Impact, sans-serif",
          fontSize: size2,
          lineHeight: 1.0,
          letterSpacing: 1,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          transformOrigin: "0% 60%",
          transform: `scale(${0.82 + 0.18 * s2}) translateX(${(1 - Math.min(1, s2)) * -40}px)`,
          opacity: Math.min(1, s2 * 1.5),
          filter: `drop-shadow(0 5px 0 rgba(40,15,0,0.55)) drop-shadow(0 0 22px ${g.glow})`,
        }}
      >
        <span
          style={{
            background: `linear-gradient(180deg, ${g.a} 8%, ${g.b} 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
          }}
        >
          {cap.l2}
        </span>
      </div>
    </div>
  );
};
