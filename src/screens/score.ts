import { h, setChildren, setText, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { track } from "../analytics.ts";
import { TEAM } from "../data.ts";
import { openReset } from "../dialogs/reset.ts";
import { openRules } from "../dialogs/rules.ts";
import { awardPoint, rulesSummary, targetFor } from "../lib/match.ts";
import { ease, reducedMotion } from "../motion.ts";
import {
  activeRules,
  match,
  matchInProgress,
  nextFixture,
  nextRules,
  undo,
  watch,
} from "../state.ts";
import { badge, teamMark } from "../ui/parts.ts";
import { toast } from "../ui/toast.ts";

/** Every part stays in place and is updated, so the point buttons keep focus. */
export function score(scope: Scope): Node[] {
  const names = [TEAM, nextFixture()?.opponent ?? "Visitors"];
  const status = badge("lime-badge");
  const setInfo = h("span");
  const target = h("span");
  const sides = ([0, 1] as const).map((team) => {
    const points = h("div", { class: `big-score score-${team}` });
    const sets = h("p");
    const button = h(
      "button",
      {
        class: "button lime",
        "aria-label": `Point for ${names[team]}`,
        onclick: () => addPoint(team, points),
      },
      icon("plus", 20),
      "Point",
    );
    const el = h("div", {}, teamMark(team === 1), h("h2", {}, names[team]), points, sets, button);
    return { team, points, sets, button, el };
  });
  const teams = h("div", { class: "score-teams" }, ...sides.map((side) => side.el));
  const winner = h("h2", { class: "winner" });
  const undoButton = h(
    "button",
    { class: "button outline", onclick: undoPoint },
    icon("rotateCcw", 16),
    "Undo point",
  );
  const controls = h(
    "div",
    { class: "score-controls" },
    undoButton,
    h("button", { class: "text-button", onclick: openReset }, "New match"),
  );
  const history = h("div", { class: "set-history" });
  const note = h("p", { class: "scoring-note" });
  const pending = h("p", { class: "pending-rules", role: "status" });
  const board = h(
    "section",
    { class: "scoreboard reveal" },
    h("div", { class: "card-top" }, status, setInfo),
    h(
      "div",
      { class: "score-rules-bar" },
      target,
      h(
        "button",
        { class: "text-button", onclick: openRules },
        icon("slidersHorizontal", 16),
        "Match rules",
      ),
    ),
    teams,
    controls,
  );

  watch(scope, [match, undo, nextRules], () => {
    const m = match.get(),
      rules = activeRules(),
      over = m.winner !== null,
      bestOf = rules.setsToWin * 2 - 1;
    setText(status, over ? "MATCH COMPLETE" : "LIVE SCOREKEEPER");
    setText(setInfo, `Set ${Math.min(bestOf, m.history.length + 1)} · Best of ${bestOf}`);
    setText(
      target,
      `Playing to ${targetFor(m)} · Win by ${rules.winBy}${rules.pointCap !== null ? ` · Cap ${rules.pointCap}` : ""}`,
    );
    for (const { team, points, sets, button } of sides) {
      setText(points, (over ? m.history.at(-1)?.[team] : m.points[team]) ?? "");
      setText(sets, `${m.sets[team]} sets won`);
      button.disabled = over;
    }
    if (m.winner !== null) {
      setChildren(
        winner,
        icon("trophy"),
        `${names[m.winner]} wins ${Math.max(...m.sets)}–${Math.min(...m.sets)}!`,
      );
      teams.after(winner);
    } else winner.remove();
    undoButton.disabled = !undo.get().length;
    if (m.history.length) {
      setChildren(
        history,
        ...m.history.map((set, i) =>
          h("span", {}, `SET ${i + 1}`, h("strong", {}, `${set[0]} – ${set[1]}`)),
        ),
      );
      controls.after(history);
    } else history.remove();
    setText(note, `${rulesSummary(rules)}. Scores save on this device.`);
    const waiting =
      matchInProgress() && JSON.stringify(rules) !== JSON.stringify(nextRules.get());
    pending.hidden = !waiting;
    setText(
      pending,
      waiting
        ? `Next match: ${rulesSummary(nextRules.get())}. Choose “New match” to use these rules.`
        : "",
    );
  });

  return [board, note, pending];
}

function addPoint(team: 0 | 1, points: HTMLElement) {
  const before = match.get();
  if (before.winner !== null) return;
  const after = awardPoint(before, team);
  undo.set([...undo.get(), before]);
  match.set(after);
  track("score_point", { team: team === 0 ? "home" : "away" });
  const setDone = after.history.length > before.history.length;
  if (after.winner !== null)
    track("match_complete", { sets: after.history.length, won: after.winner === 0 });
  else if (setDone) track("set_complete", { set: after.history.length });
  if (setDone)
    toast.success(
      after.winner !== null ? "Match complete!" : "Set complete! Next set is ready.",
    );
  if (!reducedMotion())
    points.animate([{ transform: "scale(1.2)" }, { transform: "none" }], {
      duration: 400,
      easing: ease.backOut,
    });
}

function undoPoint() {
  const steps = undo.get();
  const last = steps.at(-1);
  if (!last) return;
  match.set(last);
  undo.set(steps.slice(0, -1));
  track("score_undo");
}
