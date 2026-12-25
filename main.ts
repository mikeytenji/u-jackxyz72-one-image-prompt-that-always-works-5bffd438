import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const newline = String.fromCharCode(10);

const line1 =
  "[subject], eye level, soft window light, muted colors, one frayed red thread tied loosely around it, ends hanging";
const line2 = "One frayed red thread.";
const entry = line1 + newline + line2;

function fail(message: string): never {
  throw new Error(message);
}

if (entry.length < 1 || entry.length > 140) {
  fail("Entry must be between 1 and 140 characters, got " + entry.length);
}

const lines = entry.split(newline);
if (lines.length !== 2) {
  fail("Entry must have exactly 2 lines, got " + lines.length);
}
for (const line of lines) {
  if (line.trim().length === 0) {
    fail("Entry lines must be non-empty");
  }
}

if (entry.endsWith(newline)) {
  fail("Entry must not end with a trailing newline");
}

const forbidden = ["stunning", "beautiful", "realistic", "8k", "masterpiece"];
const lowered = entry.toLowerCase();
for (const word of forbidden) {
  if (lowered.includes(word)) {
    fail("Entry must not contain the word: " + word);
  }
}

for (const char of entry) {
  const code = char.codePointAt(0) as number;
  if ((code < 32 && code !== 10) || code === 127) {
    fail("Entry must not contain control characters, found code " + code);
  }
}

if (!lines[0].includes("one frayed red thread")) {
  fail("Line 1 must contain: one frayed red thread");
}
if (!lines[1].includes("frayed red thread")) {
  fail("Line 2 must contain: frayed red thread");
}
if (!lines[0].startsWith("[subject]")) {
  fail("Line 1 must start with [subject] so the prompt stays reusable");
}
if (!lines[1].endsWith(".")) {
  fail("Line 2 must end with a period");
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const outputEnv = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = outputEnv
  ? path.isAbsolute(outputEnv)
    ? outputEnv
    : path.resolve(botDir, outputEnv)
  : "/output";

mkdirSync(outputDir, { recursive: true });
writeFileSync(path.join(outputDir, "entry.txt"), entry, "utf8");

console.log(
  "Wrote entry.txt: " + entry.length + " characters, " + lines.length + " lines"
);
