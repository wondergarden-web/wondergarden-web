import type { ComponentProps } from "react";

// 언제 어떤 버튼을 쓰는지는 docs/ux-button-color.md에 있습니다.
const variants = {
  primary:
    "border-primary bg-primary text-on-primary push-button pt-3.5 pb-2.5 sheen hover:bg-primary-hover",
  /** 칸을 가득 채우는 긴 버튼. 진한 색으로 채우면 너무 무거워서 연하게 둡니다. */
  wide: "border-wide-line bg-wide text-(--ink) hover:bg-[color-mix(in_srgb,var(--color-wide),currentColor_8%)]",
  secondary: "surface border-button-line hover:bg-soft",
};

type Variant = keyof typeof variants;
type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

// 링크를 버튼처럼 보이게 할 때도 같은 모양을 씁니다.
export function buttonClass(variant: Variant, className = "") {
  return `rounded-button border-(length:--outline-width) px-6 py-3 font-bold transition-colors disabled:opacity-40 ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
