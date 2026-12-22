import { h, uniqueId, type Child } from "../dom.ts";
import { icon } from "../icons.ts";
import { hostToasts } from "./toast.ts";

type DialogOptions = {
  title: string;
  description: string;
  /** Extra class on the dialog. */
  class?: string;
  /** Shown above the title. */
  above?: Child;
  body: (close: () => void) => Child[];
  /** A decision the visitor has to make: no close button, no closing by clicking outside. */
  alert?: boolean;
  onClose?: () => void;
};

const openDialogs: HTMLDialogElement[] = [];

/** Stops the page scrolling behind a dialog without letting it shift sideways. */
function lockScroll(locked: boolean) {
  const { style } = document.body;
  const scrollbar = innerWidth - document.documentElement.clientWidth;
  style.overflow = locked ? "hidden" : "";
  style.paddingRight = locked && scrollbar > 0 ? `${scrollbar}px` : "";
}

/**
 * Opens a native modal <dialog>. The browser traps focus, makes the page behind
 * inert and gives focus back to the element that opened it.
 */
export function openDialog(options: DialogOptions): { close: () => void } {
  const titleId = uniqueId("dialog-title"),
    descriptionId = uniqueId("dialog-description");
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;
    openDialogs.splice(openDialogs.indexOf(dialog), 1);
    const under = openDialogs.at(-1);
    hostToasts(under ?? document.body);
    if (dialog.open) dialog.close();
    if (!under) lockScroll(false);
    options.onClose?.();
    // Let the exit transition finish; without one this removes it straight away.
    dialog.inert = true;
    const exits = dialog.getAnimations().map((a) => a.finished);
    void Promise.allSettled(exits).then(() => dialog.remove());
  };

  const dialog = h(
    "dialog",
    {
      class: ["dialog", options.alert && "alert-dialog", options.class].filter(Boolean).join(" "),
      role: options.alert ? "alertdialog" : undefined,
      "aria-labelledby": titleId,
      "aria-describedby": descriptionId,
    },
    options.above,
    h("h2", { class: "dialog-title", id: titleId }, options.title),
    h("p", { class: "dialog-description", id: descriptionId }, options.description),
    ...options.body(close),
    !options.alert &&
      h(
        "button",
        { class: "dialog-close", type: "button", onclick: close },
        icon("x", 16),
        h("span", { class: "sr-only" }, "Close"),
      ),
  );

  dialog.addEventListener("cancel", (e) => {
    if (e.target !== dialog) return;
    e.preventDefault();
    close();
  });
  dialog.addEventListener("close", close);

  // A press that starts and ends on the backdrop closes the dialog.
  const isOutside = (e: MouseEvent) => {
    const box = dialog.getBoundingClientRect();
    return (
      e.target === dialog &&
      (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    );
  };
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => (pressedOutside = isOutside(e)));
  dialog.addEventListener("click", (e) => {
    if (!options.alert && pressedOutside && isOutside(e)) close();
  });

  document.body.append(dialog);
  if (!openDialogs.length) lockScroll(true);
  openDialogs.push(dialog);
  dialog.showModal();
  hostToasts(dialog);
  return { close };
}
