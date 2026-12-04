// The Telligis mark: a globe, its meridian (vertical oval), its equator
// (horizontal oval, edge-on at rest) and the purple location dot.
// With `spin`, the meridian turns a half revolution, then the equator does,
// alternating, while the dot stays put.

const REST = 0.268; // meridian half-width at rest, as a fraction of the radius
const CYCLE = 8; // seconds for both turns and their pauses

// Keyframes sampled from the projection of a turning circle: its apparent
// half-width is |sin(angle)|, eased so each turn starts and settles softly.
function keyframes(name: string, axis: "X" | "Y", from: number, to: number, start: number) {
  const steps = 24;
  const lines: string[] = [];
  const at = (pct: number, v: number) => lines.push(`${pct.toFixed(2)}%{transform:scale${axis}(${Math.max(v, 0.003).toFixed(4)})}`);
  const phase0 = Math.asin(start);
  if (from > 0) at(0, start);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const eased = t * t * (3 - 2 * t);
    at(from + (to - from) * t, Math.abs(Math.sin(phase0 + Math.PI * eased)));
  }
  if (to < 100) at(100, start);
  return `@keyframes ${name}{${lines.join("")}}`;
}

const SPIN_CSS = [
  keyframes("telligis-meridian", "X", 0, 40, REST),
  keyframes("telligis-equator", "Y", 50, 90, 0),
  `.telligis-m{transform-origin:16px 16px;transform:scaleX(${REST});animation:telligis-meridian ${CYCLE}s linear infinite}`,
  `.telligis-e{transform-origin:16px 16px;transform:scaleY(0.003);animation:telligis-equator ${CYCLE}s linear infinite}`,
  `@media (prefers-reduced-motion:reduce){.telligis-m,.telligis-e{animation:none}}`,
].join("");

export function Logo({ size = 28, spin = false }: { size?: number; spin?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      {spin && <style>{SPIN_CSS}</style>}
      <circle cx="16" cy="16" r="14" stroke="var(--glow)" strokeWidth="1.5" />
      <g stroke="var(--glow)" strokeWidth="1" opacity="0.6">
        {spin ? (
          <>
            <ellipse className="telligis-m" cx="16" cy="16" rx="14" ry="14" vectorEffect="non-scaling-stroke" />
            <ellipse className="telligis-e" cx="16" cy="16" rx="14" ry="14" vectorEffect="non-scaling-stroke" />
          </>
        ) : (
          <>
            <ellipse cx="16" cy="16" rx={14 * REST} ry="14" />
            <path d="M2 16h28" />
          </>
        )}
      </g>
      <circle cx="21" cy="11" r="3" fill="var(--glow-2)" />
    </svg>
  );
}
