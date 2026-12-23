import React from "react";

// ============================================================
// BECHAKENA.COM — BRAND LOCKUP
// theme: "light" (for light surfaces) | "dark" (for dark surfaces)
// size:  "sm" | "md" | "lg"
// ============================================================

const SIZES = {
  sm: {
    mark: "h-9 w-9",
    word: "text-[20px] sm:text-[21px]",
    suffix: "text-[12px] sm:text-[13px]",
    tagline: "text-[8.5px]",
    gap: "gap-2 sm:gap-2.5",
  },
  md: {
    mark: "h-10 w-10 sm:h-11 sm:w-11",
    word: "text-[23px] sm:text-[25px]",
    suffix: "text-[14px] sm:text-[15px]",
    tagline: "text-[9.5px]",
    gap: "gap-2.5",
  },
  lg: {
    mark: "h-12 w-12 sm:h-14 sm:w-14",
    word: "text-[28px] sm:text-[34px]",
    suffix: "text-[17px] sm:text-[20px]",
    tagline: "text-[10px] sm:text-[11px]",
    gap: "gap-3",
  },
};

export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      role="img"
      aria-label="BechaKena.com"
    >
      <rect x="1.5" y="1.5" width="41" height="41" rx="12.5" fill="#15493A" />
      <path
        d="M14.5 12.5h8.6a5.3 5.3 0 0 1 0 10.6h-8.6M14.5 23.1h9.6a5.4 5.4 0 0 1 0 10.8h-9.6M14.5 12.5v21.4"
        fill="none"
        stroke="#FBF8F2"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="12" r="3" fill="#E39A3B" />
    </svg>
  );
}

export default function Logo({
  theme = "light",
  size = "md",
  withTagline = false,
  className = "",
}) {
  const s = SIZES[size] || SIZES.md;
  const onDark = theme === "dark";

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      <LogoMark className={`${s.mark} shrink-0`} />

      <span className="flex min-w-0 flex-col">
        <span
          className={`font-display font-extrabold leading-none tracking-[-0.045em] ${s.word} ${
            onDark ? "text-paper" : "text-ink"
          }`}
        >
          BechaKena
          <span
            className={`ml-[1px] font-bold tracking-[-0.02em] ${s.suffix} ${
              onDark ? "text-accent-300" : "text-accent-600"
            }`}
          >
            .com
          </span>
        </span>

        {withTagline && (
          <span
            className={`mt-1.5 hidden font-bold uppercase tracking-[0.2em] sm:block ${s.tagline} ${
              onDark ? "text-paper/60" : "text-muted"
            }`}
          >
            Buy · Sell · Re-love
          </span>
        )}
      </span>
    </span>
  );
}
