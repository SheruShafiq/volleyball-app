// Small typed helpers around the DOM. Text always goes in as text nodes, never
// as HTML, so player and team names can't inject markup.

export type Child = Node | string | number | null | undefined | false;
type AttrValue = string | number | boolean | null | undefined;
export type Attrs = Record<string, AttrValue | ((event: Event) => void)>;

const SVG_NS = "http://www.w3.org/2000/svg";

/** Sets attributes, writing only what changed. null/undefined/false removes one (aria-* keeps "false"). */
export function setAttrs(el: Element, attrs: Record<string, AttrValue>) {
  for (const [name, raw] of Object.entries(attrs)) {
    const value =
      typeof raw === "boolean"
        ? name.startsWith("aria-")
          ? String(raw)
          : raw
            ? ""
            : null
        : raw;
    if (value === null || value === undefined) el.removeAttribute(name);
    else if (el.getAttribute(name) !== String(value)) el.setAttribute(name, String(value));
  }
}

function build<E extends Element>(el: E, attrs: Attrs, children: Child[]): E {
  for (const [name, value] of Object.entries(attrs)) {
    if (typeof value === "function") el.addEventListener(name.slice(2), value);
    else setAttrs(el, { [name]: value });
  }
  el.append(...nodes(children));
  return el;
}

function nodes(children: Child[]): (Node | string)[] {
  return children.flatMap((c) =>
    c === null || c === undefined || c === false ? [] : [c instanceof Node ? c : String(c)],
  );
}

/** Creates an HTML element. Function attributes named "onclick" etc. become listeners. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  return build(document.createElement(tag), attrs, children);
}

/** Creates an SVG element. */
export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): SVGElementTagNameMap[K] {
  return build(document.createElementNS(SVG_NS, tag), attrs, children);
}

export function setText(el: Element, value: string | number) {
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
}

export function setChildren(el: Element, ...children: Child[]) {
  el.replaceChildren(...nodes(children));
}

/** Collects clean-up work for one view, so nothing outlives it. */
export class Scope {
  #cleanups: (() => void)[] = [];
  add(cleanup: () => void) {
    this.#cleanups.push(cleanup);
  }
  dispose() {
    for (const cleanup of this.#cleanups.splice(0).reverse()) cleanup();
  }
}

let ids = 0;
export const uniqueId = (prefix: string) => `${prefix}-${++ids}`;
