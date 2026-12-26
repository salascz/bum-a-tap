import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const html = read("index.html");
const cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));

test("every sentence, word and rhyme is recorded in every voice", () => {
  const { V, WORDS, RH } = new Function(`${cut("const V={", "// ===== Zvuk")};return{V,WORDS,RH}`)();
  const texts = JSON.parse(read("tools/hlasy.json"));
  for (const k in V) assert.equal(V[k], texts[k], `${k}: the page and the recording differ`);
  const ids = [...Object.keys(V), ...WORDS.flat().map((w) => `x_${w[0]}`), ...RH.map((r) => r[0])];
  for (const v of ["F2", "F5", "M2"]) {
    const clips = JSON.parse(read(`hlas-${v}.json`));
    for (const id of ids) assert.ok(clips[id], `${v} ${id}`);
  }
  for (const w of WORDS.flat()) assert.equal(w[2].split("-").length, w[3], w[2]);
});

test("rhythm: the right pattern passes at any tempo, an even beat does not", () => {
  const { fit, RY, TOL } = new Function(`${cut("const RY=", "async function rhythm")};return{fit,RY,TOL}`)();
  RY.forEach((level, i) => {
    for (const p of level) for (const beat of [450, 700, 1000]) assert.ok(fit(p, p.map((x) => 5 + x * beat), TOL[i]).ok, `${p}`);
  });
  assert.ok(!fit([0, 1, 1.5, 2], [0, 500, 1000, 1500], TOL[1]).ok);
  assert.ok(!fit([0, 1, 2], [0, 500], TOL[0]).ok);
});

test("songs use known chords and chord notes match the frets", () => {
  const { SONGS, CH, STR } = new Function(`${cut("const SONGS=", "// Samolepky")};return{SONGS,CH,STR}`)();
  assert.deepEqual(SONGS.map((s) => s[2].length), [8, 14]);
  for (const s of SONGS) for (const [text, chord] of s[2]) assert.ok(text && CH[chord], `${text} ${chord}`);
  for (const c in CH) CH[c].f.forEach((f, i) => assert.equal(STR[i][1] + f, CH[c].n[i], c));
});

test("loud and quiet hits are told apart only when they really differ", () => {
  const { split } = new Function(`${cut("function split(", "// Začátek úderu")};return{split}`)();
  const limit = split([0.3, 0.35, 0.4], [0.04, 0.05, 0.06]);
  assert.ok(limit > 0.06 && limit < 0.3);
  assert.equal(split([0.3, 0.35, 0.4], [0.28, 0.3, 0.33]), null);
});

test("a ringing drum skin counts as one hit, a second hit counts again", () => {
  const { detector } = new Function(`${cut("function detector()", "function learn(")};return{detector}`)();
  const on = detector();
  let hits = 0;
  for (let t = 0; t < 3000; t += 12) {
    const since = t >= 1500 ? t - 1500 : t - 600;
    const level = since < 0 ? 0.002 : 0.002 + 0.35 * Math.exp(-since / 60) * (1 + 0.2 * Math.sin(t));
    if (on(level, t, 0.0194, false)) hits++;
  }
  assert.equal(hits, 2);
});

test("the service worker saves only files that exist, and its version is current", () => {
  const shell = JSON.parse(/const SHELL = (\[[^\]]*\])/.exec(read("sw.js"))[1]);
  // One missing file makes the whole installation fail.
  for (const f of shell) assert.ok(f === "./" || existsSync(new URL(f, root)), `${f} does not exist`);
  for (const [, f] of html.matchAll(/(?:url\(|href=")((?:fonts|icons|manifest)[^)'"]+)/g)) assert.ok(shell.includes(f), `${f} is not saved for offline`);
  execFileSync(process.execPath, [new URL("tools/stamp.mjs", root).pathname, "--check"]);
});
