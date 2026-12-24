import type { ReactNode } from "react";

type NotebookProps = { children: ReactNode; isSpread?: boolean; className?: string };

const RINGS = Array.from({ length: 9 }, (_, i) => i);

/** 노트 디자인의 스프링 노트입니다. isSpread면 양쪽으로 펼친 모양이 됩니다. */
export function Notebook({ children, isSpread = false, className = "" }: NotebookProps) {
  return (
    <div className={`notebook ${isSpread ? "notebook-spread" : ""} ${className}`}>
      <div aria-hidden className="notebook-rings">
        {RINGS.map((ring) => (
          <i key={ring} />
        ))}
      </div>
      <div className="notebook-paper">{children}</div>
    </div>
  );
}
