import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";
type Size = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-medium transition-colors cursor-pointer " +
  "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-100";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink/85",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-white",
};

// Both sizes are at least 44px tall, the minimum comfortable touch target.
const SIZES: Record<Size, string> = {
  md: "min-h-11 px-6 py-2.5",
  lg: "min-h-13 px-8 py-3.5",
};

// Use on a <Link> that should look like a button.
export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: { variant?: Variant; size?: Size; fullWidth?: boolean; className?: string } = {}): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`.trim();
}

export default function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  loadingLabel,
  className,
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  // While true the button is disabled and shows `loadingLabel` (or its normal label).
  loading?: boolean;
  loadingLabel?: string;
}) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
    >
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
