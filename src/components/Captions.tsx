import React from "react";
import { useCurrentFrame } from "remotion";
import { CAPTIONS, SCENES } from "../timeline";
import { FPS, P, OUT, pop, ThemeName } from "../util";

/** solid Line-2 colour per scene mood (no gradients / background-clip: they fail in headless Chromium) */
const L2: Record<ThemeName, string> = {
  mustard: "#FF5252",
  teal: "#FFD166",
  crimson: "#FFD166",
  slate: "#5CE1E6",
  charcoal: "#FFD166",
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
  const c2 = L2[scene.theme];

  const s1 = P(local, 0, 0.22, OUT);
  const s2 = pop(local, 0.05, 12, 170);
  const size2 = Math.min(104, 930 / (cap.l2.length * 0.5));
  const size1 = Math.round(size2 * 0.48);

  return (
    <div style={{ position: "absolute", left: 68, top: 110, width: 944, opacity: 1 - out, transform: `translateY(${-out * 18}px)` }}>
      <div
        style={{
          fontFamily: "Oswald, sans-serif",
          fontWeight: 700,
          fontSize: size1,
          letterSpacing: 3,
          color: "#FFFFFF",
          textTransform: "uppercase",
          opacity: s1,
          transform: `translateX(${(1 - s1) * -50}px)`,
          WebkitTextStroke: "2px rgba(15,8,0,0.9)",
          paintOrder: "stroke fill",
          textShadow: "0 4px 0 rgba(0,0,0,0.75), 0 6px 14px rgba(0,0,0,0.65)",
          lineHeight: 1.2,
          paddingTop: 6,
          whiteSpace: "nowrap",
        }}
      >
        {cap.l1}
      </div>
      <div
        style={{
          marginTop: 4,
          fontFamily: "Anton, Impact, sans-serif",
          fontSize: size2,
          lineHeight: 1.1,
          letterSpacing: 1,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          transformOrigin: "0% 60%",
          transform: `scale(${0.82 + 0.18 * s2}) translateX(${(1 - Math.min(1, s2)) * -40}px)`,
          opacity: Math.min(1, s2 * 1.5),
          color: c2,
          WebkitTextStroke: "4px rgba(20,8,0,0.92)",
          paintOrder: "stroke fill",
          textShadow: "0 6px 0 rgba(0,0,0,0.8), 0 10px 22px rgba(0,0,0,0.6)",
        }}
      >
        {cap.l2}
      </div>
    </div>
  );
};
