import type { ComponentProps } from "react";

const control =
  "surface w-full rounded-control border-(length:--outline-width) border-outline p-3 text-body placeholder:text-muted";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${control} ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${control} ${className}`} {...props} />;
}
