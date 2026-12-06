// usage: node tools/stills.mjs out_dir sec1 sec2 ...   (renders preview frames at those seconds)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, ...secs] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const comp = await selectComposition({ serveUrl, id: "BeeSting", browserExecutable });
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(parseFloat(s) * 30));
  await renderStill({ composition: comp, serveUrl, frame, output: path.join(outDir, `f_${String(s).replace(".", "_")}.jpg`), imageFormat: "jpeg", browserExecutable, scale: 0.5 });
  console.log("frame", s);
}
