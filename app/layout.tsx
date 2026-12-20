import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WonderGarden",
  description: "코딩 테스트 스터디를 위한 나만의 숲",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
