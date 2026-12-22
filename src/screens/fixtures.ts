import { h, setChildren, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { classroom } from "../classroom/classroom.ts";
import { openAddFixture } from "../dialogs/fixture.ts";
import { fixtures, sortedFixtures, watch } from "../state.ts";
import { fixtureRow } from "../ui/parts.ts";

export function fixturesScreen(scope: Scope): Node[] {
  const heading = h(
    "div",
    { class: "section-heading" },
    h("h2", {}, "Upcoming fixtures"),
    h(
      "button",
      { class: "button dark", onclick: openAddFixture },
      icon("plus", 17),
      "Add fixture",
    ),
  );
  const rows = h("div");
  watch(scope, [fixtures], () => setChildren(rows, ...sortedFixtures().map(fixtureRow)));
  return [h("section", { class: "panel reveal" }, heading, rows), classroom(scope)];
}
