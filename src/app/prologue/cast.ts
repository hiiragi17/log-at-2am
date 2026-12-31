import type { Profile } from "@/lib/profile";
import type { Look } from "../start/draw";

/** 登場人物の見た目。表情はせりふごとに決まる */
export const CAST: Record<"senpai" | "tanaka" | "support", { name: string; look: Omit<Look, "mood"> }> = {
  senpai: {
    name: "先輩",
    look: { build: "slim", frame: "#e9edf8", style: "short", glasses: "square", item: "none", wear: "shirt", hair: "#4a3426", skin: "#f2c9a0", cloth: "#3f7d6e" },
  },
  tanaka: {
    name: "田中",
    look: { build: "slim", frame: "#e9edf8", style: "short", glasses: "none", item: "none", wear: "tee", hair: "#22263a", skin: "#e8b58c", cloth: "#c27b3c" },
  },
  support: {
    name: "サポート",
    look: { build: "slim", frame: "#e9edf8", style: "bob", glasses: "none", item: "headphones", wear: "shirt", hair: "#8a3f52", skin: "#f6d3b3", cloth: "#5a6fb8" },
  },
};

/** 遊ぶ人の見た目。名前と表情は外して返す */
export function myLook({ style, build, glasses, item, wear, hair, skin, cloth, frame }: Profile): Omit<Look, "mood"> {
  return { style, build, glasses, item, wear, hair, skin, cloth, frame };
}
