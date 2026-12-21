import { h, setAttrs, setChildren, setText, type Child, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import { track } from "../analytics.ts";
import {
  activeSetterFor,
  lessonsFor,
  receiveFor,
  type CourtPlayer,
  type ReceivePhase,
  type RoleId,
  type SystemId,
} from "../lib/formation.ts";
import { onReducedMotionChange, reducedMotion } from "../motion.ts";
import { badge } from "../ui/parts.ts";
import { roving } from "../ui/roving.ts";
import { jobFor, overlapSentence, stepCopy } from "./copy.ts";
import { createCourt } from "./court.ts";

const STORAGE_KEY = "rally.receive.system";
const phases = [
  { phase: 0, name: "Ready" },
  { phase: 1, name: "Serve" },
  { phase: 2, name: "Pass" },
  { phase: 3, name: "Set" },
] as const;
const systemChoices = [
  { id: "4-2", label: "4–2", note: "2 setters" },
  { id: "5-1", label: "5–1", note: "1 setter" },
] as const;

function savedSystem(): SystemId {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "5-1") return "5-1";
  } catch {
    /* storage unavailable */
  }
  return "4-2";
}

/** The serve-receive classroom: system switch, rotations, animated court and coaching. */
export function classroom(scope: Scope): HTMLElement {
  let system = savedSystem();
  let rotation = 0;
  let phase: ReceivePhase = 0;
  let playing = false;
  let replay = 0;
  let selected: RoleId = activeSetterFor(rotation, system).id;
  let showOverlap = false;
  let timer = 0;

  /* ------------------------------------------------------------ actions -- */

  function chooseSystem(next: SystemId) {
    if (next === system) return;
    track("formation_system", { system: next });
    system = next;
    selected = activeSetterFor(rotation, next).id;
    phase = 0;
    playing = false;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
    render();
  }
  function chooseRotation(r: number) {
    const next = ((r % 6) + 6) % 6;
    track("formation_rotation", { system, rotation: next + 1 });
    // Keep following the setter role across rotations where it changes hands.
    if (tracked().kind === "setter") selected = activeSetterFor(next, system).id;
    rotation = next;
    phase = 0;
    playing = false;
    render();
  }
  function choosePhase(next: ReceivePhase) {
    playing = false;
    phase = next;
    render();
  }
  function stepBy(delta: 1 | -1) {
    const next = phases.find((p) => p.phase === phase + delta);
    if (next) choosePhase(next.phase);
  }
  function setOverlap(on: boolean) {
    showOverlap = on;
    if (on) choosePhase(0);
    else render();
  }
  function togglePlay() {
    if (playing) playing = false;
    else {
      track("formation_play", { system, rotation: rotation + 1 });
      if (phase === 3 || reducedMotion()) phase = 0;
      replay++;
      playing = !reducedMotion();
    }
    render();
  }
  /** While playing, moves on to the next step once this one has been shown. */
  function schedule() {
    clearTimeout(timer);
    if (!playing) return;
    timer = window.setTimeout(
      () => {
        if (phase === 3) {
          playing = false;
          render();
        } else {
          phase = phases[phase + 1].phase;
          render();
          schedule();
        }
      },
      phase === 0 ? 900 : 2300,
    );
  }
  function select(id: RoleId) {
    selected = id;
    render();
  }
  const tracked = (): CourtPlayer => {
    const players = receiveFor(rotation, system);
    return players.find((p) => p.id === selected) ?? activeSetterFor(rotation, system);
  };

  /* -------------------------------------------------------------- parts -- */

  const systemButtons = systemChoices.map(({ id, label, note }) =>
    h(
      "button",
      { role: "radio", onclick: () => chooseSystem(id) },
      h("strong", {}, label),
      h("span", {}, note),
    ),
  );
  const setSystemStop = roving(systemButtons);

  const rotationButtons = [0, 1, 2, 3, 4, 5].map((r) =>
    h("button", { "aria-label": `Rotation ${r + 1}`, onclick: () => chooseRotation(r) }, r + 1),
  );
  const groups = [0, 1].map((g) => {
    const label = h("span", { class: "rx-group-label" });
    const el = h(
      "div",
      { class: "rx-group" },
      label,
      h("div", {}, ...rotationButtons.slice(g * 3, g * 3 + 3)),
    );
    return { el, label };
  });
  const arrow = (name: "chevronLeft" | "chevronRight", label: string, delta: 1 | -1) =>
    h(
      "button",
      { class: "rx-arrow", "aria-label": label, onclick: () => chooseRotation(rotation + delta) },
      icon(name, 20),
    );
  const status = h("p", { class: "rx-status", "aria-live": "polite" });

  const stepPill = h("span", { class: "rx-step-pill" });
  const cue = h("span", { class: "rx-cue" });
  const overlapToggle = h(
    "button",
    { onclick: () => setOverlap(!showOverlap) },
    icon("shieldCheck", 15),
    "Overlap",
  );
  const court = createCourt({ onSelect: select, onSwipe: (d) => chooseRotation(rotation + d) });
  const stepButtons = phases.map(({ phase: p, name }) =>
    h(
      "button",
      { role: "tab", "aria-controls": "rx-coaching", onclick: () => choosePhase(p) },
      h("span", { class: "bar" }),
      h("span", { class: "name" }, `${p + 1} ${name}`),
    ),
  );
  const setStepStop = roving(stepButtons);
  const previousStep = h(
    "button",
    { class: "button outline", "aria-label": "Previous step", onclick: () => stepBy(-1) },
    icon("chevronLeft", 18),
  );
  const nextStep = h(
    "button",
    { class: "button outline", "aria-label": "Next step", onclick: () => stepBy(1) },
    icon("chevronRight", 18),
  );
  const playButton = h("button", { class: "button dark rx-play", onclick: togglePlay });

  const card = h("div", { class: "rx-card", id: "rx-coaching", "aria-live": "polite" });
  const playerBadge = h("span", { class: "rx-chip-badge" });
  const playerName = h("strong");
  const playerPlace = h("span");
  const playerJob = h("p");
  const ruleText = document.createTextNode("");
  const showOnCourt = h(
    "button",
    { class: "text-button", onclick: () => setOverlap(true) },
    "Show on court",
  );
  const rule = h("p", { class: "rx-rule" }, icon("shieldCheck", 15), ruleText);
  const chips = h("div", { class: "rx-chips", role: "group", "aria-label": "Follow a player" });
  const reference = h("p", { class: "rx-reference" });

  const root = h(
    "section",
    { class: "rx panel reveal" },
    h(
      "header",
      { class: "rx-head" },
      h(
        "div",
        { class: "rx-title" },
        badge("", "LEARN THE GAME · SERVE RECEIVE"),
        h("h2", {}, "Where do we stand when they serve?"),
      ),
      h(
        "div",
        { class: "rx-system", role: "radiogroup", "aria-label": "Offensive system" },
        ...systemButtons,
      ),
    ),
    h(
      "div",
      { class: "rx-rotations" },
      arrow("chevronLeft", "Previous rotation", -1),
      ...groups.map((g) => g.el),
      arrow("chevronRight", "Next rotation", 1),
    ),
    status,
    h(
      "div",
      { class: "rx-layout" },
      h(
        "div",
        { class: "rx-stage" },
        h("div", { class: "rx-stage-top" }, stepPill, cue, overlapToggle),
        court.el,
        h(
          "div",
          { class: "rx-legend", "aria-hidden": true },
          h("span", {}, h("i", { class: "k-pass" }), "Passes"),
          h("span", {}, h("i", { class: "k-set" }), "Sets"),
          h("span", {}, h("i", { class: "k-route" }), "Setter run"),
          h("span", {}, h("i", { class: "k-ball" }), "Ball"),
        ),
        h(
          "div",
          { class: "rx-steps", role: "tablist", "aria-label": "Steps of the play" },
          ...stepButtons,
        ),
        h("div", { class: "rx-transport" }, previousStep, playButton, nextStep),
        h("p", { class: "rx-swipe-hint" }, "Swipe the court to change rotation"),
      ),
      h(
        "aside",
        { class: "rx-coach" },
        card,
        h(
          "div",
          { class: "rx-player" },
          h(
            "div",
            { class: "rx-player-head" },
            playerBadge,
            h("div", {}, playerName, playerPlace),
          ),
          playerJob,
          rule,
          chips,
        ),
        ...explanations(),
        reference,
      ),
    ),
  );

  /* ------------------------------------------------------------- render -- */

  /** Replaces the children only when the key changes, so live regions stay quiet. */
  const shown = new Map<Element, string>();
  function fill(el: Element, key: string, build: () => Child[]) {
    if (shown.get(el) === key) return;
    shown.set(el, key);
    setChildren(el, ...build());
  }

  let chipButtons = new Map<RoleId, { button: HTMLElement; mark: HTMLElement; name: Text }>();

  function render() {
    const players = receiveFor(rotation, system);
    const setter = activeSetterFor(rotation, system);
    const resting = players.find((p) => p.restingSetter);
    const player = tracked();
    const copy = stepCopy(system, rotation)[phase];
    const lesson = lessonsFor(system)[rotation];
    const key = `${system} ${rotation} ${phase}`;

    setAttrs(root, { "aria-label": `Learn ${system} serve receive` });
    systemChoices.forEach(({ id }, i) =>
      setAttrs(systemButtons[i], { "aria-checked": id === system }),
    );
    setSystemStop(systemChoices.findIndex((c) => c.id === system));
    const labels =
      system === "4-2" ? ["S1 sets", "S2 sets"] : ["Setter in back", "Setter in front"];
    groups.forEach(({ el, label }, g) => {
      setText(label, labels[g]);
      el.classList.toggle("current", Math.floor(rotation / 3) === g);
    });
    rotationButtons.forEach((b, r) => setAttrs(b, { "aria-pressed": r === rotation }));

    fill(status, `${system} ${rotation}`, () => [
      h(
        "span",
        { class: "rx-who" },
        h("span", { class: "rx-dot setter" }),
        h("strong", {}, `${setter.label} sets`),
        h(
          "span",
          {},
          `${system === "5-1" ? `${setter.frontRow ? "front" : "back"} row · ` : ""}zone ${setter.zone}`,
        ),
      ),
      resting &&
        h(
          "span",
          { class: "rx-who" },
          h("span", { class: "rx-dot resting" }),
          h("strong", {}, `${resting.label} passes`),
          h("span", {}, `zone ${resting.zone}`),
        ),
    ]);

    setText(stepPill, `${phase + 1} · ${phases[phase].name}`);
    setText(cue, copy.cue);
    setAttrs(overlapToggle, {
      class: `rx-overlap-toggle ${showOverlap ? "on" : ""}`.trim(),
      "aria-pressed": showOverlap,
    });
    court.update({
      system,
      rotation,
      phase,
      replay,
      playing,
      selected: player.id,
      showOverlap,
    });
    stepButtons.forEach((b, i) =>
      setAttrs(b, { "aria-selected": i === phase, class: i <= phase ? "done" : "" }),
    );
    setStepStop(phase);
    previousStep.disabled = phase === 0;
    nextStep.disabled = phase === 3;
    const play = playing
      ? { icon: "pause" as const, text: "Pause" }
      : phase === 3
        ? { icon: "rotateCcw" as const, text: "Watch again" }
        : { icon: "play" as const, text: reducedMotion() ? "Show from start" : "Watch the play" };
    fill(playButton, play.text, () => [icon(play.icon, 17), play.text]);

    fill(card, key, () => [
      h("span", { class: "eyebrow" }, `ROTATION ${rotation + 1} · STEP ${phase + 1} OF 4`),
      h("h3", {}, copy.title),
      h("p", {}, copy.text),
      h(
        "div",
        { class: "rx-lesson" },
        h("strong", {}, lesson.title),
        h("p", {}, phase < 2 ? lesson.why : lesson.attack),
      ),
      system === "4-2" &&
        h(
          "p",
          { class: "rx-mirror" },
          icon("skipForward", 14),
          `Rotation ${((rotation + 3) % 6) + 1} is this same pattern with every 1 and 2 swapped. Learn three, know all six.`,
        ),
    ]);

    setText(playerBadge, player.label);
    playerBadge.style.background = player.color;
    setText(playerName, player.name);
    setText(playerPlace, `${player.frontRow ? "Front" : "Back"} row · zone ${player.zone}`);
    setText(playerJob, jobFor(player, system, rotation));
    ruleText.data = overlapSentence(rotation, player.id, system);
    if (showOverlap) showOnCourt.remove();
    else if (!showOnCourt.parentNode) rule.append(showOnCourt);

    fill(chips, system, () => {
      chipButtons = new Map(
        players.map((p) => {
          const mark = h("span"),
            name = document.createTextNode("");
          const button = h("button", { onclick: () => select(p.id) }, mark, name);
          return [p.id, { button, mark, name }];
        }),
      );
      return [...chipButtons.values()].map((c) => c.button);
    });
    for (const p of players) {
      const chip = chipButtons.get(p.id);
      if (!chip) continue;
      setAttrs(chip.button, { "aria-pressed": p.id === player.id });
      setText(chip.mark, p.label);
      chip.mark.style.background = p.color;
      chip.name.data = p.short;
    }
    setText(
      reference,
      system === "4-2"
        ? "Teaching variant: the setter sets from right front, the libero replaces the back-row middle and the whole back row passes. Some teams set from the middle or receive with five; coaches may adjust."
        : "Teaching variant: three passers, and a libero replaces the back-row middle. Positions and timing are simplified; coaches may adjust.",
    );
    schedule();
  }

  render();
  scope.add(
    onReducedMotionChange(() => {
      if (reducedMotion()) playing = false;
      render();
    }),
  );
  scope.add(() => {
    clearTimeout(timer);
    court.destroy();
  });
  return root;
}

function explanations(): HTMLElement[] {
  return [
    h(
      "details",
      { class: "rx-details" },
      h("summary", {}, "How does the overlap rule work?"),
      h(
        "p",
        {},
        "Until the serve is hit, each player must keep their rotation order: front-row players ahead of the back-row player behind them, and left-to-right order within each row (4 · 3 · 2 in front, 5 · 6 · 1 behind). Tap ",
        h("strong", {}, "Overlap"),
        " and pick a player to see their neighbours. Once the serve is hit, everyone can move, but back-row players still cannot block or attack above the net in front of the attack line.",
      ),
    ),
    h(
      "details",
      { class: "rx-details" },
      h("summary", {}, "4–2 or 5–1: what’s the difference?"),
      h(
        "p",
        {},
        h("strong", {}, "4–2:"),
        " two setters stand opposite each other, so one is always in the front row. That one sets. You only ever have two front-row attackers, but nobody has to run far, which makes it the easier system to learn.",
      ),
      h(
        "p",
        {},
        h("strong", {}, "5–1:"),
        " one setter sets in all six rotations, even from the back row. That gives three front-row attackers half the time, but the setter must hide during serve receive and run to the target.",
      ),
    ),
  ];
}
