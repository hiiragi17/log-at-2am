"use client";

import { useEffect } from "react";
import { saveProfile, type Profile } from "./profile";

/** サーバーに保存した姿を、この端末の画面に写す。ほかの端末で続けられるように */
export function SyncProfile({ profile }: { profile: Profile }) {
  useEffect(() => saveProfile(profile), [profile]);
  return null;
}
