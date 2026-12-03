import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open DNA Lab — 누구나 시작하는 DNA 탐구",
  description: "Explore, simulate, and share DNA research in an open learning space.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
