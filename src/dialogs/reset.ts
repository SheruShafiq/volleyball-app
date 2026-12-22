import { h } from "../dom.ts";
import { track } from "../analytics.ts";
import { freshMatch, rulesSummary } from "../lib/match.ts";
import { match, nextRules, undo } from "../state.ts";
import { openDialog } from "../ui/dialog.ts";

export function openReset() {
  openDialog({
    alert: true,
    title: "Start a new match?",
    description: `This clears the current score and point history. New rules: ${rulesSummary(nextRules.get())}.`,
    body: (close) => [
      h("button", { class: "alert-cancel", type: "button", onclick: close }, "Keep current match"),
      h(
        "button",
        {
          class: "button dark",
          type: "button",
          onclick: () => {
            match.set(freshMatch(nextRules.get()));
            undo.set([]);
            track("match_new");
            close();
          },
        },
        "Start new match",
      ),
    ],
  });
}
