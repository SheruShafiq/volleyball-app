import { h, Scope, setAttrs, setText } from "./dom.ts";
import { icon } from "./icons.ts";
import { track } from "./analytics.ts";
import { headings, navItems, TEAM, type TabId } from "./data.ts";
import { reveal } from "./motion.ts";
import { fixturesScreen } from "./screens/fixtures.ts";
import { overview } from "./screens/overview.ts";
import { score } from "./screens/score.ts";
import { stats } from "./screens/stats.ts";
import { team } from "./screens/team.ts";
import { training } from "./screens/training.ts";
import { currentTab } from "./state.ts";
import { badge } from "./ui/parts.ts";
import { roving } from "./ui/roving.ts";

const screens: Record<TabId, (scope: Scope) => Node[]> = {
  overview,
  fixtures: fixturesScreen,
  team,
  stats,
  training,
  score,
};

/** One of the two tab bars (top on desktop, bottom on mobile); CSS shows one at a time. */
function tabBar(className: "desktop-nav" | "mobile-nav") {
  const desktop = className === "desktop-nav";
  const tabs = navItems.map((item) =>
    h(
      "button",
      {
        class: "tab",
        type: "button",
        role: "tab",
        id: `${className}-${item.id}`,
        "aria-controls": "screen",
        onclick: () => {
          if (currentTab.get() === item.id) return;
          currentTab.set(item.id);
          track("tab_view", { tab: item.id });
        },
      },
      icon(item.icon, desktop ? 17 : 21),
      desktop ? item.label : h("span", {}, item.label),
    ),
  );
  const setStop = roving(tabs);
  return {
    el: h(
      "div",
      { class: `tab-list ${className}`, role: "tablist", "aria-label": "Sections" },
      ...tabs,
    ),
    update(tab: TabId) {
      navItems.forEach((item, i) => setAttrs(tabs[i], { "aria-selected": item.id === tab }));
      setStop(navItems.findIndex((item) => item.id === tab));
    },
  };
}

export function createApp(): HTMLElement {
  const bars = [tabBar("desktop-nav"), tabBar("mobile-nav")] as const;
  const title = h("h1");
  const intro = h("p");
  const screen = h("div", { class: "tab-panel", id: "screen", role: "tabpanel", tabindex: 0 });

  const root = h(
    "div",
    { class: "app-shell" },
    h(
      "div",
      { class: "app-tabs" },
      h(
        "header",
        { class: "topbar" },
        h(
          "a",
          {
            class: "brand",
            href: "/",
            "aria-label": "Metanoia by Sheru home",
            // Already home: a plain click keeps the current screen, as before.
            onclick: (e) => {
              if (e instanceof MouseEvent && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey))
                e.preventDefault();
            },
          },
          icon("volleyball"),
          h(
            "span",
            { class: "brand-lockup" },
            h("span", { class: "brand-name" }, "metanoia", h("span", { class: "brand-dot" }, ".")),
            h("span", { class: "brand-byline" }, "by Sheru"),
          ),
        ),
        bars[0].el,
        h(
          "div",
          { class: "team-account" },
          h("span", { class: "account-avatar" }, "TV"),
          h("div", {}, h("strong", {}, TEAM), h("span", {}, "Team workspace")),
          badge("", "2026 / 27"),
        ),
      ),
      h(
        "div",
        { class: "workspace" },
        h(
          "div",
          { class: "page-heading reveal" },
          h(
            "div",
            {},
            h(
              "div",
              { class: "eyebrow" },
              "THUNDER VOLLEYBALL CLUB ",
              h("span", {}, "/"),
              " SEASON 2026–27",
            ),
            title,
            intro,
          ),
          h(
            "button",
            { class: "button dark", type: "button", onclick: () => currentTab.set("score") },
            h("span", { class: "live-dot" }),
            "Match center",
            icon("arrowUpRight", 17),
          ),
        ),
        screen,
      ),
      bars[1].el,
    ),
    h(
      "footer",
      { class: "site-footer" },
      h(
        "span",
        {},
        h("strong", {}, "Metanoia"),
        " ",
        h("span", { class: "brand-dot" }, "."),
        " by Sheru",
      ),
      h("span", {}, "Rally volleyball workspace"),
    ),
  );

  let scope = new Scope();
  function showScreen() {
    scope.dispose();
    scope = new Scope();
    const tab = currentTab.get();
    for (const bar of bars) bar.update(tab);
    setText(title, headings[tab].title);
    setText(intro, headings[tab].text);
    setAttrs(
      screen,
      tab === "score"
        ? { "aria-label": "Match center", "aria-labelledby": null }
        : { "aria-label": null, "aria-labelledby": `desktop-nav-${tab}` },
    );
    screen.replaceChildren(...screens[tab](scope));
    const animations = reveal(root);
    scope.add(() => {
      for (const animation of animations) animation.cancel();
    });
  }
  currentTab.watch(showScreen);
  showScreen();
  return root;
}
