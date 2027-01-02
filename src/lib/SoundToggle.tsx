"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { defaultSound, getSound, music, pause, setSound, sfx, subscribeSound, wake } from "./sound";

export const useSound = () => useSyncExternalStore(subscribeSound, getSound, () => defaultSound);

/** 全部の画面の下に置く、音のオン・オフ。夜の画面の曲は、当直画面 (Duty) が選ぶ */
export function SoundToggle() {
  const { on } = useSound();
  const path = usePathname();

  useEffect(() => {
    if (path !== "/night") music(path === "/prologue" ? "story" : "title");
  }, [path]);

  useEffect(() => {
    const visibility = () => pause(document.hidden);
    // 指で触った時は、離した後でないと音を始められない
    const events = ["click", "keydown", "touchend"] as const;
    events.forEach((name) => window.addEventListener(name, wake, true));
    document.addEventListener("visibilitychange", visibility);
    return () => {
      events.forEach((name) => window.removeEventListener(name, wake, true));
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <button
      type="button"
      className="sound"
      aria-pressed={on}
      onClick={() => {
        setSound({ on: !on });
        if (!on) sfx("right");
      }}
    >
      ♪ 音 {on ? "オン" : "オフ"}
    </button>
  );
}
