"use client";

import { useEffect, useRef, useState } from "react";

const SEEN = "telligis:ask-intro";

// The one place to ask the map a question, docked above the timeline.
// On a visitor's first story it appears large in the middle of the map,
// then glides down into its dock so they know where it lives.
export function AskBar({
  onAsk,
  onStop,
  busy,
  bottom,
  ready,
  placeholder,
}: {
  onAsk: (q: string) => void;
  onStop: () => void;
  busy: boolean;
  // Docked distance from the bottom of the screen, in px.
  bottom: number;
  // False until the dock position is final.
  ready: boolean;
  placeholder: string;
}) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  // hidden until mounted; "center" for the intro; then "docked".
  const [phase, setPhase] = useState<"hidden" | "center" | "docked">("hidden");
  const [lift, setLift] = useState(0);
  const [grow, setGrow] = useState(1.18);

  // Starts once the dock position is known (the timeline has measured).
  useEffect(() => {
    if (!ready || phase !== "hidden") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = true;
    try {
      seen = localStorage.getItem(SEEN) === "1";
    } catch {}
    if (seen || reduce) {
      setPhase("docked");
      return;
    }
    const h = ref.current?.getBoundingClientRect().height ?? 48;
    setLift(Math.max(0, window.innerHeight / 2 - (bottom + h / 2)));
    // Phones have no side room, so the bar only swells a little there.
    setGrow(window.innerWidth < 768 ? 1.03 : 1.18);
    setPhase("center");
  }, [ready, phase, bottom]);
  // Hold in the middle, then glide down; only then count the intro as seen.
  useEffect(() => {
    if (phase !== "center") return;
    const t = setTimeout(() => {
      setPhase("docked");
      try {
        localStorage.setItem(SEEN, "1");
      } catch {}
    }, 1600);
    return () => clearTimeout(t);
  }, [phase]);

  const submit = () => {
    const text = q.trim();
    if (!text || busy) return;
    setQ("");
    onAsk(text);
  };

  const center = phase === "center";
  return (
    <div
      className="pointer-events-none absolute inset-x-3 z-30 flex justify-center md:right-[412px]"
      style={{
        bottom,
        opacity: phase === "hidden" ? 0 : 1,
        transform: center ? `translateY(-${lift}px) scale(${grow})` : "none",
        transition: phase === "docked" ? "transform 900ms cubic-bezier(0.2, 0.8, 0.2, 1), bottom 200ms ease, opacity 200ms ease" : "opacity 300ms ease",
      }}
    >
      <form
        ref={ref}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`pointer-events-auto flex w-full max-w-2xl items-center gap-2 rounded-full border bg-ink/95 py-1.5 pl-4 pr-1.5 backdrop-blur transition-shadow duration-700 focus-within:border-glow ${
          center ? "border-glow shadow-[0_0_0_6px_rgba(23,105,255,0.15),0_24px_60px_-16px_rgba(23,105,255,0.55)]" : "border-line shadow-[0_10px_30px_-12px_rgba(15,23,42,0.35)]"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" className="shrink-0 text-glow" aria-hidden>
          <path d="M10 2l1.8 4.6L16.5 8l-4.7 1.6L10 14l-1.8-4.4L3.5 8l4.7-1.4L10 2z" fill="currentColor" />
          <path d="M16 13l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" fill="currentColor" opacity="0.6" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label="Ask about this map"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-fog outline-none placeholder:text-dim"
        />
        {busy ? (
          <button type="button" onClick={onStop} className="shrink-0 rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-mist hover:text-fog">
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!q.trim()} className="shrink-0 rounded-full bg-glow px-4 py-1.5 text-xs font-semibold text-ink transition disabled:opacity-40">
            Ask
          </button>
        )}
      </form>
    </div>
  );
}
