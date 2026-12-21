import { h, setAttrs, setChildren, setText, type Scope } from "../dom.ts";
import { icon } from "../icons.ts";
import type { Skill } from "../data.ts";
import { ease, onReducedMotionChange, reducedMotion } from "../motion.ts";
import { demos, drillDiagram } from "./drill-diagram.ts";

const FLIGHT = 2400;
const PLAYER_MOVE = 1100;
/** Time to read the caption before the next step. */
const HOLD = 2100;
const SAMPLES = 40;

/** The step-by-step movement guide: diagram, playback controls and list of steps. */
export function drillDemo(scope: Scope, skill: Skill, steps: string[]): HTMLElement {
  const demo = demos[skill];
  let step = 0;
  let playing = false;
  /** The current step's animations; empty while the diagram is at rest. */
  let running: Animation[] = [];

  let diagram = drillDiagram(skill, 0);
  const counter = h("span");
  const title = h("strong");
  const cue = h("p");
  const playButton = h("button", { class: "button dark", type: "button", onclick: togglePlay });
  const control = (name: "arrowLeft" | "arrowRight" | "rotateCcw", label: string, run: () => void) =>
    h(
      "button",
      { class: "button outline", type: "button", "aria-label": label, onclick: run },
      icon(name, name === "rotateCcw" ? 16 : 17),
    );
  const reducedNote = h(
    "p",
    { class: "demo-motion-note" },
    "Reduced motion is on. Use the arrows or steps to view each position.",
  );
  const stepButtons = steps.map((text, i) =>
    h(
      "button",
      { type: "button", onclick: () => choose(i) },
      h("span", {}, i + 1),
      h("div", {}, h("strong", {}, demo.titles[i]), h("p", {}, text)),
    ),
  );

  function stop() {
    for (const animation of running) animation.cancel();
    running = [];
  }

  /** Draws the current step at rest: ball at the start of its path, player in position. */
  function show() {
    stop();
    const next = drillDiagram(skill, step);
    diagram.replaceWith(next);
    diagram = next;
    const { ball, at } = flight();
    const rest = at(reducedMotion() ? 1 : 0);
    setAttrs(ball, { cx: rest.x, cy: rest.y });
    setText(counter, `${step + 1} / ${steps.length}`);
    setText(title, demo.titles[step]);
    setText(cue, demo.cues[step]);
    stepButtons.forEach((b, i) => setAttrs(b, { "aria-current": i === step ? "step" : null }));
    updateControls();
  }

  function flight() {
    const ball = diagram.querySelector<SVGCircleElement>(".demo-ball");
    const path = diagram.querySelector<SVGPathElement>(".demo-flight");
    if (!ball || !path) throw new Error("Drill diagram has no ball");
    const length = path.getTotalLength();
    return { ball, at: (t: number) => path.getPointAtLength(t * length) };
  }

  function start() {
    const { ball, at } = flight();
    const from = at(0);
    const duration = FLIGHT + HOLD;
    const frame = (t: number, offset: number): Keyframe => {
      const p = at(t);
      return { transform: `translate(${p.x - from.x}px, ${p.y - from.y}px)`, offset };
    };
    const frames = Array.from({ length: SAMPLES + 1 }, (_, i) =>
      frame(i / SAMPLES, ((i / SAMPLES) * FLIGHT) / duration),
    );
    // The hold is part of the keyframes: Safari doesn't report the end of an
    // animation that has an endDelay.
    frames.push(frame(1, 1));
    const ballFlight = ball.animate(frames, { duration, fill: "forwards" });
    ballFlight.onfinish = () => {
      step = (step + 1) % steps.length;
      show();
      start();
    };
    running = [ballFlight];
    const player = diagram.querySelector(".demo-player");
    if (player && (skill === "Spiking" || skill === "Blocking")) {
      const move = [demo.player[Math.max(0, step - 1)], demo.player[step]].map(([x, y]) => ({
        transform: `translate(${x}px, ${y}px)`,
      }));
      running.push(
        player.animate(move, { duration: PLAYER_MOVE, easing: ease.inOut, fill: "forwards" }),
      );
    }
  }

  function updateControls() {
    setChildren(playButton, icon(playing ? "pause" : "play", 16), playing ? "Pause" : "Play demo");
    playButton.disabled = reducedMotion();
    reducedNote.hidden = !reducedMotion();
  }

  function togglePlay() {
    playing = !playing;
    if (!playing) for (const animation of running) animation.pause();
    else if (!running.length) start();
    // Leaves an animation alone that has already finished; play() would restart it.
    else for (const a of running) if (a.playState === "paused") a.play();
    updateControls();
  }

  function choose(i: number) {
    playing = false;
    step = (i + steps.length) % steps.length;
    show();
  }

  function replay() {
    playing = !reducedMotion();
    step = 0;
    show();
    if (playing) start();
  }

  const root = h(
    "div",
    { class: "drill-walkthrough" },
    h(
      "div",
      { class: "demo-surface" },
      h(
        "div",
        { class: "demo-heading" },
        h("span", {}, `${skill === "Blocking" ? "FRONT VIEW" : "SIDE VIEW"} · MOVEMENT GUIDE`),
        counter,
      ),
      diagram,
      h("div", { class: "demo-caption", "aria-live": "polite" }, title, cue),
    ),
    h(
      "div",
      { class: "demo-controls" },
      control("arrowLeft", "Previous drill step", () => choose(step - 1)),
      playButton,
      control("rotateCcw", "Replay demonstration", replay),
      control("arrowRight", "Next drill step", () => choose(step + 1)),
    ),
    reducedNote,
    h("ol", { class: "visual-drill-steps" }, ...stepButtons.map((b) => h("li", {}, b))),
    h(
      "p",
      { class: "demo-motion-note" },
      "Schematic movement guide; distances and timing are illustrative. ",
      h(
        "a",
        {
          href: "https://usavolleyball.org/resources-for-athletes/volleyball-specific-skills/",
          target: "_blank",
          rel: "noreferrer",
        },
        "More coaching guidance ↗",
      ),
    ),
  );
  show();
  scope.add(stop);
  scope.add(
    onReducedMotionChange(() => {
      playing = false;
      show();
    }),
  );
  return root;
}
