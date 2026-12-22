import { h, type Child } from "../dom.ts";
import { icon } from "../icons.ts";
import { TEAM, type Fixture } from "../data.ts";
import { openLineup } from "../dialogs/lineup.ts";

export const badge = (className: string, ...children: Child[]) =>
  h("span", { class: `badge ${className}`.trim() }, ...children);

export const teamMark = (opponent = false) =>
  h(
    "span",
    { class: `team-mark ${opponent ? "opponent" : ""}`.trim() },
    opponent ? icon("trophy") : icon("zap", 24, "currentColor"),
  );

export const fixtureDate = (fixture: Fixture) => new Date(`${fixture.date}T12:00:00`);

export function fixtureRow(fixture: Fixture): HTMLElement {
  const date = fixtureDate(fixture);
  return h(
    "div",
    { class: "fixture-row" },
    h(
      "div",
      { class: "date-tile" },
      h("span", {}, date.toLocaleDateString("en", { month: "short" })),
      h("strong", {}, date.getDate()),
    ),
    h(
      "div",
      { class: "fixture-info" },
      h("strong", {}, `${TEAM} `, h("span", {}, "vs"), ` ${fixture.opponent}`),
      h("p", {}, `${fixture.time} `, h("span", {}, "·"), ` ${fixture.venue}`),
    ),
    badge(fixture.home ? "home" : "away", fixture.home ? "Home" : "Away"),
    h(
      "button",
      {
        class: "icon-button",
        "aria-label": `Edit lineup for ${fixture.opponent}`,
        onclick: openLineup,
      },
      icon("chevronRight", 18),
    ),
  );
}
