import { h, Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { track } from "../analytics.ts";
import type { Drill } from "../data.ts";
import { completed } from "../state.ts";
import { drillDemo } from "../training/drill-demo.ts";
import { openDialog } from "../ui/dialog.ts";
import { badge } from "../ui/parts.ts";
import { toast } from "../ui/toast.ts";

export function openDrill(drill: Drill) {
  const scope = new Scope();
  const repeat = completed.get().includes(drill.id);
  openDialog({
    class: "drill-dialog",
    above: badge("", `${drill.skill} · ${drill.minutes} min`),
    title: drill.title,
    description: drill.description,
    onClose: () => scope.dispose(),
    body: (close) => [
      drillDemo(scope, drill.skill, drill.steps),
      h(
        "button",
        {
          class: "button dark full",
          type: "button",
          onclick: () => {
            if (!repeat) completed.set([...completed.get(), drill.id]);
            track("drill_complete", { drill: drill.id, skill: drill.skill, repeat });
            close();
            toast.success("Drill completed. One rep closer.");
          },
        },
        icon("check", 17),
        repeat ? "Complete again" : "Mark completed",
      ),
    ],
  });
}
