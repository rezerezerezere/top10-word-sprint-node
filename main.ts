// Fastest Top-10 Word Frequency Sprint in Node: one pass over the
// input bytes, a Map of counts, then a ten-slot selection ordered by
// count descending and word ascending. No full sort of the vocabulary.
// Input is lowercase ASCII words separated by whitespace, per the brief.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).sort()[0];
const text = readFileSync(join(inDir, name), "latin1");

const counts = new Map();
let start = -1;
for (let i = 0; i <= text.length; i++) {
  const code = i < text.length ? text.charCodeAt(i) : 32;
  const isWord = code >= 97 && code <= 122;
  if (isWord && start < 0) start = i;
  if (!isWord && start >= 0) {
    const word = text.slice(start, i);
    counts.set(word, (counts.get(word) || 0) + 1);
    start = -1;
  }
}

const top = [];
for (const [word, count] of counts) {
  let slot = top.length;
  while (slot > 0) {
    const prev = top[slot - 1];
    if (prev[1] > count || (prev[1] === count && prev[0] < word)) break;
    slot--;
  }
  if (slot < 10) {
    top.splice(slot, 0, [word, count]);
    if (top.length > 10) top.length = 10;
  }
}

mkdirSync(outDir, { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(join(outDir, outName), top.map(([w, c]) => `${w} ${c}`).join("\n") + "\n");
