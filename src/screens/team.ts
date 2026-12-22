import { h, setText, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { openLineup } from "../dialogs/lineup.ts";
import { openPlayer } from "../dialogs/player.ts";
import { lineup, players, watch } from "../state.ts";
import { badge } from "../ui/parts.ts";

export function team(scope: Scope): Node[] {
  const cards = players.get().map((player, i) => {
    const place = badge("");
    const points = document.createTextNode("");
    const initials = player.name
      .split(" ")
      .map((word) => word[0])
      .join("");
    watch(scope, [lineup, players], () => {
      const starts = lineup.get().includes(player.id);
      place.classList.toggle("home", starts);
      setText(place, starts ? "Starting six" : "Bench");
      points.data = `${players.get().find((p) => p.id === player.id)?.points ?? 0} pts `;
    });
    return h(
      "button",
      { class: "player-card reveal", onclick: () => openPlayer(player.id) },
      h(
        "div",
        { class: "player-card-top" },
        h("span", { class: `player-avatar tone-${i % 4}` }, initials),
        h("span", { class: "jersey" }, String(player.number).padStart(2, "0")),
      ),
      h("h2", {}, player.name),
      h("p", {}, player.role),
      h(
        "div",
        { class: "player-card-bottom" },
        place,
        h("span", {}, points, icon("arrowUpRight", 15)),
      ),
    );
  });
  return [
    h(
      "div",
      { class: "section-heading reveal" },
      h("h2", {}, "The roster ", h("span", {}, `${cards.length} players`)),
      h(
        "button",
        { class: "button dark", onclick: openLineup },
        "Edit starting six",
        icon("arrowUpRight", 17),
      ),
    ),
    h("div", { class: "player-grid" }, ...cards),
  ];
}
