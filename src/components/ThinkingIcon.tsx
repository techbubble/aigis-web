import { useId } from "react";

// Animated "thinking" mark: a large and a small sparkle in the accent
// gradient that breathe and turn, with a dot orbiting them.
export function ThinkingIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const star = "M12 2 C12.9 7.6 16.4 11.1 22 12 C16.4 12.9 12.9 16.4 12 22 C11.1 16.4 7.6 12.9 2 12 C7.6 11.1 11.1 7.6 12 2 Z";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={`thinking-icon shrink-0 ${className}`} role="img" aria-label="Thinking">
      <defs>
        <linearGradient id={`tg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--glow)" />
          <stop offset="1" stopColor="var(--glow-2)" />
        </linearGradient>
      </defs>
      <g className="thinking-orbit">
        <circle cx="16" cy="3" r="1.8" fill="var(--glow-2)" />
      </g>
      <g className="thinking-main" transform="translate(4 4)">
        <path d={star} fill={`url(#tg-${id})`} />
      </g>
      <g className="thinking-small" transform="translate(21 1) scale(0.42)">
        <path d={star} fill="var(--glow-2)" />
      </g>
    </svg>
  );
}
