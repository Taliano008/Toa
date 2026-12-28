/** Toa mark: an open ring (a gift passing through) with a small dot. */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 40 40" fill="none" className={className}>
      <path d="M31 12.5A14 14 0 1 0 34 20" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <circle cx="33" cy="9" r="3.5" fill="currentColor" />
    </svg>
  );
}
