import { h, setChildren, setText, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import type { Player } from "../data.ts";
import { openPlayer } from "../dialogs/player.ts";
import { players, playersByPoints, totalPoints, watch } from "../state.ts";
import { badge } from "../ui/parts.ts";

export function stats(scope: Scope): Node[] {
  // Rows are kept per player, so focus returns to the right one after an edit
  // changes the order.
  const rows = new Map(players.get().map((p) => [p.id, statRow(p)]));
  const table = h("div");
  const shares = h("div");
  const total = h("p", { class: "muted" });

  watch(scope, [players], () => {
    const ranked = playersByPoints();
    const most = Math.max(1, ...ranked.map((p) => p.points));
    setChildren(table, ...ranked.map((p, i) => rows.get(p.id)?.update(p, i + 1)));
    setChildren(shares, ...ranked.slice(0, 5).map((p) => contribution(p, most)));
    setText(total, `Share of the team’s ${totalPoints()} recorded points.`);
  });

  return [
    h(
      "div",
      { class: "stats-layout" },
      h(
        "section",
        { class: "panel reveal" },
        h("div", { class: "section-heading" }, h("h2", {}, "Player performance"), badge("", "Season totals")),
        h("p", { class: "muted" }, "Select a player to record points, aces, and blocks."),
        h(
          "div",
          { class: "stats-table" },
          h(
            "div",
            { class: "stat-row table-head" },
            ...["PLAYER", "POINTS", "ACES", "BLOCKS"].map((name) => h("span", {}, name)),
          ),
          table,
        ),
      ),
      h(
        "section",
        { class: "panel reveal" },
        h("div", { class: "section-heading" }, h("h2", {}, "Team contribution"), icon("target", 18)),
        shares,
        total,
      ),
    ),
  ];
}

function statRow(player: Player) {
  const rank = h("i"),
    points = h("strong"),
    aces = h("span"),
    blocks = h("span");
  const el = h(
    "button",
    { class: "stat-row", onclick: () => openPlayer(player.id) },
    h("span", {}, rank, h("strong", {}, player.name)),
    points,
    aces,
    blocks,
  );
  return {
    update(p: Player, place: number) {
      setText(rank, place);
      setText(points, p.points);
      setText(aces, p.aces);
      setText(blocks, p.blocks);
      return el;
    },
  };
}

function contribution(player: Player, most: number): HTMLElement {
  const value = (player.points / most) * 100;
  const bar = h("div", { class: "progress-bar" });
  bar.style.transform = `translateX(-${100 - value}%)`;
  return h(
    "div",
    { class: "contribution" },
    h(
      "div",
      {},
      h("span", {}, player.name),
      h("strong", {}, `${Math.round((player.points / Math.max(1, totalPoints())) * 100)}%`),
    ),
    h(
      "div",
      {
        class: "progress",
        role: "progressbar",
        "aria-label": `${player.name}, compared with the top scorer`,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(value),
      },
      bar,
    ),
  );
}
