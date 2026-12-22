import { h, Scope, setAttrs, setText } from "../dom.ts";
import { icon } from "../icons.ts";
import { track } from "../analytics.ts";
import { lineup, players, watch } from "../state.ts";
import { openDialog } from "../ui/dialog.ts";
import { toast } from "../ui/toast.ts";

export function openLineup() {
  const scope = new Scope();
  openDialog({
    title: "Your starting six",
    description: "Select six players. Changes save automatically on this device.",
    onClose: () => scope.dispose(),
    body: (close) => {
      const rows = players.get().map((p) => {
        const box = h("span", { class: "check-box" });
        const button = h(
          "button",
          { type: "button", onclick: () => toggle(p.id) },
          h("span", { class: "number-tag" }, p.number),
          h("span", {}, h("strong", {}, p.name), h("small", {}, p.role)),
          box,
        );
        return { id: p.id, button, box, tick: icon("check", 15) };
      });
      const confirm = h("button", {
        class: "button dark full",
        type: "button",
        onclick: () => {
          close();
          track("lineup_confirm");
          toast.success("Starting six is ready.");
        },
      });
      watch(scope, [lineup], () => {
        const chosen = lineup.get();
        for (const { id, button, box, tick } of rows) {
          const checked = chosen.includes(id);
          setAttrs(button, { "aria-pressed": checked });
          box.classList.toggle("checked", checked);
          if (checked) box.append(tick);
          else tick.remove();
        }
        setText(confirm, `Confirm lineup · ${chosen.length} / 6`);
        confirm.disabled = chosen.length !== 6;
      });
      return [h("div", { class: "lineup-list" }, ...rows.map((r) => r.button)), confirm];
    },
  });
}

function toggle(id: number) {
  const chosen = lineup.get();
  if (chosen.includes(id)) lineup.set(chosen.filter((other) => other !== id));
  else if (chosen.length < 6) lineup.set([...chosen, id]);
  else toast.message("Remove a player before adding another.");
}
