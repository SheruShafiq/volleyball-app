// Shared motion helpers on top of the Web Animations API.

const query = window.matchMedia("(prefers-reduced-motion: reduce)");

export const reducedMotion = () => query.matches;

/** Calls back when the reduced-motion setting changes; returns an unsubscribe function. */
export function onReducedMotionChange(callback: () => void): () => void {
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export const ease = {
  /** Cubic in-out. */
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  /** Quartic out. */
  out: "cubic-bezier(0.165, 0.84, 0.44, 1)",
  /** Overshoots well past the end value before settling. */
  backOut: "cubic-bezier(0.333, 2, 0.667, 1)",
} as const;

/** Slides every .reveal element inside the root up into place, one after the other. */
export function reveal(root: Element): Animation[] {
  if (reducedMotion()) return [];
  return [...root.querySelectorAll(".reveal")].map((el, i) =>
    el.animate(
      [
        { transform: "translateY(22px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 650, delay: i * 65, easing: ease.out, fill: "backwards" },
    ),
  );
}
