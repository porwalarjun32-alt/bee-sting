import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { AssetName, aspect, src } from "../assets";
import { FPS, wave } from "../util";

export interface CutProps {
  name: AssetName;
  /** screen position of the anchor point */
  x: number;
  y: number;
  /** rendered width in px (height follows aspect) */
  w: number;
  /** anchor as fraction of the image (0..1) – also the pivot for rotate/scale */
  anchor?: [number, number];
  rot?: number;
  scale?: number;
  sx?: number;
  sy?: number;
  opacity?: number;
  flipX?: boolean;
  /** continuous micro-motion */
  floatAmp?: number;
  floatSpeed?: number;
  sway?: number;
  breathe?: number;
  phase?: number;
  shadow?: boolean;
  filter?: string;
  blend?: React.CSSProperties["mixBlendMode"];
  /** overlay content positioned in % of the image box */
  children?: React.ReactNode;
}

/** One isolated cutout PNG with soft drop shadow + built-in micro motion. */
export const Cut: React.FC<CutProps> = ({
  name, x, y, w, anchor = [0.5, 0.5], rot = 0, scale = 1, sx = 1, sy = 1, opacity = 1,
  flipX = false, floatAmp = 0, floatSpeed = 1, sway = 0, breathe = 0, phase = 0,
  shadow = true, filter = "", blend, children,
}) => {
  const t = useCurrentFrame() / FPS;
  const h = w * aspect(name);
  const fy = wave(t, 0.35 * floatSpeed, phase) * floatAmp;
  const fx = wave(t, 0.27 * floatSpeed, phase + 0.3) * floatAmp * 0.45;
  const sw = wave(t, 0.25 * floatSpeed, phase + 0.1) * sway;
  const br = 1 + wave(t, 0.55, phase) * breathe;
  const sh = shadow ? "drop-shadow(0 16px 24px rgba(0,0,0,0.45))" : "";
  return (
    <div
      style={{
        position: "absolute",
        left: x - anchor[0] * w + fx,
        top: y - anchor[1] * h + fy,
        width: w,
        height: h,
        opacity,
        filter: `${sh} ${filter}`.trim() || undefined,
        mixBlendMode: blend,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${anchor[0] * 100}% ${anchor[1] * 100}%`,
          transform: `rotate(${rot + sw}deg) scale(${scale * br * (flipX ? -1 : 1) * sx}, ${scale * br * sy})`,
        }}
      >
        <Img src={src(name)} style={{ width: "100%", height: "100%", display: "block" }} />
        {children ? <div style={{ position: "absolute", inset: 0 }}>{children}</div> : null}
      </div>
    </div>
  );
};

/** Glowing dot / blob used for venom, bacteria, nerves. */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; opacity?: number; blur?: number }> = ({
  x, y, r, color, opacity = 1, blur = 0,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, ${color} 28%, transparent 72%)`,
      opacity,
      filter: blur ? `blur(${blur}px)` : undefined,
    }}
  />
);
