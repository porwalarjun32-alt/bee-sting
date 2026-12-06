import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Cut, Glow } from "../components/Cut";
import { Bee } from "../components/Bee";
import { Camera, Chip, FlipCounter, RedX } from "../components/Fx";
import { src, aspect } from "../assets";
import { EXPO_IN, FPS, IN, INOUT, OUT, P, lerp, pop, slam, wave } from "../util";

const useT = () => useCurrentFrame() / FPS;

/* ───────────────────────── 0:00 – 0:06  HOOK ───────────────────────── */
export const Hook: React.FC = () => {
  const t = useT();
  // pose 1 slides up from the bottom, leaves at 2.0 s; pose 2 enters from the right
  const p1 = pop(t, 0, 12, 100);
  const out1 = P(t, 1.85, 2.3, IN);
  const p2 = pop(t, 2.0, 13, 110);
  const SX = 251, SY = 1320; // sting spot on screen (inside pose 2 forearm)

  // magnifier (single use, 2–5 s)
  const mIn = P(t, 1.9, 3.0, OUT);
  const mOut = P(t, 4.3, 4.9, IN);
  const mx = lerp(1350, SX + 24, mIn) + wave(t, 0.9) * 14 * mIn + mOut * 1100;
  const my = lerp(640, SY - 6, mIn) + wave(t, 1.1) * 10 * mIn - mOut * 900;
  const lensR = 198;
  const MW = 560;
  const mScale = MW / 895;

  // key hand
  const kIn = pop(t, 3.4, 14, 90);
  const rub = t > 4.1 ? wave(t - 4.1, 2.4) : 0;
  const kx = lerp(1450, 262, Math.min(1.04, kIn)) + rub * 16;
  const ky = SY + 8 + (t > 4.1 ? wave(t, 3.1) * 20 : 0);
  const kRot = -5 + (t > 4.1 ? wave(t, 2.4) * 3 : 0);

  const weltP = pop(t, 2.5, 9, 140);
  const z = 1 + 0.04 * P(t, 0, 2, INOUT) + 0.36 * P(t, 2.6, 5.2, INOUT) + 2.2 * EXPO_IN(P(t, 5.3, 5.98, (n) => n));
  const blur = 16 * P(t, 5.45, 5.98, (n) => n);

  return (
    <>
      <Backdrop kind="mustard" />
      <Camera z={z} ox={SX} oy={SY} blur={blur}>
        {/* thinking "?" floaters */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 120 + i * 360, top: 760 + wave(t, 0.5, i * 0.3) * 24 - i * 30, fontFamily: "Anton", fontSize: 150 - i * 20,
            color: "#FFF3D1", opacity: (0.55 - i * 0.1) * (1 - out1), transform: `rotate(${-14 + i * 14}deg) scale(${pop(t, 0.5 + i * 0.25)})`, textShadow: "0 8px 0 rgba(90,50,0,0.45)" }}>?</div>
        ))}
        {t < 2.35 && (
          <Cut name="C1-thinking" x={540 - out1 * 1100} y={1990 + (1 - p1) * 900} w={800} anchor={[0.5, 1]} sway={1.2} breathe={0.006} floatAmp={6} />
        )}
        {t >= 1.95 && (
          <Cut name="C2-hold-arm" x={540 + (1 - Math.min(1.05, p2)) * 1250} y={1990} w={800} anchor={[0.5, 1]} sway={0.8} breathe={0.005}>
            <div style={{ position: "absolute", left: "13.9%", top: "47.8%", width: "9%", transform: `translate(-50%,-50%) scale(${weltP})`, opacity: Math.min(1, weltP) }}>
              <Img src={src("A2-welt")} style={{ width: "100%", display: "block", filter: "saturate(1.15)" }} />
            </div>
          </Cut>
        )}
        {/* magnifier lens content + frame */}
        {t > 1.9 && t < 5.0 && (
          <>
            <div style={{ position: "absolute", left: mx - lensR, top: my - lensR, width: lensR * 2, height: lensR * 2, borderRadius: "50%", overflow: "hidden",
              background: "radial-gradient(circle, #8a5638 0%, #6e4128 100%)" }}>
              <Img src={src("A2-welt")} style={{ position: "absolute", left: -lensR * 0.15, top: -lensR * 0.15, width: lensR * 2.3, height: lensR * 2.3, transform: `scale(${1 + wave(t, 0.8) * 0.03})` }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.35) 0%, transparent 38%)" }} />
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: `inset 0 0 ${24 + wave(t, 2) * 8}px rgba(255,0,40,0.55)` }} />
            </div>
            <Cut name="M1-magnifier" x={mx} y={my} w={MW} anchor={[382 / 895, 390 / 1241]} rot={-8 + wave(t, 0.7) * 3} />
          </>
        )}
        {/* hand pressing the iron key */}
        {t >= 3.35 && <Cut name="H1-hand-key" x={kx} y={ky} w={1000} anchor={[0, 0.42]} rot={kRot} floatAmp={3} />}
      </Camera>
      {/* key + padlock props (outside the camera so they keep their size) */}
      {t > 1.1 && t < 5.7 && (
        <div style={{ opacity: 1 - P(t, 5.2, 5.6, (n) => n) }}>
          <Cut name="K1-key" x={140} y={590} w={130} rot={18 + wave(t, 0.6) * 4} scale={pop(t, 1.2, 9, 150)} floatAmp={6} />
          <Cut name="L1-padlock" x={340} y={620} w={170} rot={-8 + wave(t, 0.5, 0.3) * 4} scale={pop(t, 4.0, 8, 160)} floatAmp={6} />
        </div>
      )}
    </>
  );
};

