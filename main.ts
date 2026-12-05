// News-image entry for 5 December 2026 (Node 22, standard library only).
// The image is the entry.png beside this file; the program copies it to
// /output/entry.png. Run outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = new URL("./entry.png", import.meta.url);
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  throw new Error("entry.png is missing next to main.ts");
}

copyFileSync(source, target);

const bytes = statSync(target).size;
if (bytes > 1048576) {
  throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB cap`);
}

// Verify the copy: same byte count as the source, and a real PNG of the
// size the gate allows (width/height read from the IHDR chunk).
const sourceBytes = statSync(source).size;
if (bytes !== sourceBytes) {
  throw new Error(`copy mismatch: ${bytes} bytes written, ${sourceBytes} in source`);
}
const head = readFileSync(target).subarray(0, 24);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((v, i) => head[i] === v)) {
  throw new Error("entry.png is not a PNG file");
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}
console.log(`wrote ${target} (${bytes} bytes, ${width}x${height})`);
