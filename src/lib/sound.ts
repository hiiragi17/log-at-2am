/*
 * 曲と効果音。音声ファイルは使わず、Web Audio でその場で合成する。効果音と当直の曲は mock/index.html と同じ。
 * ブラウザは、タップやキー操作の前には音を出せないので、操作のたびに wake() を呼ぶ。
 */

export type Volume = 0 | 1 | 2;
export type SoundSettings = { on: boolean; music: Volume; sfx: Volume };
export const defaultSound: SoundSettings = { on: true, music: 2, sfx: 2 };
const KEY = "sound";

type Track = { bpm: number; hat?: boolean; kick?: boolean; lead: number[]; bass: number[] };
/* 8分音符で32こま。数字は音の高さ、0は休み。opening、training、story は見本に無い曲 */
const TRACKS = {
 // 最初の画面。心臓のような低い音の上で、少しずつせり上がる
 opening:{bpm:76,kick:true,
  lead:[0,0,0,0,62,0,0,0,63,0,0,0,0,0,0,0,65,0,0,0,68,0,0,0,69,0,0,0,74,0,73,0],
  bass:[38,0,38,0,38,0,38,0,39,0,39,0,38,0,38,0,38,0,38,0,41,0,41,0,44,0,44,0,43,0,37,0]},
 // 研修。ゆっくり落ち着いて考えられる曲
 training:{bpm:88,
  lead:[72,0,0,76,0,0,79,0,0,0,76,0,74,0,0,0,69,0,0,72,0,0,76,0,0,0,74,0,67,0,0,0],
  bass:[48,0,0,0,55,0,0,0,52,0,0,0,55,0,0,0,45,0,0,0,52,0,0,0,43,0,0,0,50,0,0,0]},
 story:{bpm:72,
  lead:[69,0,0,0,76,0,0,0,75,0,0,0,0,0,0,0,69,0,0,0,77,0,76,0,72,0,0,0,68,0,0,0],
  bass:[45,0,0,0,0,0,52,0,0,0,0,0,51,0,0,0,41,0,0,0,0,0,48,0,40,0,0,0,0,0,47,0]},
 title:{bpm:100,
  lead:[76,0,79,0,81,79,76,0,74,0,76,0,72,0,0,0,77,0,81,0,79,76,72,0,74,76,74,0,67,0,0,0],
  bass:[48,0,55,0,48,0,55,0,45,0,52,0,45,0,52,0,41,0,48,0,41,0,48,0,43,0,50,0,43,0,50,0]},
 night:{bpm:92,hat:true,
  lead:[69,0,0,72,0,0,71,0,0,0,64,0,0,0,0,0,69,0,0,72,0,0,74,0,72,0,71,0,68,0,0,0],
  bass:[45,0,0,45,0,0,52,0,45,0,0,45,0,0,52,0,41,0,0,41,0,0,48,0,40,0,0,40,0,0,47,0]},
 tense:{bpm:138,hat:true,kick:true,
  lead:[0,0,0,0,76,0,75,0,0,0,0,0,77,0,76,0,0,0,0,0,81,0,80,0,0,0,76,0,75,0,74,0],
  bass:[45,45,57,45,45,45,57,45,46,46,58,46,46,46,58,46,45,45,57,45,45,45,57,45,44,44,56,44,40,40,52,40]},
 dawn:{bpm:112,hat:true,
  lead:[72,76,79,0,84,0,79,0,81,0,79,0,76,0,0,0,77,81,84,0,83,0,79,0,81,79,77,0,79,0,0,0],
  bass:[48,0,55,0,48,0,55,0,45,0,52,0,45,0,52,0,41,0,48,0,43,0,50,0,41,0,48,0,43,0,50,0]},
} satisfies Record<string, Track>;
export type TrackName = keyof typeof TRACKS;

/* 効果音: [高さ, 始まる秒, 長さ, 波形, 大きさ] */
type Note = [number, number, number, OscillatorType, number];
const SFX = {
 get:[[76,0,.08,"square",.08],[83,.07,.14,"square",.08]],
 found:[[72,0,.1,"square",.08],[76,.08,.1,"square",.08],[79,.16,.1,"square",.08],[84,.24,.25,"square",.08]],
 pick:[[88,0,.05,"square",.05]],
 wrong:[[46,0,.22,"sawtooth",.12],[41,.18,.4,"sawtooth",.12],[67,.55,.12,"triangle",.14],[64,.68,.12,"triangle",.14],[60,.81,.3,"triangle",.14]],
 weak:[[58,0,.14,"sawtooth",.09],[58,.18,.14,"sawtooth",.09]],
 ring: [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14].map((i): Note => [i % 2 ? 88 : 84, i * 0.06, 0.06, "square", 0.06]),
 alarm:[[72,0,.12,"square",.08],[76,.1,.12,"square",.08],[79,.2,.3,"square",.08],[58,.9,.18,"sawtooth",.12],[58,1.15,.35,"sawtooth",.12]],
 clear:[[72,0,.14,"square",.09],[76,.12,.14,"square",.09],[79,.24,.14,"square",.09],[84,.36,.3,"square",.09],[79,.66,.12,"square",.09],[84,.78,.7,"square",.09],[48,.36,1.1,"triangle",.16]],
 unlock:[[84,0,.1,"triangle",.14],[88,.08,.1,"triangle",.14],[91,.16,.1,"triangle",.14],[96,.24,.5,"triangle",.14]],
 right:[[79,0,.1,"square",.07],[84,.09,.25,"square",.07]],
 miss:[[55,0,.25,"square",.07]],
} satisfies Record<string, unknown>;
export type SfxName = keyof typeof SFX;

