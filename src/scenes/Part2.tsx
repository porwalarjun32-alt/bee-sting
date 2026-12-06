import React from "react";
import { useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Cut, Glow } from "../components/Cut";
import { Camera, Chip, FlipCounter, RedX, Stamp } from "../components/Fx";
import { FPS, INOUT, OUT, P, lerp, pop, rand, slam, wave } from "../util";

const useT = () => useCurrentFrame() / FPS;
const lin = (n: number) => n;

/* ───────────────────────── 0:22 – 0:35.2  DETACHED VENOM SAC PUMPING ───────────────────────── */
export const VenomSac: React.FC = () => {
  const t = useT();
  const PER = 0.9;
  const ph = (t % PER) / PER;
  const sq = ph < 0.35 ? Math.sin((Math.PI * ph) / 0.35) : 0;
  const pumpIdx = Math.floor(t / PER);
  const SX = 540, TIPY = 1720;
  const z = 1 + 0.25 * P(t, 0, 5, INOUT);
  const py = -720 * P(t, 6, 12.6, INOUT);

  const parts: React.ReactNode[] = [];
  for (let k = Math.max(0, pumpIdx - 3); k <= pumpIdx; k++) {
    for (let j = 0; j < 9; j++) {
      const ts = k * PER + 0.1 + j * 0.045;
      const age = t - ts;
      if (age < 0 || age > 2.6) continue;
      const reach = Math.min(age * 640, TIPY - 800 - 40);
      const sp = Math.max(0, age * 640 - (TIPY - 840));
      const dir = rand(k * 9 + j) > 0.5 ? 1 : -1;
      const x = SX + wave(age, 2.5, j) * 5 + dir * sp * (0.35 + rand(j + k) * 0.5);
      const y = 800 + reach + sp * 0.25;
      const fade = 1 - P(sp, 0, 420, lin);
      const inTissue = sp > 0;
      parts.push(
        <Glow key={`${k}-${j}`} x={x} y={y} r={12 + rand(j) * 6} color={inTissue ? "rgba(255,70,60,0.9)" : "rgba(130,255,70,0.95)"} opacity={fade} blur={1} />
      );
    }
  }
  return (
    <>
      <Backdrop kind="slate" />
      <Camera z={z} ox={540} oy={620} py={py}>
        {/* tissue below skin line */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="tis" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d79a78" />
              <stop offset="0.5" stopColor="#a65c46" />
              <stop offset="1" stopColor="#5a1f1d" />
            </linearGradient>
          </defs>
          <path d={`M0 1180 ${Array.from({ length: 11 }, (_, i) => `L${i * 108} ${1180 + Math.sin(i * 1.3 + t * 0.8) * 10}`).join(" ")} L1080 2300 L0 2300 Z`} fill="url(#tis)" />
        </svg>
        <Glow x={SX} y={1650} r={90 + t * 22} color="rgba(255,40,50,0.42)" blur={14} />
        <Glow x={SX} y={560} r={280} color={`rgba(120,255,80,${0.22 + sq * 0.3})`} blur={18} />
        <Cut name="ST1-stinger" x={SX} y={1220} w={219} floatAmp={2} />
        {parts}
        <Cut name="ST2-venom-sac" x={SX + 4} y={772} w={270} anchor={[0.56, 0.93]} sx={1 + 0.13 * sq} sy={1 - 0.16 * sq} breathe={0.01} />
      </Camera>
      <FlipCounter x={540} y={1560} valueAt={(f) => 30 + Math.round(30 * P(f / FPS, 0.4, 12.6, lin))} suffix="s" scale={0.6} tint="#7CFF4D" />
    </>
  );
};

/* ───────────────────────── 0:35.2 – 0:49  WASTED TIME, CHUNA, DIRTY KEY ───────────────────────── */
export const Wasted: React.FC = () => {
  const t = useT();
  const R = 280, CX = 280, CY = 442;
  const tick = Math.floor(t * 4);
  const angle = 6 * (tick + OUT(P((t * 4) % 1, 0, 0.3, lin)));
  const rad = (a: number) => ((a - 90) * Math.PI) / 180;
  const drop = (d: number) => 1 - Math.min(1, pop(t, d, 12, 110));
  const kRot = 28 + wave(t, 0.3) * 3;
  const kh = 230 * (1043 / 335);
  const kx = 730, ky = 980;
  const r = (kRot * Math.PI) / 180;
  const tipX = kx + -Math.sin(r) * (kh / 2), tipY = ky + Math.cos(r) * (kh / 2);
  const n = Math.floor(P(t, 2.5, 12.5, lin) * 56) + 3;
  const bact: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const birth = 2.5 + i * 0.18;
    const age = t - birth;
    if (i > 3 && age < 0) continue;
    const a = rand(i + 1) * Math.PI * 2 + t * (rand(i + 4) > 0.5 ? 0.5 : -0.5);
    const rr = 14 + rand(i + 9) * (50 + Math.min(120, t * 10));
    const s = pop(Math.max(0, age) + 0.01, 0, 8, 160);
    bact.push(
      <div key={i} style={{ position: "absolute", left: tipX + Math.cos(a) * rr, top: tipY + Math.sin(a) * rr * 0.8, width: 26, height: 12, marginLeft: -13, marginTop: -6,
        borderRadius: 8, background: "#8DFF4F", boxShadow: "0 0 14px 4px rgba(120,255,60,0.85)", transform: `rotate(${a * 57}deg) scale(${s})` }} />
    );
  }
  return (
    <>
      <Backdrop kind="mustard" />
      <Camera z={1 + 0.1 * P(t, 0, 13.8, INOUT)} ox={tipX} oy={tipY} px={-20 * P(t, 0, 13.8, INOUT)}>
        <Cut name="O2-chuna-bowl" x={330} y={1340 - drop(1.0) * 1200} w={520} rot={-4} floatAmp={5} />
        <Cut name="O1-stopwatch" x={290} y={800 - drop(0.0) * 1200} w={430} rot={-8 + wave(t, 0.6) * 1.5} floatAmp={5}>
          <svg viewBox="0 0 560 722" width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={CX} y1={CY} x2={CX + Math.cos(rad(angle)) * R * 0.75} y2={CY + Math.sin(rad(angle)) * R * 0.75} stroke="#D3122A" strokeWidth={9} strokeLinecap="round" />
            <circle cx={CX} cy={CY} r={16} fill="#D3122A" stroke="#fff" strokeWidth={4} />
          </svg>
        </Cut>
        <Cut name="K1-key" x={kx} y={ky - drop(0.5) * 1400} w={230} rot={kRot} floatAmp={6} />
        <Glow x={tipX} y={tipY} r={120 + n * 1.4} color="rgba(120,255,60,0.28)" blur={14} />
        {t > 0.5 && bact}
        <Stamp text="INFECTION RISK" x={560} y={1545} t={t} at={7.8} size={104} rot={-8} />
      </Camera>
    </>
  );
};

