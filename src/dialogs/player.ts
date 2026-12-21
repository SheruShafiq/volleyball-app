import { h } from "../dom.ts";
import { icon } from "../icons.ts";
import { players } from "../state.ts";
import { openDialog } from "../ui/dialog.ts";
import { toast } from "../ui/toast.ts";

const stats = ["points", "aces", "blocks"] as const;

export function openPlayer(id: number) {
  const player = players.get().find((p) => p.id === id);
  if (!player) return;
  openDialog({
    title: player.name,
    description: `#${player.number} · ${player.role}. Update season totals after a match.`,
    body: (close) => {
      const form = h(
        "form",
        {
          class: "form-stack",
          onsubmit: (e) => {
            e.preventDefault();
            const data = new FormData(form);
            players.set(
              players.get().map((p) =>
                p.id === id
                  ? {
                      ...p,
                      points: Number(data.get("points")),
                      aces: Number(data.get("aces")),
                      blocks: Number(data.get("blocks")),
                    }
                  : p,
              ),
            );
            close();
            toast.success("Player statistics updated.");
          },
        },
        ...stats.map((stat) =>
          h(
            "label",
            { class: "capitalize" },
            stat,
            h("input", {
              name: stat,
              type: "number",
              min: 0,
              max: 99999,
              step: 1,
              required: true,
              value: player[stat],
            }),
          ),
        ),
        h("button", { class: "button dark full" }, "Save statistics", icon("check", 17)),
      );
      return [form];
    },
  });
}
