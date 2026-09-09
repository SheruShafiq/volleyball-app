"use client";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Check } from "lucide-react";
import {
  defaultRules,
  rulesSummary,
  validateRules,
  type MatchRules,
} from "./lib/match";
export default function MatchRulesDialog({
  rules,
  inProgress,
  onSave,
  onClose,
}: {
  rules: MatchRules;
  inProgress: boolean;
  onSave: (r: MatchRules) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState({ ...rules });
  const [error, setError] = useState("");
  const presets = [
    { name: "BF-Baddies", rules: defaultRules },
    { name: "Islamabadies", rules: defaultRules },
    { name: "Ayesha :(", rules: defaultRules },
    { name: "NooooooooooooR :((", rules: defaultRules },
    { name: "East", rules: defaultRules },
    { name: "South", rules: defaultRules },
  ];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>Your court. Your rules.</DialogTitle>
        <DialogDescription>
          {inProgress
            ? "This match keeps its current rules. Save these settings for your next match."
            : "Set the win conditions before the first serve."}
        </DialogDescription>
        <div className="rules-presets">
          {presets.map((p) => (
            <button
              className="button outline"
              key={p.name}
              onClick={() => {
                setDraft({ ...p.rules });
                setError("");
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const invalid = validateRules(draft);
            if (invalid) {
              setError(invalid);
              return;
            }
            onSave(draft);
            onClose();
          }}
        >
          <div className="form-row">
            {(
              [
                { key: "pointsToWin", label: "Points per set", max: 99 },
                { key: "setsToWin", label: "Sets needed to win", max: 5 },
                {
                  key: "decidingPoints",
                  label: "Deciding-set points",
                  max: 99,
                },
                { key: "winBy", label: "Winning margin", max: 5 },
              ] as const
            ).map((field) => (
              <label key={field.key}>
                {field.label}
                <input
                  type="number"
                  min="1"
                  max={field.max}
                  step="1"
                  required
                  disabled={
                    field.key === "decidingPoints" && draft.setsToWin === 1
                  }
                  value={draft[field.key] || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, [field.key]: Number(e.target.value) })
                  }
                />
              </label>
            ))}
          </div>
          <div className="rules-cap">
            <div>
              <label htmlFor="point-cap-enabled">Use a point cap</label>
              <p>At the cap, a one-point lead wins the set.</p>
            </div>
            <Switch
              id="point-cap-enabled"
              checked={draft.pointCap !== null}
              onCheckedChange={(checked) =>
                setDraft({
                  ...draft,
                  pointCap: checked
                    ? Math.max(draft.pointsToWin, draft.decidingPoints) + 5
                    : null,
                })
              }
            />
          </div>
          {draft.pointCap !== null && (
            <label>
              Maximum points per set
              <input
                type="number"
                min={Math.max(
                  draft.pointsToWin,
                  draft.setsToWin > 1 ? draft.decidingPoints : 1,
                )}
                max="199"
                required
                value={draft.pointCap || ""}
                onChange={(e) =>
                  setDraft({ ...draft, pointCap: Number(e.target.value) })
                }
              />
            </label>
          )}
          <p className="rules-preview">{rulesSummary(draft)}</p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button dark full">
            <Check size={16} />
            {inProgress ? "Save for next match" : "Apply rules"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
