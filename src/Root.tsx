import React from "react";
import { Composition } from "remotion";
import { BeeSting } from "./Video";
import { FPS, H, TOTAL, W } from "./util";

export const Root: React.FC = () => (
  <Composition id="BeeSting" component={BeeSting} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
