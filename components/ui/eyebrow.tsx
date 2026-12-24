import type { ReactNode } from "react";

// 제목 위에 붙는 작은 분류 문구입니다.
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-caption font-semibold text-muted">{children}</p>;
}
