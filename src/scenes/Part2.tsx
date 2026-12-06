import React from "react";
import { useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Cut, Glow } from "../components/Cut";
import { Camera, Chip, FlipCounter, RedX, Stamp, Bubble } from "../components/Fx";
import { FPS, IN, INOUT, OUT, P, lerp, pop, rand, wave } from "../util";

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

/* ───────────────────────── 0:35.2 – 0:49  WASTED TIME → KEY/CHUNA → CALLING → VENOM → DIRTY KEY ───────────────────────── */
/** crossfade window helper: 0..1..0 between a and b */
const vis = (t: number, a: number, b: number, f = 0.25) => P(t, a - f, a + f, lin) * (1 - P(t, b - f, b + f, lin));
const rad = (a: number) => ((a - 90) * Math.PI) / 180;

export const Wasted: React.FC = () => {
  const t = useT();
  const R = 280, CX = 280, CY = 442;
  // stopwatch: urgent fast ticking, then shrinks to the corner
  const e = P(t, 1.8, 2.6, INOUT);
  const run = t * 8;
  const angle = 6 * (Math.floor(run) + OUT(P(run % 1, 0, 0.3, lin)));
  const swScale = 1 + 0.03 * wave(t, 4);
  const swW = lerp(640, 300, e);

  // K1 + chuna pop one by one with their words
  const kPop = pop(t, 2.2, 9, 150);
  const oPop = pop(t, 3.3, 9, 150);
  const ex1 = P(t, 4.7, 5.1, IN);

  // C5 calling
  const cIn = pop(t, 4.9, 12, 100);
  const arcs = [0, 1, 2].map((i) => {
    const k = ((t * 1.1 + i * 0.33) % 1);
    return <circle key={i} cx={0} cy={0} r={40 + k * 150} fill="none" stroke="#FFF3D1" strokeWidth={10 * (1 - k) + 2} opacity={0.9 * (1 - k)} strokeDasharray="120 600" strokeLinecap="round" transform="rotate(-30)" />;
  });

  // forearm + venom
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 42; i++) {
    const per = 1.6 + rand(i) * 0.8;
    const age = ((t + rand(i + 3) * 3) % per) / per;
    const green = i % 2 === 0;
    const dx = (rand(i + 9) - 0.5) * 340 * age;
    const dy = 20 + age * (150 + rand(i + 5) * 170);
    parts.push(<Glow key={i} x={470 + dx} y={1135 + dy} r={10 + rand(i + 2) * 9} color={green ? "rgba(130,255,70,0.95)" : "rgba(255,50,60,0.95)"} opacity={(1 - age) * 0.95} blur={1} />);
  }
  const halo = 70 + P(t, 7.8, 10.8, lin) * 150;

  // dirty key
  const germs: [number, number][] = [[0.62, 0.62], [0.7, 0.72], [0.52, 0.52], [0.8, 0.8], [0.42, 0.44], [0.6, 0.78], [0.74, 0.58], [0.34, 0.3], [0.88, 0.9], [0.5, 0.68]];
  const bzoom = 1 + 0.9 * P(t, 10.9, 13.7, INOUT);

  return (
    <>
      <Backdrop kind="mustard" pulse={t < 2 ? 0.1 + 0.1 * Math.abs(wave(t, 2)) : 0} />
      {/* phase 1+2: stopwatch / key / chuna */}
      <div style={{ position: "absolute", inset: 0, opacity: vis(t, 0, 4.9, 0.2) * (1 - ex1 * 0), transform: `translateY(${ex1 * 400}px)` }}>
        <Glow x={540} y={1040} r={420} color="rgba(255,40,40,0.28)" opacity={t < 2.2 ? 1 : 0.4} blur={20} />
        <Cut name="O1-stopwatch" x={lerp(540, 860, e)} y={lerp(1040, 700, e)} w={swW} scale={pop(t, 0, 10, 140) * swScale} rot={wave(t, t < 2 ? 5 : 1) * (t < 2 ? 2.2 : 1.2)} floatAmp={4}>
          <svg viewBox="0 0 560 722" width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={CX} y1={CY} x2={CX + Math.cos(rad(angle)) * R * 0.75} y2={CY + Math.sin(rad(angle)) * R * 0.75} stroke="#D3122A" strokeWidth={10} strokeLinecap="round" />
            <circle cx={CX} cy={CY} r={18} fill="#D3122A" stroke="#fff" strokeWidth={4} />
          </svg>
        </Cut>
        {t > 2.1 && <Cut name="K1-key" x={320} y={1030} w={240} rot={20 + wave(t, 0.4) * 4} scale={kPop} floatAmp={6} />}
        {t > 2.2 && <Chip text="CHABI" x={320} y={1560} t={t} at={2.4} />}
        {t > 3.2 && <Cut name="O2-chuna-bowl" x={720} y={1250} w={520} rot={-4} scale={oPop} floatAmp={5} />}
        {t > 3.2 && <Chip text="CHUNA" x={720} y={1560} t={t} at={3.5} bg="#FFF" />}
      </div>

      {/* phase 3: calling out to someone */}
      {t > 4.5 && t < 8.2 && (
        <Camera z={1 + 0.13 * P(t, 4.9, 7.9, INOUT)} ox={540} oy={1100}>
          <div style={{ position: "absolute", inset: 0, opacity: vis(t, 4.9, 7.9, 0.25) }}>
            <Cut name="C5-calling" x={540 + (1 - Math.min(1.05, cIn)) * 1100} y={1960} w={820} anchor={[0.5, 1]} sway={0.9} breathe={0.006} floatAmp={4} />
            <svg width={300} height={300} style={{ position: "absolute", left: 540 - 410 + 0.77 * 820 - 20, top: 1960 - 1299 + 0.2 * 1299 - 20, overflow: "visible" }}>{arcs}</svg>
            <Chip text="AAWAZ DO!" x={790} y={560} t={t} at={5.2} bg="#FFF3D1" />
          </div>
        </Camera>
      )}

      {/* phase 4: forearm zoom, venom spreads deeper */}
      {t > 7.5 && t < 11.2 && (
        <Camera z={1 + 1.3 * P(t, 7.8, 10.8, INOUT)} ox={470} oy={1135}>
          <div style={{ position: "absolute", inset: 0, opacity: vis(t, 7.9, 10.9, 0.25) }}>
            <Cut name="A1-forearm" x={540} y={1160} w={1500} rot={-4} floatAmp={3} />
            <Glow x={470} y={1140} r={halo} color="rgba(255,30,50,0.4)" blur={14} />
            <Cut name="A2-welt" x={470} y={1135} w={170} breathe={0.04} shadow={false} />
            {parts}
          </div>
        </Camera>
      )}

      {/* phase 5: dirty key, zoom into the germs */}
      {t > 10.5 && (
        <>
          <Camera z={bzoom} ox={950} oy={1450}>
            <div style={{ position: "absolute", inset: 0, opacity: P(t, 10.7, 11.1, lin) }}>
              <Cut name="B3-key-bacteria" x={540} y={1100} w={1000} rot={-6 + wave(t, 0.3) * 1.5} floatAmp={5} />
              {germs.map(([fx, fy], i) => (
                <Glow key={i} x={40 + fx * 1000} y={1100 - 489 + fy * 978} r={44} color="rgba(150,255,60,0.9)" opacity={0.25 + 0.35 * Math.abs(wave(t, 0.9, i * 0.17))} blur={8} />
              ))}
            </div>
          </Camera>
          <Chip text="GERMS!" x={800} y={520} t={t} at={11.2} bg="#C9FF8A" />
          <Stamp text="INFECTION RISK" x={560} y={1450} t={t} at={11.9} size={100} rot={-8} />
        </>
      )}
    </>
  );
};