/* 会話の声。人ごとに高さを変える。ログは鳴き、紙切れはかさっと鳴る */
const VOICE = { senpai: 62, you: 74, tanaka: 68, support: 79 };
export type Voice = keyof typeof VOICE | "log" | "paper";

const listeners = new Set<() => void>();
let cache: SoundSettings | undefined;
let ctx: AudioContext | null = null;
let musicOut: GainNode;
let sfxOut: GainNode;
let track: TrackName = "opening";
let step = 0;
let next = 0;

const volume = (v: unknown, fallback: Volume): Volume => (v === 0 || v === 1 || v === 2 ? v : fallback);

export function getSound(): SoundSettings {
  if (cache) return cache;
  let saved: Partial<SoundSettings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    // 保存できない端末や壊れた値は、初期値で鳴らす
  }
  return (cache = { on: saved.on !== false, music: volume(saved.music, 2), sfx: volume(saved.sfx, 2) });
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setSound(change: Partial<SoundSettings>) {
  cache = { ...getSound(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // 保存できなくても、開いている間は効く
  }
  applyVolume();
  if (cache.on) wake();
  else void ctx?.suspend();
  listeners.forEach((listener) => listener());
}

function applyVolume() {
  if (!ctx) return;
  const { music, sfx } = getSound();
  musicOut.gain.value = [0, 0.35, 0.7][music]!;
  sfxOut.gain.value = [0, 0.5, 1][sfx]!;
}

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function tone(out: AudioNode, m: number, t: number, dur: number, type: OscillatorType, vol: number, to?: number) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz(m), t);
  if (to) o.frequency.exponentialRampToValueAtTime(hz(to), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(out: AudioNode, t: number, dur: number, vol: number) {
  const len = Math.ceil(ctx!.sampleRate * dur);
  const buffer = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx!.createBufferSource();
  const g = ctx!.createGain();
  s.buffer = buffer;
  g.gain.setValueAtTime(vol, t);
  s.connect(g);
  g.connect(out);
  s.start(t);
}

/** 少し先の分まで、曲の音を予約する */
function pump() {
  if (!ctx || ctx.state !== "running" || !getSound().on) return;
  const tr: Track = TRACKS[track];
  const len = 30 / tr.bpm;
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
  while (next < ctx.currentTime + 0.25) {
    const i = step % 32;
    if (tr.lead[i]) tone(musicOut, tr.lead[i]!, next, len * 1.6, "square", 0.035);
    if (tr.bass[i]) tone(musicOut, tr.bass[i]!, next, len * (tr.kick ? 0.9 : 1.8), "triangle", tr.kick ? 0.09 : 0.11);
    if (tr.hat && (tr.kick ? i % 2 === 1 : i % 4 === 2)) noise(musicOut, next, 0.03, 0.025);
    if (tr.kick && (i % 8 === 0 || i % 8 === 1)) tone(musicOut, 38, next, 0.14, "sine", i % 8 ? 0.14 : 0.24, 24);
    step++;
    next += len;
  }
}

export function wake() {
  if (!getSound().on || typeof AudioContext === "undefined" || document.hidden) return;
  if (!ctx) {
    ctx = new AudioContext();
    musicOut = ctx.createGain();
    sfxOut = ctx.createGain();
    applyVolume();
    musicOut.connect(ctx.destination);
    sfxOut.connect(ctx.destination);
    setInterval(pump, 60);
  }
  if (ctx.state !== "running") void ctx.resume();
}

/** 画面を隠している間は止める */
export function pause(hidden: boolean) {
  if (hidden) void ctx?.suspend();
  else if (ctx) wake();
}

export function music(name: TrackName) {
  if (track === name) return;
  track = name;
  step = 0;
}

const ready = () => ctx && getSound().on;

export function sfx(name: SfxName) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.02;
  for (const [m, at, dur, type, vol] of SFX[name] as Note[]) tone(sfxOut, m, t + at, dur, type, vol);
}

export function voice(who: Voice) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.02;
  if (who === "log") {
    tone(sfxOut, 76, t, 0.14, "triangle", 0.16, 86);
    tone(sfxOut, 86, t + 0.14, 0.26, "triangle", 0.16, 74);
  } else if (who === "paper") {
    noise(sfxOut, t, 0.12, 0.12);
    noise(sfxOut, t + 0.16, 0.18, 0.1);
    tone(sfxOut, 91, t + 0.36, 0.4, "triangle", 0.1);
  } else {
    [0, 0.07, 0.14].forEach((at, i) => tone(sfxOut, VOICE[who] + (i === 1 ? 2 : 0), t + at, 0.05, "square", 0.05));
  }
}
