import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ログは2時に鳴く",
  description: "スマホで遊ぶ、インフラ障害の捜査ゲーム",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#121a2e",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        {children}
        <footer>
          <Link href="/privacy">プライバシーポリシー</Link>
        </footer>
      </body>
    </html>
  );
}
