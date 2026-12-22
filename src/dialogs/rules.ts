import { h, setAttrs, setText } from "../dom.ts";
import { icon } from "../icons.ts";
import {
  defaultRules,
  freshMatch,
  rulesSummary,
  validateRules,
  type MatchRules,
} from "../lib/match.ts";
import { activeRules, match, matchInProgress, nextRules, undo } from "../state.ts";
import { openDialog } from "../ui/dialog.ts";
import { toast } from "../ui/toast.ts";

const presets = [
  { name: "BF-Baddies", rules: defaultRules },
  { name: "Islamabadies", rules: defaultRules },
  { name: "Ayesha :(", rules: defaultRules },
  { name: "NooooooooooooR :((", rules: defaultRules },
  { name: "East", rules: defaultRules },
  { name: "South", rules: defaultRules },
];
const fields = [
  { key: "pointsToWin", label: "Points per set", max: 99 },
  { key: "setsToWin", label: "Sets needed to win", max: 5 },
  { key: "decidingPoints", label: "Deciding-set points", max: 99 },
  { key: "winBy", label: "Winning margin", max: 5 },
] as const;

export function openRules() {
  const inProgress = matchInProgress();
  let draft: MatchRules = { ...(inProgress ? nextRules.get() : activeRules()) };

  function save() {
    nextRules.set(draft);
    if (!inProgress) {
      match.set(freshMatch(draft));
      undo.set([]);
    }
  }

  openDialog({
    title: "Your court. Your rules.",
    description: inProgress
      ? "This match keeps its current rules. Save these settings for your next match."
      : "Set the win conditions before the first serve.",
    body: (close) => {
      const inputs = fields.map(({ key, label, max }) => {
        const input = h("input", {
          type: "number",
          min: 1,
          max,
          step: 1,
          required: true,
          oninput: () => edit({ [key]: Number(input.value) }),
        });
        return { key, input, label: h("label", {}, label, input) };
      });
      const capInput = h("input", {
        type: "number",
        max: 199,
        required: true,
        oninput: () => edit({ pointCap: Number(capInput.value) }),
      });
      const capLabel = h("label", {}, "Maximum points per set", capInput);
      const capSwitch = h(
        "button",
        {
          class: "switch",
          type: "button",
          role: "switch",
          id: "point-cap-enabled",
          onclick: () =>
            edit({
              pointCap:
                draft.pointCap === null
                  ? Math.max(draft.pointsToWin, draft.decidingPoints) + 5
                  : null,
            }),
        },
        h("span"),
      );
      const capRow = h(
        "div",
        { class: "rules-cap" },
        h(
          "div",
          {},
          h("label", { for: "point-cap-enabled" }, "Use a point cap"),
          h("p", {}, "At the cap, a one-point lead wins the set."),
        ),
        capSwitch,
      );
      const preview = h("p", { class: "rules-preview" });
      const error = h("p", { class: "form-error", role: "alert" });

      function edit(change: Partial<MatchRules>) {
        draft = { ...draft, ...change };
        render();
      }
      /** Leaves a field alone while it already means the same number, so typing isn't disturbed. */
      function setNumber(input: HTMLInputElement, value: number) {
        if (value === 0 ? input.value !== "" : Number(input.value) !== value)
          input.value = value === 0 ? "" : String(value);
      }
      function render() {
        for (const { key, input } of inputs) setNumber(input, draft[key]);
        inputs[2].input.disabled = draft.setsToWin === 1;
        setAttrs(capSwitch, { "aria-checked": draft.pointCap !== null });
        if (draft.pointCap === null) capLabel.remove();
        else {
          if (!capLabel.parentNode) capRow.after(capLabel);
          setNumber(capInput, draft.pointCap);
          setAttrs(capInput, {
            min: Math.max(draft.pointsToWin, draft.setsToWin > 1 ? draft.decidingPoints : 1),
          });
        }
        setText(preview, rulesSummary(draft));
      }

      const form = h(
        "form",
        {
          class: "form-stack",
          onsubmit: (e) => {
            e.preventDefault();
            const invalid = validateRules(draft);
            if (invalid) {
              setText(error, invalid);
              preview.after(error);
              return;
            }
            save();
            close();
            toast.success(
              inProgress ? "Rules saved for your next match." : "Match rules updated.",
            );
          },
        },
        h("div", { class: "form-row" }, ...inputs.map((i) => i.label)),
        capRow,
        preview,
        h(
          "button",
          { class: "button dark full" },
          icon("check", 16),
          inProgress ? "Save for next match" : "Apply rules",
        ),
      );
      const presetRow = h(
        "div",
        { class: "rules-presets" },
        ...presets.map((preset) =>
          h(
            "button",
            {
              class: "button outline",
              type: "button",
              onclick: () => {
                error.remove();
                draft = { ...preset.rules };
                render();
              },
            },
            preset.name,
          ),
        ),
      );
      render();
      return [presetRow, form];
    },
  });
}