/* ───────────────────────── 0:49 – 1:03.7  WHY COLD METAL FEELS GOOD (MYTH BUSTED) ───────────────────────── */
export const Myth: React.FC = () => {
  const t = useT();
  const SURF = 0.17; // fraction of S1 height where the skin surface sits
  const S1W = 980, S1H = S1W * (687 / 816), S1Y = 1160;
  const top = S1Y - S1H / 2;
  const surfY = top + SURF * S1H;

  // A: big question mark
  const qS = pop(t, 0.05, 8, 110);
  const qOut = P(t, 2.2, 2.7, (n) => n * n);
  // B: skin cross-section
  const bOn = P(t, 2.5, 2.8, lin) * (1 - P(t, 8.9, 9.3, lin));
  const kIn = pop(t, 3.0, 14, 90);
  const press = t > 3.6 ? wave(t, 1.7) * 7 : 0;
  // C: key + stamp
  const cOn = P(t, 8.9, 9.3, lin);
  const z = 1 + 0.2 * P(t, 2.8, 9, INOUT) + 0.06 * P(t, 9, 14.7, INOUT);

  const rings = [0, 1, 2].map((i) => {
    const k = ((t + i * 0.45) % 1.35) / 1.35;
    return <ellipse key={i} cx={540} cy={surfY + 6} rx={50 + k * 330} ry={12 + k * 60} fill="none" stroke="#7DF9FF" strokeWidth={7 * (1 - k) + 1} opacity={0.95 * (1 - k)} style={{ filter: "drop-shadow(0 0 10px #7DF9FF)" }} />;
  });
  const nerves = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
    const num = P(t, 4.5, 7.5, lin);
    return <Glow key={i} x={540 + i * 82} y={surfY + 36 + (i % 2) * 14} r={22} color="rgba(125,249,255,0.95)" opacity={(1 - num * 0.65) * (0.7 + 0.3 * wave(t, 1.6, i * 0.13))} blur={1} />;
  });
  const venom = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const sp = P(t, 3.4, 8.8, lin);
    const dir = i % 2 ? 1 : -1;
    const x = 540 + dir * (30 + sp * (60 + i * 38)) + wave(t, 0.8, i) * 10;
    const y = surfY + 0.38 * S1H + wave(t, 0.7, i * 0.3) * 18;
    return <Glow key={i} x={x} y={y} r={26 + sp * 36} color="rgba(255,30,50,0.7)" blur={10} />;
  });

  return (
    <>
      <Backdrop kind="teal" />
      <Camera z={z} ox={540} oy={1000}>
        {t < 2.75 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - qOut, transform: `scale(${1 + qOut * 1.6})`, transformOrigin: "540px 1000px" }}>
            <div style={{ position: "absolute", left: 0, width: 1080, top: 520, textAlign: "center", fontFamily: "Anton", fontSize: 1000, lineHeight: 1,
              color: "#FFF1CC", textShadow: "0 22px 0 rgba(0,40,36,0.55), 0 0 60px rgba(255,230,150,0.6)",
              transform: `scale(${0.1 + 0.9 * qS}) rotate(${(1 - Math.min(1, qS)) * -30 + wave(t, 1.2) * 4}deg)` }}>?</div>
            {[0, 1].map((i) => (
              <div key={i} style={{ position: "absolute", left: i ? 780 : 90, top: i ? 1330 : 640 + wave(t, 0.7) * 20, fontFamily: "Anton", fontSize: i ? 240 : 190, color: "#9FFFE6", opacity: 0.7 * pop(t, 0.5 + i * 0.2),
                transform: `rotate(${i ? 16 : -18}deg)` }}>?</div>
            ))}
          </div>
        )}
        {bOn > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: bOn }}>
            <Cut name="S1-crosssection" x={540} y={S1Y} w={S1W} floatAmp={3} />
            {venom}
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{t > 3.2 && rings}</svg>
            {t > 3.2 && nerves}
            <Cut name="K1-key" x={540 + 20} y={surfY + 18 - (1 - Math.min(1.05, kIn)) * 1100 + press} w={190} anchor={[0.5, 1]} rot={10} />
            <Chip text="NUMB SURFACE" x={290} y={top - 60} t={t} at={4.2} bg="#BFF8FF" size={50} />
            <Chip text="VENOM SPREADS" x={770} y={top + S1H + 70} t={t} at={5.4} bg="#FFB8B8" size={50} />
          </div>
        )}
        {cOn > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: cOn }}>
            <Glow x={540} y={1100} r={520} color="rgba(255,30,50,0.35)" blur={20} />
            <Cut name="K1-key" x={540} y={1120} w={330} rot={8 + wave(t, 0.4) * 3} floatAmp={8} />
            <RedX x={540} y={1120} size={760} t={t} at={9.5} />
            <Stamp text="NO MAGIC" x={540} y={1500} t={t} at={10.1} size={150} rot={-8} />
          </div>
        )}
      </Camera>
    </>
  );
};
