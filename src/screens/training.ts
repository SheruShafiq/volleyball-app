import { h, setAttrs, setChildren, setText, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { drills } from "../data.ts";
import { openDrill } from "../dialogs/drill.ts";
import { completed, watch } from "../state.ts";
import { drillDiagram } from "../training/drill-diagram.ts";
import { badge } from "../ui/parts.ts";

const filters = ["All skills", "Serving", "Setting", "Spiking", "Blocking"];

export function training(scope: Scope): Node[] {
  const cards = drills.map((drill) => {
    const done = badge("", icon("check", 14), "Completed");
    const art = h(
      "div",
      { class: `drill-art ${drill.color}` },
      drillDiagram(drill.skill, 2, true),
      h("span", { class: "drill-number" }, `0${drill.id}`),
    );
    watch(scope, [completed], () => {
      if (completed.get().includes(drill.id)) art.append(done);
      else done.remove();
    });
    const el = h(
      "button",
      { class: "drill-card reveal", onclick: () => openDrill(drill) },
      art,
      h(
        "div",
        { class: "drill-content" },
        badge("", drill.skill),
        h("h2", {}, drill.title),
        h("p", {}, drill.description),
        h(
          "div",
          {},
          h("span", {}, icon("clock3", 14), `${drill.minutes} min · ${drill.level}`),
          icon("arrowUpRight", 20),
        ),
      ),
    );
    return { skill: drill.skill, el };
  });

  const grid = h("div", { class: "drill-grid" });
  const buttons = filters.map((name) => h("button", { onclick: () => choose(name) }, name));
  function choose(filter: string) {
    for (const button of buttons) {
      const selected = button.textContent === filter;
      setAttrs(button, { "aria-pressed": selected });
      button.classList.toggle("selected", selected);
    }
    const shown = cards.filter((c) => filter === "All skills" || c.skill === filter);
    setChildren(grid, ...shown.map((c) => c.el));
  }
  choose("All skills");

  const count = h("span");
  watch(scope, [completed], () =>
    setText(count, `${completed.get().length} of 4 drills completed`),
  );
  return [
    h(
      "div",
      { class: "training-toolbar reveal" },
      h("div", { class: "filter-list" }, ...buttons),
      count,
    ),
    grid,
  ];
}
