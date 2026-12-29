import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@kfonts/nanum-square-round/index.css";
import "@fontsource/black-han-sans/index.css";
import "./globals.css";
import type { Design } from "@/features/design/design";
import { DesignSwitch } from "@/features/design/design-switch";
import { getDesign } from "@/features/design/get-design";

export const metadata: Metadata = {
  title: "WonderGarden",
  description: "코딩 테스트 스터디를 위한 나만의 숲",
};

// 스타일 파일이 늦거나 받지 못해도 맨글자 화면이 보이지 않게 하는 최소한의 모양입니다.
const FIRST_PAINT: Record<Design, { background: string; color: string }> = {
  base: { background: "#faf7d8", color: "#5b3423" },
  note: { background: "#e8f0f1", color: "#1d3c73" },
  bush: { background: "#3f3130", color: "#fffbe0" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const design = await getDesign();
  const { background, color } = FIRST_PAINT[design];
  const firstPaint = `html{background:${background};color:${color};font-family:system-ui,sans-serif}#design-menu:not([data-open]){visibility:hidden}`;
  return (
    <html lang="ko" data-design={design}>
      <head>
        <style>{firstPaint}</style>
      </head>
      <body>
        <DesignSwitch current={design} />
        {children}
      </body>
    </html>
  );
}
