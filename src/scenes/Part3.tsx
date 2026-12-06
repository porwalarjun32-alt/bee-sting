import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Cut, Glow } from "../components/Cut";
import { Camera, Chip, RedX, StepBadge } from "../components/Fx";
import { Bubble } from "../components/Fx";
import { src } from "../assets";
import { FPS, IN, INOUT, OUT, P, lerp, pop, rand, slam, wave } from "../util";

const useT = () => useCurrentFrame() / FPS;
const lin = (n: number) => n;

/* ───────────────────────── 1:03.7 – 1:14.7  STEP 1: NAIL, THEN ATM CARD ───────────────────────── */
export const Step1: React.FC = () => {
  const t = useT();
  const armY = 1070;
  // fingernail scrape (H1n) 0.6 – 3.2 s
  const nailX = t < 1.3 ? lerp(1500, 760, OUT(P(t, 0.5, 1.3, lin))) : t < 2.4 ? lerp(760, 440, INOUT(P(t, 1.4, 2.3, lin))) : lerp(440, 1500, IN(P(t, 2.5, 3.3, lin)));
  // ATM card (H2) 3.4 – 6.6 s
  const cardX = t < 4.4 ? lerp(1500, 760, OUT(P(t, 3.4, 4.4, lin))) : lerp(760, 60, INOUT(P(t, 4.5, 6.4, lin)));
  const pushed = cardX < 548 && t < 5.8;
  const fly = P(t, 5.8, 6.6, lin);
  let stX = 540, stY = armY - 18, stRot = 0, stOp = 1;
  // nail: stinger bends but stays stuck, then wobbles
  stRot = t < 2.4 ? -30 * Math.sin(P(t, 1.7, 2.3, lin) * Math.PI) : 6 * Math.exp(-(t - 2.4) * 1.5) * Math.sin((t - 2.4) * 18);
  if (pushed) { stX = cardX - 6; stRot = -Math.min(70, (540 - cardX) / 5); }
  if (t >= 5.8) {
    stX = 54 - fly * 500; stY = armY - 18 - fly * 380 + fly * fly * 1000; stRot = -70 - fly * 260; stOp = 1 - P(fly, 0.6, 1, lin);
  }
  const barFill = 1 - P(t, 0.3, 10.5, lin);
  const z = 1 + 0.12 * P(t, 0, 11, INOUT);
  return (
    <>
      <Backdrop kind="teal" />
      <div style={{ position: "absolute", left: -80, top: 840, width: 1240, height: 460, background: "linear-gradient(180deg,#F4E8C8,#E7D7AA)", transform: `rotate(${-3 + wave(t, 0.1)}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,0.4)", opacity: 0.92 }} />
      <Camera z={z} ox={540} oy={1050}>
        <Cut name="A1-forearm" x={540} y={armY + 20} w={1500} rot={-3} floatAmp={4} />
        <Cut name="A2-welt" x={540} y={armY - 8} w={120} breathe={0.04} shadow={false} />
        {stOp > 0.02 && <Cut name="ST1-stinger" x={stX} y={stY} w={30} anchor={[0.5, 0.93]} rot={stRot} opacity={stOp} />}
        {t > 0.45 && t < 3.4 && <Cut name="H1n-hand-nail" x={nailX} y={armY - 14} w={900} anchor={[0.3, 0.53]} rot={-2 + wave(t, 1.2) * 1.5} floatAmp={2} />}
        {t > 3.35 && <Cut name="H2-hand-card" x={cardX} y={armY - 6} w={1250} anchor={[0, 0.52]} rot={-1.5 + wave(t, 1) * 0.8} floatAmp={2} />}
        {t > 6.7 && (
          <div style={{ position: "absolute", left: 540 - 110, top: 640 - 110, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#7CFF9B,#17A84A)", border: "8px solid #fff",
            transform: `scale(${pop(t, 6.7, 8, 150)})`, boxShadow: "0 16px 30px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={130} height={130} viewBox="0 0 100 100"><path d="M18 54 L42 78 L84 26" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
          </div>
        )}
        <Chip text="NAIL" x={230} y={1420} t={t} at={0.9} />
        <Chip text="ATM CARD" x={560} y={1420} t={t} at={3.7} />
        <Chip text="ANYTHING" x={860} y={1420} t={t} at={7.2} bg="#FFD25A" />
        {t > 8.4 && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 520, textAlign: "center", fontFamily: "Anton", fontSize: 130, color: "#FFF3D1", transform: `scale(${pop(t, 8.4, 10, 140)}) rotate(-3deg)`,
            textShadow: "0 10px 0 rgba(0,40,36,0.6)" }}>SPEED &gt; METHOD</div>
        )}
      </Camera>
      <StepBadge n="1" x={900} y={470} t={t} at={0.1} />
      <div style={{ position: "absolute", left: 140, top: 1560, width: 800, textAlign: "center", fontFamily: "Oswald", fontWeight: 700, fontSize: 40, letterSpacing: 6, color: "#fff", textShadow: "0 3px 8px rgba(0,0,0,0.6)" }}>SPEED MATTERS</div>
      <div style={{ position: "absolute", left: 140, top: 1618, width: 800, height: 38, borderRadius: 20, background: "rgba(0,0,0,0.45)", border: "4px solid #1a1a1a", overflow: "hidden" }}>
        <div style={{ width: `${barFill * 100}%`, height: "100%", background: `linear-gradient(90deg, hsl(${barFill * 120},90%,45%), hsl(${barFill * 120 + 20},95%,58%))`, boxShadow: "0 0 18px rgba(255,255,255,0.5)" }} />
      </div>
    </>
  );
};

/* ───────────────────────── 1:14.7 – 1:27  STEPS 2, 3, 4 ───────────────────────── */
export const Steps234: React.FC = () => {
  const t = useT();
  const B2 = 4.3, B3 = 8.3; // step 3 at 1:19.0, step 4 at 1:23.0
  const b1 = t < B2 + 0.2;
  const b2 = t > B2 - 0.2 && t < B3 + 0.2;
  const b3 = t > B3 - 0.2;
  const SX = 860, ARM_TOP = 1262;

  // beat 1: tap + running water + scrubbing with soap
  const tapIn = OUT(P(t, 0, 0.6, lin));
  const handIn = OUT(P(t, 0.6, 1.5, lin));
  const scrubX = 540 + wave(t, 1.8) * 140 + (1 - handIn) * 1300;
  const b1o = 1 - P(t, B2 - 0.3, B2 + 0.1, lin);
  const streaks = [0, 1, 2, 3, 4, 5].map((i) => {
    const k = ((t * 1.6 + i * 0.17) % 1);
    return <div key={i} style={{ position: "absolute", left: SX - 14 + (i % 3) * 10, top: 560 + k * 700, width: 5, height: 70, borderRadius: 4, background: "rgba(255,255,255,0.75)", opacity: 1 - P(k, 0.8, 1, lin) }} />;
  });
  const splash: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const per = 0.7 + rand(i) * 0.4;
    const k = ((t + rand(i + 3)) % per) / per;
    const dir = i % 2 ? 1 : -1;
    splash.push(<div key={i} style={{ position: "absolute", left: SX + dir * (10 + k * (60 + rand(i + 5) * 120)), top: ARM_TOP - 6 - Math.sin(k * Math.PI) * (50 + rand(i + 8) * 60) + k * k * 40, width: 14, height: 20, borderRadius: "50%", background: "rgba(170,225,255,0.9)", opacity: 1 - k * 0.8 }} />);
  }
  const foam: React.ReactNode[] = [];
  const nF = Math.floor(P(t, 1.2, 3.5, lin) * 22) + 2;
  for (let i = 0; i < nF; i++) {
    const s = 34 + rand(i) * 56;
    foam.push(<div key={i} style={{ position: "absolute", left: 560 + (rand(i + 1) - 0.5) * 460 - s / 2 + wave(t, 0.5, i * 0.2) * 10, top: ARM_TOP - 30 + (rand(i + 2) - 0.5) * 70 - s / 2 - ((t * 20 + i * 11) % 40), width: s, height: s, borderRadius: "50%",
      background: "radial-gradient(circle at 32% 30%, #fff, rgba(255,255,255,0.55) 55%, rgba(255,255,255,0.15))", border: "2px solid rgba(255,255,255,0.8)" }} />);
  }

  // beat 2: ice
  const tb = t - B2;
  const iceY = lerp(180, 1235, OUT(P(tb, 0.3, 1.9, lin)));
  const rf = P(tb, 1.7, 3.8, lin);
  const b2o = P(tb, -0.2, 0.2, lin) * (1 - P(t - B3, -0.2, 0.2, lin));
  // beat 3: scratching → ✕
  const tc = t - B3;
  const cIn = pop(tc, 0, 12, 100);
  const scratch = tc > 0.6 ? wave(tc, 3.2) * 6 : 0;
  const xs = slam(tc, 0.7);
  const beatT = b3 ? tc : b2 ? tb : t;
  const z = 1 + 0.06 * P(beatT, 0, 4.2, INOUT);
  return (
    <>
      <Backdrop kind="mustard" pulse={b3 ? 0.1 + 0.08 * wave(t, 1.3) : 0} />
      <Camera z={z} ox={540} oy={1100}>
        {b1 && (
          <div style={{ position: "absolute", inset: 0, opacity: b1o }}>
            <Cut name="A1-forearm" x={560} y={1430} w={1400} rot={-2} floatAmp={3} />
            <Cut name="A2-welt" x={SX} y={1360} w={110} shadow={false} breathe={0.03} />
            <Cut name="O5-water-tap" x={SX} y={ARM_TOP - (1 - tapIn) * 900} w={300} anchor={[0.26, 1]} floatAmp={1} />
            {streaks}
            {splash}
            <Cut name="H5-hand-soap" x={scrubX} y={ARM_TOP - 22 + wave(t, 3.6) * 6} w={820} anchor={[0.25, 0.42]} rot={-2 + wave(t, 1.8) * 3} />
            {foam}
            <Chip text="SOAP + WATER" x={540} y={1690} t={t} at={0.8} />
          </div>
        )}
        {b2o > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: b2o }}>
            <Cut name="A1-forearm" x={540} y={1330} w={1300} rot={-3} floatAmp={4} />
            <Cut name="A2-welt" x={690} y={1300} w={290} scale={lerp(1, 0.78, rf)} breathe={0.03} filter={`saturate(${lerp(1.45, 0.35, rf)}) brightness(${lerp(1, 1.14, rf)})`} shadow={false} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Glow key={i} x={690 + wave(t, 0.4, i * 0.2) * 150} y={1130 - ((t * 60 + i * 50) % 280)} r={46} color="rgba(190,240,255,0.5)" blur={10} opacity={0.6 * P(tb, 0.9, 1.6, lin)} />
            ))}
            <Cut name="O4-ice-cloth" x={690} y={iceY} w={540} anchor={[0.5, 0.9]} rot={-4 + wave(t, 0.8) * 2.5} floatAmp={tb > 1.9 ? 5 : 0} />
            <Chip text="REDNESS FADES" x={540} y={1560} t={t} at={B2 + 2.0} bg="#CFF6FF" />
          </div>
        )}
        {b3 && (
          <div style={{ position: "absolute", inset: 0 }}>
            <Glow x={700} y={1330} r={420} color="rgba(255,30,50,0.25)" blur={20} />
            <Cut name="C8-scratching" x={540 + (1 - Math.min(1.05, cIn)) * 1000} y={1960} w={860} anchor={[0.5, 1]} rot={scratch * 0.15} breathe={0.005} floatAmp={3} />
            {tc > 0.7 && (
              <div style={{ position: "absolute", left: 700 - 250, top: 1340 - 250, width: 500, height: 500, transform: `scale(${Math.min(1.1, xs)})`, opacity: Math.min(1, xs * 2) }}>
                <svg width={500} height={500} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.55))" }}>
                  <circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.12)" stroke="#FF1F3D" strokeWidth="7" />
                  <path d="M26 26 L74 74 M74 26 L26 74" stroke="#FF1F3D" strokeWidth="11" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </div>
        )}
      </Camera>
      {b1 && <StepBadge key="s2" n="2" x={140} y={560} t={t} at={0.1} />}
      {b2 && <StepBadge key="s3" n="3" x={140} y={560} t={t - B2} at={0.05} />}
      {b3 && <StepBadge key="s4" n="4" x={140} y={560} t={t - B3} at={0.05} />}
    </>
  );
};

/* ───────────────────────── 1:27 – 1:40.7  ALLERGY WARNING (X-RAY SCAN) ───────────────────────── */
const HIVES: [number, number][] = [
  [0.44, 0.23], [0.57, 0.24], [0.5, 0.17], [0.5, 0.355], [0.42, 0.2], [0.6, 0.2],
  [0.16, 0.72], [0.18, 0.86], [0.84, 0.72], [0.85, 0.86], [0.13, 0.6], [0.88, 0.6],
];
export const Allergy: React.FC = () => {
  const t = useT();
  const CW = 1000, CH = CW * 1.5, CX = 540, CB = 1960, CT = CB - CH;
  const p = P(t, 0.9, 4.2, INOUT);
  const scanF = lerp(0.1, 0.78, p);
  const idle = t > 4.2 ? wave(t, 0.18) * 0.09 : 0;
  const lineY = CT + (scanF + idle) * CH;
  const siren = t > 7 ? 0.1 + 0.3 * Math.abs(Math.sin(t * 4)) : 0.05 + 0.05 * wave(t, 0.8);
  const flash = Math.floor(t * 4) % 2 === 0;
  const hs = pop(t, 7.0, 7, 200);
  const bodyPop = pop(t, 0, 13, 100);
  const clip = `inset(0 0 ${(1 - Math.min(1, scanF + idle + 0.005)) * 100}% 0)`;
  return (
    <>
      <Backdrop kind="charcoal" pulse={siren} />
      <Camera z={1 + 0.1 * P(t, 0, 13.7, INOUT)} ox={540} oy={1150} px={t > 7 && t < 7.5 ? wave(t, 16) * 8 : 0}>
        <Cut name="C3-front" x={CX} y={CB + (1 - Math.min(1, bodyPop)) * 900} w={CW} anchor={[0.5, 1]} breathe={0.006} floatAmp={4}>
          {/* x-ray: dark tint of the body + glowing airway, revealed by the scan line */}
          <div style={{ position: "absolute", inset: 0, clipPath: clip, WebkitMaskImage: `url(${src("C3-front")})`, maskImage: `url(${src("C3-front")})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", background: "rgba(8,6,20,0.62)" }} />
          <div style={{ position: "absolute", inset: 0, clipPath: clip, opacity: 0.8 + 0.2 * wave(t, 1.4), filter: "drop-shadow(0 0 18px rgba(255,60,40,0.9))" }}>
            <Img src={src("C3X-xray")} style={{ width: "100%", height: "100%" }} />
          </div>
          {HIVES.map(([fx, fy], i) => {
            const s = pop(t, 4.4 + i * 0.1, 9, 150);
            return <div key={i} style={{ position: "absolute", left: `${fx * 100}%`, top: `${fy * 100}%`, width: 46, height: 40, marginLeft: -23, marginTop: -20, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,50,60,0.95) 0%, rgba(220,30,50,0.7) 55%, rgba(220,30,50,0) 100%)", transform: `scale(${s * (1 + wave(t, 1.3, i * 0.17) * 0.12)})` }} />;
          })}
        </Cut>
        {/* scan line */}
        {t > 0.8 && (
          <div style={{ position: "absolute", left: 0, top: lineY - 5, width: 1080, height: 10, background: "linear-gradient(90deg,transparent,#7DF9FF 15%,#fff 50%,#7DF9FF 85%,transparent)", boxShadow: "0 0 36px 12px rgba(80,230,255,0.8)", opacity: 0.95 }} />
        )}
        {t > 4.4 && (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
              <line x1={790} y1={1040} x2={620} y2={CT + 0.54 * CH} stroke="#FF2D45" strokeWidth={8} strokeDasharray="14 10" strokeDashoffset={-t * 60} style={{ filter: "drop-shadow(0 0 8px #ff2d45)" }} />
            </svg>
            <Chip text="BREATHING TROUBLE" x={790} y={1000} t={t} at={4.4} bg="#FF2D45" color="#fff" size={46} />
          </>
        )}
      </Camera>
      {t > 7.0 && (
        <div style={{ position: "absolute", left: 540, top: 1575, transform: `translate(-50%,-50%) scale(${hs * (1 + 0.04 * wave(t, 4))})`, display: "flex", alignItems: "center", gap: 28, padding: "20px 48px 20px 28px",
          borderRadius: 30, border: "8px solid #fff", background: flash ? "#E4122C" : "#7C0A18", boxShadow: `0 0 ${flash ? 60 : 20}px rgba(255,30,50,0.9), 0 20px 40px rgba(0,0,0,0.5)` }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={80} height={80} viewBox="0 0 100 100"><path d="M38 10h24v28h28v24H62v28H38V62H10V38h28z" fill="#E4122C" /></svg>
          </div>
          <div style={{ fontFamily: "Anton", fontSize: 118, color: "#fff", letterSpacing: 3, whiteSpace: "nowrap" }}>HOSPITAL NOW!</div>
        </div>
      )}
    </>
  );
};

/* ───────────────────────── 1:40.7 – 1:49.62  OUTRO CTA ───────────────────────── */
export const Outro: React.FC = () => {
  const t = useT();
  const mIn = pop(t, 0, 12, 100);
  const icon = (n: number) => pop(t, 3.0 + n * 0.5, 8, 150);
  return (
    <>
      <Backdrop kind="mustard" />
      <Camera z={1 + 0.07 * P(t, 0, 8.9, INOUT)} ox={540} oy={1100}>
        <Cut name="C4-smile" x={370 - (1 - Math.min(1.05, mIn)) * 900} y={1960} w={800} anchor={[0.5, 1]} sway={1.2} breathe={0.007} floatAmp={5} />
        <Bubble x={775} y={520} w={520} h={290} t={t} at={0.7} tailX={40} tailY={250}>
          <div style={{ fontFamily: "Anton", fontSize: 108, lineHeight: 1.0, color: "#1c1c1c", letterSpacing: 2 }}>
            CHABI YA<br /><span style={{ color: "#D3182E" }}>CHUNA?</span>
          </div>
        </Bubble>
        <div style={{ position: "absolute", left: 830, top: 1370, transform: `scale(${icon(0)}) rotate(${wave(t, 0.7) * 5}deg)`, textAlign: "center" }}>
          <svg width={170} height={150} viewBox="0 0 100 90"><path d="M8 8h84v56H46L24 84V64H8z" fill="#FFF6E2" stroke="#1c1c1c" strokeWidth={6} strokeLinejoin="round" /><circle cx="30" cy="36" r="5" fill="#1c1c1c" /><circle cx="50" cy="36" r="5" fill="#1c1c1c" /><circle cx="70" cy="36" r="5" fill="#1c1c1c" /></svg>
          <div style={{ fontFamily: "Anton", fontSize: 48, color: "#fff", textShadow: "0 4px 0 rgba(0,0,0,0.4)" }}>COMMENT</div>
        </div>
        <div style={{ position: "absolute", left: 90, top: 1370, transform: `scale(${icon(1)}) rotate(${wave(t, 0.7, 0.4) * -5}deg)`, textAlign: "center" }}>
          <svg width={160} height={150} viewBox="0 0 100 90"><path d="M8 50 L92 8 L66 82 L50 56 Z" fill="#FFF6E2" stroke="#1c1c1c" strokeWidth={6} strokeLinejoin="round" /><path d="M50 56 L92 8" stroke="#1c1c1c" strokeWidth={6} /></svg>
          <div style={{ fontFamily: "Anton", fontSize: 48, color: "#fff", textShadow: "0 4px 0 rgba(0,0,0,0.4)" }}>SHARE</div>
        </div>
      </Camera>
    </>
  );
};
