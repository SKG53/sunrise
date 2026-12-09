// Kava blend pill (BOOST / BALANCE / BREATHE with its can icon), from the
// approved New Lines test pages (srbev.com components/newlines/
// NewLineProductPage.tsx), for the SAVOR SUNRISE store pages.
import type { Flavor } from "@/lib/newLines";

/** The can icons, redrawn as simple line art (currentColor). */
function VarietyIcon({ kind }: { kind: NonNullable<Flavor["varietyIcon"]> }) {
  const common = { width: "1.15em", height: "1.15em", viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;
  if (kind === "sun") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4.2" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={12 + 6.6 * Math.cos(a)} y1={12 + 6.6 * Math.sin(a)} x2={12 + 10 * Math.cos(a)} y2={12 + 10 * Math.sin(a)} />;
        })}
      </svg>
    );
  }
  if (kind === "balance") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.8 13.2c2.6-4.6 6.1-4.6 9.2-1.2s6.6 3.4 9.2-1.2" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="currentColor">
      <path d="M15.4 3.2a9 9 0 1 0 5.4 14.3A7.4 7.4 0 0 1 15.4 3.2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6.2 4.6l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z" />
      <circle cx="10.2" cy="8.6" r="0.9" />
      <circle cx="4.6" cy="10.4" r="0.8" />
    </svg>
  );
}

/** Kava blend pill (BOOST ☼ / BALANCE / BREATHE), as on the can. */
export function VarietyPill({ flavor, size = "hero" }: { flavor: Flavor; size?: "hero" | "card" }) {
  if (!flavor.variety || !flavor.varietyIcon) return null;
  return (
    <span
      className={`nl-variety-pill nl-variety-pill--${size}`}
      style={{ ["--variety-color" as string]: flavor.varietyColor } as React.CSSProperties}
    >
      {flavor.variety}
      <VarietyIcon kind={flavor.varietyIcon} />
    </span>
  );
}
