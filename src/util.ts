import { Easing, interpolate, spring } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TOTAL = 3289; // 109.62 s
export const OVERLAP = 7; // frames a scene is held under the next one

export const sec = (s: number) => Math.round(s * FPS);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const OUT = Easing.out(Easing.cubic);
export const IN = Easing.in(Easing.cubic);
export const INOUT = Easing.inOut(Easing.cubic);
export const EXPO_IN = Easing.in(Easing.exp);

/** clamped 0..1 progress of t between a and b */
export const P = (t: number, a: number, b: number, e: (n: number) => number = INOUT) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** bouncy entrance, 0 -> ~1 (overshoots). t in seconds */
export const pop = (t: number, delay = 0, damping = 11, stiffness = 130) =>
  spring({ frame: Math.max(0, t - delay) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

/** hard "slam": 0 -> 1 fast with small overshoot */
export const slam = (t: number, delay = 0) =>
  spring({ frame: Math.max(0, t - delay) * FPS, fps: FPS, config: { damping: 9, stiffness: 260, mass: 0.6 } });

export const wave = (t: number, hz = 1, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);

export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type ThemeName = "mustard" | "teal" | "crimson" | "slate" | "charcoal";
