import React from "react";
import { Cut } from "./Cut";
import { aspect } from "../assets";
import { useCurrentFrame } from "remotion";
import { FPS } from "../util";

/** Bee built from two cutouts (body + wings) so the wings can flap. Origin = stinger tip. */
export const Bee: React.FC<{ x: number; y: number; rot?: number; s?: number; flapHz?: number; opacity?: number }> = ({
  x, y, rot = 0, s = 1, flapHz = 9, opacity = 1,
}) => {
  const t = useCurrentFrame() / FPS;
  const bw = 170 * s;
  const bh = bw * aspect("B1-bee-body");
  const flap = 0.22 + 0.78 * Math.abs(Math.sin(t * Math.PI * flapHz));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, transformOrigin: "0 0", opacity }}>
      <Cut name="B2-bee-wings" x={0} y={-bh * 0.66} w={360 * s} sy={flap} opacity={0.88} shadow={false} />
      <Cut name="B1-bee-body" x={0} y={0} w={bw} anchor={[0.5, 1]} />
    </div>
  );
};
