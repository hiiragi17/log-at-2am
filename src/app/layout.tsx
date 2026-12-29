import type { Metadata, Viewport } from "next";
import { DotGothic16 } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { markSeenScript } from "./title/intro-seen";

// ビルドの時に取り込むので、遊ぶ人の端末は Google に接続しない
const dot = DotGothic16({ weight: "400", subsets: ["latin"], variable: "--dot" });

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
    // 下の script が hydration の前に html へ属性を足すので、その違いは警告しない
    <html lang="ja" className={dot.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: markSeenScript }} />
        {children}
        <footer>
          <Link href="/privacy">プライバシーポリシー</Link>
        </footer>
      </body>
    </html>
  );
}
