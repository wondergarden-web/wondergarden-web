import type { ReactNode } from "react";

const tones = {
  neutral: "bg-soft",
  highlight: "bg-highlight",
  done: "bg-done text-on-done",
};

export function Tag({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <span
      className={`rounded-tag px-2.5 py-1 text-small font-bold whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
