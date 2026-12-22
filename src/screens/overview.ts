import { h, Scope, setText, type Child } from "../dom.ts";
import { icon, type IconName } from "../icons.ts";
import { drills, TEAM } from "../data.ts";
import { openDrill } from "../dialogs/drill.ts";
import { openLineup } from "../dialogs/lineup.ts";
import {
  completed,
  currentTab,
  fixtures,
  nextFixture,
  nextRules,
  players,
  sortedFixtures,
  totalPoints,
  watch,
} from "../state.ts";
import { badge, fixtureDate, fixtureRow, teamMark } from "../ui/parts.ts";

export function overview(scope: Scope): Node[] {
  return [
    h("div", { class: "overview-grid" }, nextMatch(), season()),
    metrics(scope),
    h("div", { class: "lower-grid" }, calendar(), trainPreview()),
    h(
      "div",
      { class: "bottom-note reveal" },
      h(
        "span",
        {},
        h("span", { class: "tiny-dot" }),
        "Good teams show up. Great teams show up together.",
      ),
      h("span", {}, "Demo workspace · Saved on this device"),
    ),
  ];
}

function nextMatch(): HTMLElement {
  const next = nextFixture();
  const date = next
    ? fixtureDate(next).toLocaleDateString("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "Add a fixture";
  return h(
    "section",
    { class: "next-match reveal" },
    h(
      "div",
      { class: "card-top" },
      badge("lime-badge", "UP NEXT"),
      h("span", {}, "Regional League · Matchday 09"),
    ),
    h(
      "div",
      { class: "match-teams" },
      h("div", {}, teamMark(), h("h2", {}, TEAM), h("span", {}, "HOME TEAM")),
      h(
        "div",
        { class: "versus" },
        "VS",
        h("span", {}, `BEST OF ${nextRules.get().setsToWin * 2 - 1}`),
      ),
      h(
        "div",
        {},
        teamMark(true),
        h("h2", {}, next?.opponent ?? "No opponent"),
        h("span", {}, "AWAY TEAM"),
      ),
    ),
    h(
      "div",
      { class: "match-bottom" },
      h(
        "div",
        {},
        h("span", {}, icon("calendarDays", 15), date, h("i"), ` ${next?.time ?? ""}`),
        h("span", {}, icon("mapPin", 15), next?.venue),
      ),
      h(
        "button",
        { class: "button lime", onclick: openLineup },
        "Set lineup",
        icon("arrowUpRight", 17),
      ),
    ),
  );
}

function season(): HTMLElement {
  return h(
    "section",
    { class: "momentum reveal" },
    h(
      "div",
      { class: "card-top" },
      h("span", { class: "eyebrow" }, "THE SEASON SO FAR"),
      icon("trophy", 20),
    ),
    h("h2", {}, "A little grit.", h("br"), "A lot of growth."),
    h("div", { class: "season-number" }, "08", h("span", {}, "matches played")),
    h(
      "div",
      { class: "season-form" },
      h("span", {}, "RECENT FORM"),
      h(
        "div",
        {},
        ...["W", "W", "L", "W", "W"].map((result) =>
          h("span", { class: result === "W" ? "win" : "loss" }, result),
        ),
      ),
    ),
    h(
      "div",
      { class: "momentum-footer" },
      h("span", {}, "6 wins · 2 losses"),
      badge("", "Sample season"),
    ),
  );
}

function metric(
  label: string,
  iconName: IconName,
  value: Child,
  unit: string,
  detail: Child,
  bars: number[],
): HTMLElement {
  return h(
    "div",
    { class: "metric" },
    h("div", { class: "metric-label" }, label, icon(iconName, 17)),
    h(
      "div",
      { class: "metric-body" },
      h("strong", {}, value, h("span", {}, unit)),
      h(
        "div",
        { class: "spark-bars", "aria-hidden": true },
        ...bars.map((height) => {
          const bar = h("i");
          bar.style.height = `${height * 0.55}px`;
          return bar;
        }),
      ),
    ),
    h("p", {}, detail),
  );
}

function metrics(scope: Scope): HTMLElement {
  const aces = players.get().reduce((sum, p) => sum + p.aces, 0);
  // Training can be completed from this screen, so this one updates in place.
  const count = document.createTextNode("");
  const training = metric("Training completed", "flame", count, " / 4", "", [
    14, 25, 20, 36, 32, 48, 60,
  ]);
  const detail = training.lastElementChild;
  watch(scope, [completed], () => {
    const done = completed.get().length;
    count.data = String(done);
    if (detail) setText(detail, done ? "Keep the momentum going" : "Your next rep starts here");
  });
  return h(
    "div",
    { class: "metrics reveal" },
    metric("Win rate", "trophy", "75", "%", "6 of 8 matches", [25, 40, 31, 50, 42, 64, 75]),
    metric("Team points", "target", totalPoints(), "", "Across your roster", [
      20, 35, 32, 47, 40, 63, 72,
    ]),
    metric("Service aces", "zap", aces, "", "Making first contact count", [
      20, 17, 35, 27, 48, 45, 68,
    ]),
    training,
  );
}

function calendar(): HTMLElement {
  return h(
    "section",
    { class: "panel reveal" },
    h(
      "div",
      { class: "section-heading" },
      h("h2", {}, "On the calendar ", h("span", {}, fixtures.get().length)),
      h(
        "button",
        { class: "text-button", onclick: () => currentTab.set("fixtures") },
        "All fixtures",
        icon("arrowRight", 16),
      ),
    ),
    ...sortedFixtures().slice(0, 3).map(fixtureRow),
  );
}

function trainPreview(): HTMLElement {
  const drill = drills[0];
  return h(
    "section",
    { class: "panel train-preview reveal" },
    h(
      "div",
      { class: "section-heading" },
      h("h2", {}, "A little better, every day."),
      icon("zap", 19),
    ),
    h(
      "div",
      { class: "drill-mini" },
      h("div", { class: "drill-icon" }, icon("target", 38)),
      h(
        "div",
        {},
        badge("", drill.skill),
        h("h3", {}, drill.title),
        h("p", {}, `${drill.minutes} min `, h("span", {}, "·"), ` ${drill.level}`),
      ),
    ),
    h(
      "button",
      { class: "button outline full", onclick: () => openDrill(drill) },
      icon("play", 15),
      "Start this drill",
      icon("arrowUpRight", 17),
    ),
  );
}