/* ───────────────────────── 0:49 – 1:03.7  WHY RELIEF? (rub rod → numbness → relieved → hopeful → NO MAGIC) ───────────────────────── */
export const Myth: React.FC = () => {
  const t = useT();
  const SURF = 0.17;
  const S1W = 980, S1H = S1W * (687 / 816), S1Y = 1160;
  const top = S1Y - S1H / 2;
  const surfY = top + SURF * S1H;

  // P1 (0–2.7): forearm + iron rod rubbing
  const armIn = pop(t, 0, 14, 90);
  const rodIn = OUT(P(t, 0.3, 1.2, lin));
  const rub = t > 1.2 ? wave(t - 1.2, 1.6) * 95 : 0;
  const rodX = lerp(1500, 520, rodIn) + rub;
  // P2 (2.5–6.2): cooling/numbness cross-section
  const kIn = pop(t, 2.9, 14, 90);
  const press = t > 3.5 ? wave(t, 1.7) * 7 : 0;
  // P3 (6.0–9.0): relieved  P4 (9.0–11.3): hopeful  P5 (11.3–14.7): no magic
  const zc = t < 2.6 ? 1 + 0.2 * P(t, 0, 2.6, INOUT) : t < 6.2 ? 1 + 0.15 * P(t, 2.6, 6.2, INOUT) : 1 + 0.05 * P(t, 6.2, 14.7, INOUT);
  const orig: [number, number] = t < 2.6 ? [520, 1130] : [540, 1000];

  const rings = [0, 1, 2].map((i) => {
    const k = ((t + i * 0.45) % 1.35) / 1.35;
    return <ellipse key={i} cx={540} cy={surfY + 6} rx={50 + k * 330} ry={12 + k * 60} fill="none" stroke="#7DF9FF" strokeWidth={7 * (1 - k) + 1} opacity={0.95 * (1 - k)} style={{ filter: "drop-shadow(0 0 10px #7DF9FF)" }} />;
  });
  const nerves = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
    const num = P(t, 3.8, 6.0, lin);
    return <Glow key={i} x={540 + i * 82} y={surfY + 36 + (i % 2) * 14} r={22} color="rgba(125,249,255,0.95)" opacity={(1 - num * 0.65) * (0.7 + 0.3 * wave(t, 1.6, i * 0.13))} blur={1} />;
  });
  const venom = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const sp = P(t, 3.0, 6.2, lin);
    const dir = i % 2 ? 1 : -1;
    return <Glow key={i} x={540 + dir * (30 + sp * (60 + i * 38)) + wave(t, 0.8, i) * 10} y={surfY + 0.38 * S1H + wave(t, 0.7, i * 0.3) * 18} r={26 + sp * 36} color="rgba(255,30,50,0.7)" blur={10} />;
  });
  const sparkles = [0, 1, 2, 3, 4, 5].map((i) => (
    <div key={i} style={{ position: "absolute", left: 160 + i * 150 + wave(t, 0.4, i) * 20, top: 700 + (i % 3) * 120 - ((t * 40 + i * 70) % 160), fontFamily: "Anton", fontSize: 70, color: "#FFF3D1", opacity: 0.6 * Math.abs(wave(t, 0.6, i * 0.2)) }}>✦</div>
  ));

  return (
    <>
      <Backdrop kind="teal" />
      <Camera z={zc} ox={orig[0]} oy={orig[1]}>
        {t < 2.9 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - P(t, 2.5, 2.9, lin) }}>
            <Cut name="A1-forearm" x={540 - (1 - Math.min(1, armIn)) * 1400} y={1140} w={1500} rot={-4} floatAmp={3} />
            <Cut name="A2-welt" x={520} y={1120} w={150} breathe={0.04} shadow={false} />
            {t > 1.2 && (
              <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
                <ellipse cx={520} cy={1128} rx={70 + wave(t, 1.6) * 20} ry={30} fill="none" stroke="#7DF9FF" strokeWidth={6} opacity={0.7} style={{ filter: "drop-shadow(0 0 10px #7DF9FF)" }} />
              </svg>
            )}
            <Cut name="H4-hand-iron-rod" x={rodX} y={1118 + wave(t, 3.2) * 6} w={1000} anchor={[0, 0.4]} rot={4} floatAmp={2} />
          </div>
        )}
        {t > 2.4 && t < 6.5 && (
          <div style={{ position: "absolute", inset: 0, opacity: P(t, 2.5, 2.9, lin) * (1 - P(t, 6.0, 6.4, lin)) }}>
            <Cut name="S1-crosssection" x={540} y={S1Y} w={S1W} floatAmp={3} />
            {venom}
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{t > 3.1 && rings}</svg>
            {t > 3.1 && nerves}
            <Cut name="K1-key" x={560} y={surfY + 18 - (1 - Math.min(1.05, kIn)) * 1100 + press} w={190} anchor={[0.5, 1]} rot={10} />
            <Chip text="NUMB SURFACE" x={290} y={top - 60} t={t} at={3.6} bg="#BFF8FF" size={50} />
            <Chip text="VENOM SPREADS" x={770} y={top + S1H + 70} t={t} at={4.6} bg="#FFB8B8" size={50} />
          </div>
        )}
        {t > 5.8 && t < 9.4 && (
          <div style={{ position: "absolute", inset: 0, opacity: vis(t, 6.0, 9.0, 0.25) }}>
            <Glow x={540} y={1100} r={470} color="rgba(130,255,230,0.3)" blur={20} />
            {sparkles}
            <Cut name="C6-relieved" x={540} y={1960 + (1 - Math.min(1.05, pop(t, 6.0, 12, 100))) * 1000} w={840} anchor={[0.5, 1]} sway={0.8} breathe={0.007} floatAmp={4} />
            <Chip text="FEELS BETTER" x={790} y={600} t={t} at={6.6} bg="#CFFFF1" />
          </div>
        )}
        {t > 8.7 && t < 11.7 && (
          <div style={{ position: "absolute", inset: 0, opacity: vis(t, 9.0, 11.3, 0.25) }}>
            <Cut name="C7-chin-think" x={540 + (1 - Math.min(1.05, pop(t, 9.0, 12, 100))) * 1100} y={1960} w={850} anchor={[0.5, 1]} sway={0.8} breathe={0.006} floatAmp={4} />
            <Bubble x={820} y={520} w={480} h={230} t={t} at={9.6} tailX={40} tailY={190}>
              <div style={{ fontFamily: "Anton", fontSize: 66, lineHeight: 1.05, color: "#1c1c1c", letterSpacing: 1 }}>ZAHAR UTAR<br /><span style={{ color: "#1B6B63" }}>GAYA?</span></div>
            </Bubble>
          </div>
        )}
        {t > 11.0 && (
          <div style={{ position: "absolute", inset: 0, opacity: P(t, 11.0, 11.5, lin) }}>
            <Glow x={540} y={1100} r={520} color="rgba(255,30,50,0.35)" blur={20} />
            <Cut name="K1-key" x={540} y={1120} w={330} rot={8 + wave(t, 0.4) * 3} floatAmp={8} />
            <RedX x={540} y={1120} size={760} t={t} at={11.8} />
            <Stamp text="NO MAGIC" x={540} y={1500} t={t} at={12.3} size={150} rot={-8} />
          </div>
        )}
      </Camera>
    </>
  );
};
