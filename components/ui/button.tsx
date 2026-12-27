import type { ComponentProps } from "react";

const variants = {
  primary: "border-primary bg-primary text-on-primary shadow-button hover:bg-primary-hover",
  secondary: "surface border-outline hover:bg-soft",
};

type Variant = keyof typeof variants;
type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

// 링크를 버튼처럼 보이게 할 때도 같은 모양을 씁니다.
export function buttonClass(variant: Variant, className = "") {
  return `rounded-button border-(length:--outline-width) px-6 py-3 font-bold transition-colors disabled:opacity-50 ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
