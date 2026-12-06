import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, delayRender, continueRender, staticFile, useCurrentFrame } from "remotion";
import { Finish, Watermark } from "./components/Backdrop";
import { Captions } from "./components/Captions";
import { SCENES } from "./timeline";
import { OVERLAP, TOTAL, sec, P, OUT } from "./util";
import { Hook, Danger30, Barbs, Stuck } from "./scenes/Part1";
import { VenomSac, Wasted, Myth } from "./scenes/Part2";
import { Step1, Steps234, Allergy, Outro } from "./scenes/Part3";

const MAP: Record<string, React.FC> = {
  hook: Hook, danger30: Danger30, barbs: Barbs, stuck: Stuck, sac: VenomSac, wasted: Wasted,
  myth: Myth, step1: Step1, steps234: Steps234, allergy: Allergy, outro: Outro,
};

/** short whip-in at every scene cut so nothing ever "just cuts" */
const Whip: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const p = first ? 1 : P(f, 0, OVERLAP, OUT);
  return (
    <AbsoluteFill style={{ opacity: first ? 1 : Math.min(1, p * 1.6), transform: `scale(${1.07 - 0.07 * p})`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("Anton", `url(${staticFile("fonts/Anton.woff2")})`),
      new FontFace("Oswald", `url(${staticFile("fonts/Oswald-Bold.woff2")})`, { weight: "700" }),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((l) => { l.forEach((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f)); continueRender(handle); })
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const BeeSting: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <Audio src={staticFile("audio/narration.m4a")} />
      {SCENES.map((s, i) => {
        const from = sec(s.a);
        const end = i === SCENES.length - 1 ? TOTAL : sec(s.b) + OVERLAP;
        const C = MAP[s.id];
        return (
          <Sequence key={s.id} from={from} durationInFrames={end - from}>
            <Whip first={i === 0}><C /></Whip>
          </Sequence>
        );
      })}
      <Finish />
      <Watermark />
      <Captions />
    </AbsoluteFill>
  );
};
