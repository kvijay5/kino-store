import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "kino-on-safelight border border-transparent font-semibold hover:opacity-90 disabled:opacity-45",
  secondary:
    "border border-kino-border bg-kino-surface text-kino-text font-medium hover:border-kino-text disabled:opacity-45",
  ghost:
    "border border-transparent bg-transparent text-kino-muted font-medium hover:text-kino-text hover:border-kino-border disabled:opacity-45",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] min-w-[44px] px-3.5 py-2 text-[11px]",
  md: "min-h-[44px] min-w-[44px] px-5 py-2.5 text-xs",
  lg: "min-h-[48px] min-w-[44px] px-6 py-3 text-xs",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: ButtonStyleOptions = {}): string {
  return [
    "inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.12em] kino-transition cursor-pointer disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
}
