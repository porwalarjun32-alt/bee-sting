import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { FPS, ThemeName, wave } from "../util";

const THEMES: Record<ThemeName, { c0: string; c1: string; c2: string; line: string }> = {
  mustard: { c0: "#EDBD42", c1: "#D9A520", c2: "#8E600C", line: "rgba(80,45,0,0.10)" },
  teal: { c0: "#2C8A80", c1: "#1B6B63", c2: "#0A3532", line: "rgba(0,0,0,0.10)" },
  crimson: { c0: "#B02A3C", c1: "#8F1D2C", c2: "#3E0A13", line: "rgba(0,0,0,0.12)" },
  slate: { c0: "#3C4650", c1: "#262E36", c2: "#0E1317", line: "rgba(255,255,255,0.05)" },
  charcoal: { c0: "#5A1622", c1: "#2A1218", c2: "#0B0809", line: "rgba(255,255,255,0.04)" },
};

/** Code-generated textured paper backdrop with slow parallax drift. */
export const Backdrop: React.FC<{ kind: ThemeName; pulse?: number }> = ({ kind, pulse = 0 }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const th = THEMES[kind];
  const drift = f * 0.35;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ background: `radial-gradient(130% 80% at 50% ${42 + wave(t, 0.05) * 4}%, ${th.c0} 0%, ${th.c1} 52%, ${th.c2} 100%)` }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, ${th.line} 0px, ${th.line} 2px, transparent 2px, transparent 118px)`,
          backgroundPositionY: drift,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("tex/grain.png")})`,
          backgroundSize: "512px 512px",
          backgroundPosition: `${drift * 0.6}px ${drift}px`,
          mixBlendMode: "overlay",
          opacity: 0.42,
        }}
      />
      {pulse > 0 ? (
        <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 50% 50%, transparent 40%, rgba(255,20,40,${pulse}) 100%)` }} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Global film grain + vignette + top scrim (sits above scenes, below captions). */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("tex/grain.png")})`,
          backgroundSize: "512px 512px",
          backgroundPosition: `${(f * 97) % 512}px ${(f * 53) % 512}px`,
          mixBlendMode: "soft-light",
          opacity: 0.35,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(95% 75% at 50% 50%, transparent 50%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.18) 14%, transparent 26%)" }} />
    </AbsoluteFill>
  );
};

export const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      width: "100%",
      top: 1690,
      textAlign: "center",
      fontFamily: "Oswald, sans-serif",
      fontWeight: 700,
      fontSize: 44,
      letterSpacing: 4,
      color: "#fff",
      opacity: 0.35,
      textShadow: "0 2px 8px rgba(0,0,0,0.5)",
    }}
  >
    @UntoldNazara
  </div>
);
