import type { ComponentProps, ReactNode } from "react";

type ChipProps = ComponentProps<"input"> & { children: ReactNode };

/** 눌러서 고르는 알약 모양 버튼. type에 따라 하나만 고르거나 여러 개를 고릅니다. */
export function Chip({ children, type = "checkbox", ...props }: ChipProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center rounded-full border-(length:--outline-width) border-outline px-4 text-caption transition-colors hover:bg-soft has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-checked:hover:bg-primary-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
      <input type={type} className="sr-only" {...props} />
      {children}
    </label>
  );
}