/* ───────────────────────── 0:06 – 0:10.8  30-SECOND DANGER ───────────────────────── */
export const Danger30: React.FC = () => {
  const t = useT();
  const z = lerp(2.4, 1, OUT(P(t, 0, 0.55, (n) => n))) + 0.08 * P(t, 0.55, 4.8, INOUT);
  const blur = 14 * (1 - P(t, 0, 0.5, OUT));
  const sw = slam(t, 0.35);
  const run = P(t, 0.8, 4.6, (n) => n) * 30; // seconds on dial
  const whole = Math.floor(run);
  const frac = run - whole;
  const angle = 6 * (whole + OUT(P(frac, 0, 0.25, (n) => n)));
  const pulse = 0.18 + 0.14 * wave(t, 1.3);
  const R = 280, CX = 280, CY = 442;
  const rad = (a: number) => ((a - 90) * Math.PI) / 180;
  const nx = CX + Math.cos(rad(angle)) * R * 0.74;
  const ny = CY + Math.sin(rad(angle)) * R * 0.74;
  const arcR = R * 0.9;
  const end = rad(angle);
  const large = angle > 180 ? 1 : 0;
  const arc = angle > 0.5 ? `M ${CX} ${CY - arcR} A ${arcR} ${arcR} 0 ${large} 1 ${CX + Math.cos(end) * arcR} ${CY + Math.sin(end) * arcR}` : "";
  return (
    <>
      <Backdrop kind="crimson" pulse={pulse} />
      <Camera z={z} ox={540} oy={1000} blur={blur}>
        {/* danger welt with expanding rings */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2].map((i) => {
            const k = ((t + i * 0.4) % 1.2) / 1.2;
            return <circle key={i} cx={700} cy={1330} r={250 + k * 220} fill="none" stroke="#FF2D45" strokeWidth={14 * (1 - k) + 2} opacity={0.9 * (1 - k)} />;
          })}
          <circle cx={700} cy={1330} r={262} fill="none" stroke="#FF2D45" strokeWidth={10 + wave(t, 1.6) * 4} opacity={0.85} style={{ filter: "drop-shadow(0 0 16px #ff1f3d)" }} />
        </svg>
        <Cut name="A2-welt" x={700} y={1330} w={470} floatAmp={8} breathe={0.025} />
        {t > 0.3 && (
          <Cut name="O1-stopwatch" x={330} y={790} w={470} scale={1 + (1 - Math.min(1, sw)) * 1.5} opacity={Math.min(1, sw * 2)} rot={-6 + wave(t, 1.1) * 1.2} floatAmp={6}>
            <svg viewBox="0 0 560 722" width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
              {arc && <path d={arc} stroke="#E0182D" strokeWidth={22} fill="none" opacity={0.55} strokeLinecap="round" />}
              <line x1={CX - Math.cos(rad(angle)) * 40} y1={CY - Math.sin(rad(angle)) * 40} x2={nx} y2={ny} stroke="#D3122A" strokeWidth={9} strokeLinecap="round" />
              <circle cx={CX} cy={CY} r={16} fill="#D3122A" stroke="#fff" strokeWidth={4} />
            </svg>
          </Cut>
        )}
        <FlipCounter x={540} y={1610} valueAt={(f) => Math.round(30 * P(f / FPS, 0.8, 4.6, (n) => n))} suffix="s" scale={0.62} />
      </Camera>
    </>
  );
};

