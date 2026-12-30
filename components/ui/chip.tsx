import type { ComponentProps, ReactNode } from "react";

type ChipProps = ComponentProps<"input"> & {
  children: ReactNode;
  /** pill은 알약 모양, square는 모서리만 둥근 네모 */
  shape?: "pill" | "square";
};

/** 눌러서 고르는 버튼. type에 따라 하나만 고르거나 여러 개를 고릅니다. */
export function Chip({ children, type = "checkbox", shape = "pill", ...props }: ChipProps) {
  return (
    <label
      className={`${shape === "square" ? "min-w-12 justify-center rounded-tag" : "rounded-full"} flex min-h-11 cursor-pointer items-center border-(length:--outline-width) border-outline px-4 text-caption transition-colors hover:bg-soft has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-checked:hover:bg-primary-hover has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus`}
    >
      <input type={type} className="sr-only" {...props} />
      {children}
    </label>
  );
}
