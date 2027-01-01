import { type ReactNode } from "react";

interface ContractorBadgeProps {
  children: ReactNode;
  variant?: "dark" | "primary" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "w-9 h-9",
  md: "w-12 h-12",
  lg: "w-14 h-14",
};

const VARIANT_MAP = {
  dark: "bg-[#0f172a] text-white border-[#0f172a] shadow-[3px_3px_0px_hsl(var(--primary))]",
  primary: "bg-primary text-primary-foreground border-primary-deep shadow-[3px_3px_0px_#0f172a]",
  light: "bg-slate-100 text-slate-900 border-slate-300 shadow-[2px_2px_0px_hsl(var(--primary))]",
};

/**
 * Sharp industrial offset-shadow badge plate for trade trust icons.
 * Replaces soft rounded AI/SaaS icon circles with a grounded contractor stamp aesthetic.
 */
export function ContractorBadge({
  children,
  variant = "dark",
  size = "md",
  className = "",
}: ContractorBadgeProps) {
  return (
    <div
      className={`${SIZE_MAP[size]} ${VARIANT_MAP[variant]} rounded-[3px] border flex items-center justify-center shrink-0 transition-transform duration-200 ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}
