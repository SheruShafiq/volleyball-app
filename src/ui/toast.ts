import { h } from "../dom.ts";
import { icon, type IconName } from "../icons.ts";

const LIFETIME = 4000;
const LEAVE_TIME = 200;
const GAP = 14;
const MAX_VISIBLE = 3;
const SWIPE_DISTANCE = 45;
const SWIPE_SPEED = 0.11; // px per ms

class Toast {
  readonly el: HTMLLIElement;
  height = 0;
  #remaining = LIFETIME;
  #startedAt = 0;
  #timer = 0;

  constructor(message: string, iconName?: IconName) {
    this.el = h(
      "li",
      { class: "toast", tabindex: 0 },
      iconName && icon(iconName, 16),
      h("div", {}, message),
    );
    this.#enableSwipe();
  }
  run() {
    if (this.#timer) return;
    this.#startedAt = Date.now();
    this.#timer = window.setTimeout(() => remove(this), this.#remaining);
  }
  pause() {
    if (!this.#timer) return;
    clearTimeout(this.#timer);
    this.#timer = 0;
    this.#remaining -= Date.now() - this.#startedAt;
  }
  /** Drag up to dismiss; dragging down resists. */
  #enableSwipe() {
    const { el } = this;
    let start: { y: number; time: number } | null = null;
    let dy = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button === 2) return;
      el.setPointerCapture(e.pointerId);
      start = { y: e.clientY, time: Date.now() };
      dy = 0;
      interacting = true;
      updateTimers();
    });
    el.addEventListener("pointermove", (e) => {
      if (!start) return;
      const raw = e.clientY - start.y;
      dy = raw < 0 ? raw : raw / (1.5 + raw / 20);
      el.classList.add("dragging");
      el.style.transform = `var(--y) translateY(${dy}px)`;
    });
    const end = (e: PointerEvent) => {
      if (!start) return;
      const speed = Math.abs(dy) / Math.max(1, Date.now() - start.time);
      start = null;
      interacting = false;
      el.classList.remove("dragging");
      el.style.transform = "";
      if (e.type === "pointerup" && dy < 0 && (-dy >= SWIPE_DISTANCE || speed > SWIPE_SPEED))
        remove(this);
      updateTimers();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
}

let toasts: Toast[] = []; // newest first
let expanded = false;
let interacting = false;
let focusBefore: HTMLElement | null = null;

const list = h("ol", { tabindex: -1 });
const region = h(
  "section",
  {
    class: "toaster",
    popover: "manual",
    tabindex: -1,
    "aria-label": "Notifications alt+T",
    "aria-live": "polite",
    "aria-relevant": "additions text",
    "aria-atomic": "false",
  },
  list,
);

function updateTimers() {
  const paused = expanded || interacting || document.hidden;
  for (const t of toasts) paused ? t.pause() : t.run();
}

function layout() {
  let offset = 0;
  toasts.forEach((t, i) => {
    const { style, classList } = t.el;
    style.setProperty("--index", String(i));
    style.setProperty("--z", String(toasts.length - i));
    style.setProperty("--offset", `${offset}px`);
    style.setProperty("--height", `${t.height}px`);
    style.setProperty("--front-height", `${toasts[0].height}px`);
    classList.toggle("behind", i > 0);
    classList.toggle("overflow", i >= MAX_VISIBLE);
    offset += t.height + GAP;
  });
}

function setExpanded(value: boolean) {
  expanded = value;
  region.classList.toggle("expanded", value);
  updateTimers();
}

function remove(t: Toast) {
  if (!toasts.includes(t)) return;
  t.pause();
  toasts = toasts.filter((other) => other !== t);
  t.el.classList.add("leaving");
  if (toasts.length <= 1) setExpanded(false);
  layout();
  setTimeout(() => {
    const hadFocus = t.el.contains(document.activeElement);
    t.el.remove();
    if (hadFocus) focusBefore?.focus({ preventScroll: true });
  }, LEAVE_TIME);
}

function show(message: string, iconName?: IconName) {
  const t = new Toast(message, iconName);
  toasts = [t, ...toasts];
  list.prepend(t.el);
  t.height = t.el.getBoundingClientRect().height; // also commits the start position
  if (toasts.length <= 1) setExpanded(false);
  layout();
  t.el.classList.add("shown");
  updateTimers();
}

export const toast = {
  message: (message: string) => show(message),
  success: (message: string) => show(message, "circleCheck"),
  error: (message: string) => show(message, "octagonX"),
};

/**
 * Puts the toasts inside the given element. An open modal makes the rest of the
 * page inert, so toasts live in the dialog while there is one.
 */
export function hostToasts(host: Element) {
  host.append(region);
  if (typeof region.showPopover === "function") region.showPopover();
}

list.addEventListener("mouseenter", () => setExpanded(true));
list.addEventListener("mousemove", () => expanded || setExpanded(true));
list.addEventListener("mouseleave", () => interacting || setExpanded(false));
list.addEventListener("focusin", (e) => {
  if (e.relatedTarget instanceof HTMLElement && !list.contains(e.relatedTarget))
    focusBefore = e.relatedTarget;
});
document.addEventListener("keydown", (e) => {
  if (e.altKey && e.code === "KeyT" && toasts.length) {
    setExpanded(true);
    list.focus();
  } else if (e.key === "Escape" && list.contains(document.activeElement)) setExpanded(false);
});
document.addEventListener("visibilitychange", updateTimers);
hostToasts(document.body);
