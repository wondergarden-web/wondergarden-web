import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@kfonts/nanum-square-round/index.css";
import "@fontsource/black-han-sans/index.css";
import "./globals.css";
import { DesignSwitch } from "@/features/design/design-switch";
import { getDesign } from "@/features/design/get-design";

export const metadata: Metadata = {
  title: "WonderGarden",
  description: "코딩 테스트 스터디를 위한 나만의 숲",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const design = await getDesign();
  return (
    <html lang="ko" data-design={design}>
      <body>
        <DesignSwitch current={design} />
        {children}
      </body>
    </html>
  );
}
