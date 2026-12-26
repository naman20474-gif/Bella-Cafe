import React from "react";

interface BellaLogoProps {
  className?: string;
  showWordmark?: boolean;
  showTagline?: boolean;
  size?: number;
}

/**
 * Vector emblem faithful to the Bella Cafe monogram:
 * circular frame, angled straw stem, stylized B, and liquid wave base.
 */
export function BellaMark({
  className = "",
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer circular frame with top opening for straw */}
      <path
        d="M 41 11 A 40 40 0 1 0 56 11"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Vertical stem + angled straw tip */}
      <path
        d="M 46 84 L 46 15 L 54 6"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stylized B upper & lower loops */}
      <path
        d="M 27 41 C 27 25, 67 24, 67 38 C 67 47, 54 49, 46 49 C 60 49, 73 54, 73 66 C 73 75, 64 81, 51 82"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Liquid wave base inside lower curve */}
      <path
        d="M 24 72 C 30 78, 39 74, 46 77 C 54 80, 65 77, 73 70 C 66 83, 55 88, 45 87 C 33 86, 25 79, 24 72 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BellaLogo({
  className = "",
  showWordmark = true,
  showTagline = false,
  size = 38,
}: BellaLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BellaMark size={size} className="shrink-0" />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-2xl sm:text-[26px] tracking-[0.26em] font-medium uppercase">
            BELLA
          </span>
          {showTagline && (
            <span className="mt-1.5 text-[9px] uppercase tracking-[0.24em] opacity-75">
              Brew Moments &middot; Cherish Adventures &middot; Estd 2026
            </span>
          )}
        </span>
      )}
    </span>
  );
}
