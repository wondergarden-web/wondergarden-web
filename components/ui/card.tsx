import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`card rounded-card surface p-6 ${className}`} {...props} />;
}
