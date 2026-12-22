import { setAttrs } from "../dom.ts";

/**
 * Keyboard support for a group of tabs or radio buttons: one Tab stop, and the
 * arrow, Home and End keys move and select. Returns a function that updates the
 * Tab stop; pass the selected index, or -1 for none.
 */
export function roving(items: HTMLElement[]): (selected: number) => void {
  items.forEach((item, i) =>
    item.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const last = items.length - 1;
      const to = {
        ArrowRight: i === last ? 0 : i + 1,
        ArrowLeft: i === 0 ? last : i - 1,
        Home: 0,
        End: last,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      items[to].focus();
      items[to].click();
    }),
  );
  return (selected) =>
    items.forEach((item, i) => setAttrs(item, { tabindex: i === Math.max(0, selected) ? 0 : -1 }));
}