/* ───────────────────────── 0:10.8 – 0:16.5  NOT A NEEDLE (zoom on stinger, then compare) ───────────────────────── */
export const Barbs: React.FC = () => {
  const t = useT();
  const e = P(t, 2.1, 3.4, INOUT); // stinger slides right + needle slides in
  const SH = lerp(1350, 1120, e);
  const SW = SH * (300 / 1372);
  const sx = lerp(540, 770, e);
  const sy = lerp(1180, 1150, e);
  const top = sy - SH / 2;
  const ys = [0.5, 0.62, 0.74, 0.86].map((f) => top + f * SH);
  const pIn = pop(t, 0.05, 13, 90);
  const z = t < 2.2 ? lerp(0.78, 1.22, OUT(P(t, 0, 2.1, (n) => n))) : lerp(1.22, 1.0, INOUT(P(t, 2.2, 3.4, (n) => n))) + 0.12 * P(t, 3.4, 5.7, INOUT);
  const needleX = lerp(-160, 290, OUT(P(t, 2.15, 3.3, (n) => n)));
  const NH = 1100;
  return (
    <>
      <Backdrop kind="teal" />
      <Camera z={z} ox={540} oy={1250} blur={t < 0.3 ? 8 * (1 - t / 0.3) : 0}>
        <Cut name="N1-needle" x={needleX} y={1150} w={NH * (88 / 1336)} floatAmp={6} sway={0.8} />
        <Cut name="ST1-stinger" x={sx} y={sy + (1 - Math.min(1, pIn)) * 700} w={SW} floatAmp={7} sway={0.8} />
        {/* small crossed badge by the needle (not covering it) */}
        {t > 3.6 && (
          <div style={{ position: "absolute", left: 290 + 70, top: 640, width: 110, height: 110, borderRadius: "50%", background: "#E4122C", border: "6px solid #fff",
            transform: `scale(${pop(t, 3.6, 9, 160)})`, boxShadow: "0 10px 20px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={60} height={60} viewBox="0 0 100 100"><path d="M18 18 L82 82 M82 18 L18 82" stroke="#fff" strokeWidth={16} strokeLinecap="round" /></svg>
          </div>
        )}
        {t > 3.3 && t < 6 && <Chip text="STRAIGHT" x={290} y={560} t={t} at={3.3} />}
        {t > 3.5 && t < 6 && <Chip text="BARBED" x={770} y={560} t={t} at={3.5} bg="#FFD25A" />}
        {/* glowing arrows + rings on barbs (always visible so the viewer clearly sees them) */}
        {t > 0.9 &&
          ys.map((y, i) => {
            const a = pop(t, 0.9 + i * 0.25, 10, 150);
            const bob = wave(t, 1.6, i * 0.2) * 14;
            return (
              <React.Fragment key={i}>
                <svg width={300} height={90} style={{ position: "absolute", left: sx + SW * 0.45 + (1 - Math.min(1, a)) * 200 + bob, top: y - 45, opacity: Math.min(1, a), filter: "drop-shadow(0 0 14px #FFE066)" }}>
                  <path d="M296 45 H70 M70 45 L110 14 M70 45 L110 76" stroke="#FFE066" strokeWidth={12} strokeLinecap="round" fill="none" />
                </svg>
                <div style={{ position: "absolute", left: sx + SW * 0.335 - 40, top: y - 40, width: 80, height: 80, borderRadius: "50%", border: "6px solid #FFE066",
                  boxShadow: "0 0 24px #FFE066", opacity: Math.min(1, a) * (0.55 + 0.45 * wave(t, 1.4, i * 0.25)), transform: `scale(${0.9 + 0.2 * wave(t, 1.4, i * 0.25)})` }} />
              </React.Fragment>
            );
          })}
        <Glow x={sx} y={top + (0.45 + 0.45 * ((t * 0.6) % 1)) * SH} r={170} color="rgba(255,230,110,0.32)" blur={10} />
      </Camera>
    </>
  );
};

/* ───────────────────────── 0:16.5 – 0:22.0  STUCK IN SKIN, BEE FLIES OFF ───────────────────────── */
export const Stuck: React.FC = () => {
  const t = useT();
  const splitAt = 2.85;
  const inA = t < splitAt;
  // camera: A = slight push, whip-zoom into skin, C = settle
  const whip = EXPO_IN(P(t, 2.15, 2.85, (n) => n));
  const settle = 1 - OUT(P(t, splitAt, splitAt + 0.55, (n) => n));
  const z = inA ? 1 + 0.06 * P(t, 0, 2.2, INOUT) + 7 * whip : 1 + 2.4 * settle + 0.12 * P(t, splitAt + 0.5, 5.5, INOUT);
  const blur = inA ? 18 * whip : 14 * settle;

  // phase A: forearm + bee landing
  const armIn = pop(t, 0, 14, 90);
  const fl = P(t, 0.35, 1.55, INOUT);
  const bx = lerp(1300, 700, fl) + Math.sin(fl * Math.PI * 2) * 70;
  const by = lerp(250, 1030, fl);
  const brot = lerp(-30, 0, fl) + wave(t, 2) * 8 * (1 - fl);
  // phase C
  const tc = t - splitAt;
  const stIn = slam(tc, 0.12);
  const beeGo = P(tc, 1.0, 2.4, IN);
  const jerk = tc > 0.8 && tc < 1.0 ? wave(tc, 14) * 10 : 0;
  const BX = 540, TOPY = 960, BLOCKH = 740;
  const entryY = TOPY + 0.14 * BLOCKH;
  return (
    <>
      <Backdrop kind="slate" />
      <Camera z={z} ox={inA ? 700 : 540} oy={inA ? 1030 : 1090} blur={blur}>
        {inA ? (
          <>
            <Cut name="A1-forearm" x={540 - (1 - Math.min(1, armIn)) * 1400} y={1100} w={1500} rot={-5} floatAmp={5} />
            <Bee x={bx} y={by} rot={brot} s={fl < 1 ? 0.95 : 0.95} flapHz={fl < 1 ? 10 : 5} />
          </>
        ) : (
          <>
            <Cut name="S1-crosssection" x={BX} y={TOPY + BLOCKH / 2} w={880} floatAmp={3} />
            {/* skin ripples where the stinger enters */}
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
              {[0, 1, 2].map((i) => {
                const k = ((tc + i * 0.5) % 1.5) / 1.5;
                return <ellipse key={i} cx={BX} cy={entryY} rx={40 + k * 170} ry={10 + k * 40} fill="none" stroke="#FFF3D1" strokeWidth={5} opacity={0.8 * (1 - k) * Math.min(1, stIn)} />;
              })}
            </svg>
            <Glow x={BX} y={entryY + 110} r={120 + wave(tc, 1.2) * 10} color="rgba(255,60,60,0.45)" blur={12} />
            <Cut name="ST1-stinger" x={BX} y={1090 - (1 - Math.min(1, stIn)) * 380} w={110} anchor={[0.5, 0.9]} rot={4} />
            <Cut name="ST2-venom-sac" x={BX - 14} y={652 - (1 - Math.min(1, stIn)) * 380} w={110} anchor={[0.5, 0.9]} rot={4} sy={1 + wave(tc, 1.2) * 0.05} />
            {tc > 0.1 && (
              <Bee
                x={BX - 14 + beeGo * 900 + jerk}
                y={662 - beeGo * 1000}
                rot={beeGo * 55 + jerk}
                s={0.62 + beeGo * 0.2}
                flapHz={tc > 0.8 ? 12 : 3}
                opacity={1}
              />
            )}
          </>
        )}
      </Camera>
    </>
  );
};
