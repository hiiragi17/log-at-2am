"use client";

import { useEffect } from "react";
import { claimProfile, saveProfile, type Profile } from "./profile";

/** サーバーに保存した姿を、この端末の画面に写す。ほかの端末で続けられるように */
export function SyncProfile({ owner, profile }: { owner: string; profile: Profile | null }) {
  useEffect(() => {
    claimProfile(owner);
    if (profile) saveProfile(profile);
  }, [owner, profile]);
  return null;
}
