import { s, setAttrs, setText, h, type Child } from "../dom.ts";
import {
  attackPosition,
  examplePasserFor,
  exampleHitterFor,
  overlapRulesFor,
  phasePosition,
  receiveFor,
  setterRouteControl,
  settingTarget,
  type CourtPlayer,
  type CourtPoint,
  type ReceivePhase,
  type RoleId,
  type SystemId,
} from "../lib/formation.ts";
import { ease, reducedMotion } from "../motion.ts";

// Top-down court. 1 m = 34 px. Net at y = 78, your baseline at y = 384.
const M = 34;
const X = (x: number) => 180 + x * M;
const Y = (z: number) => 78 + z * M;
const serveOrigin: CourtPoint = { x: -3.85, z: -1.2 };

type Pt = { x: number; y: number };
const toPx = (p: CourtPoint): Pt => ({ x: X(p.x), y: Y(p.z) });
const translate = (p: Pt) => `translate(${p.x}px, ${p.y}px)`;
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});
const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
/** Points along a movement, evenly spaced in time. */
const sample = (at: (t: number) => Pt, count = 36) =>
  Array.from({ length: count + 1 }, (_, i) => at(i / count));

/** Ball flight for the phase: ground start, ground end, apex height in px. */
function flightFor(rotation: number, phase: ReceivePhase, system: SystemId) {
  const passer = examplePasserFor(rotation, system);
  const hitter = exampleHitterFor(rotation, system);
  if (phase === 1) return { from: serveOrigin, to: { x: passer.x, z: passer.z - 0.3 }, h: 70 };
  if (phase === 2) return { from: { x: passer.x, z: passer.z - 0.3 }, to: settingTarget, h: 95 };
  if (phase === 3) {
    const a = attackPosition(rotation, hitter.id, system);
    return { from: settingTarget, to: { x: a.x + 0.35, z: a.z - 0.55 }, h: 80 };
  }
  return null;
}

export type CourtState = {
  system: SystemId;
  rotation: number;
  phase: ReceivePhase;
  /** Goes up to play the current phase's movement again. */
  replay: number;
  playing: boolean;
  selected: RoleId;
  showOverlap: boolean;
};

type Token = {
  el: SVGGElement;
  update: (p: CourtPlayer, state: CourtState, neighbor: boolean) => void;
};

export function createCourt(handlers: {
  onSelect: (id: RoleId) => void;
  onSwipe: (delta: 1 | -1) => void;
}) {
  let tokens = new Map<RoleId, Token>();
  let last: CourtState | null = null;
  const moves = new Map<Element, Animation>();

  /* ------------------------------------------------------------ drawing -- */

  const zones = s(
    "g",
    {},
    ...[
      [4, -3, 1.5],
      [3, 0, 1.5],
      [2, 3, 1.5],
      [5, -3, 6],
      [6, 0, 6],
      [1, 3, 6],
    ].map(([n, x, z]) =>
      s("text", { x: X(x), y: Y(z), "text-anchor": "middle", "dominant-baseline": "central" }, n),
    ),
  );
  const backRow = rowLabel(6, "");
  const pools = s("g");
  const target = s(
    "g",
    {},
    s("circle", { cx: X(settingTarget.x), cy: Y(settingTarget.z), r: 15 }),
    s(
      "text",
      { x: X(settingTarget.x), y: Y(settingTarget.z) + 28, "text-anchor": "middle" },
      "SET HERE",
    ),
  );
  const guides = s("g");
  const team = s("g");
  const shadow = s("ellipse", { rx: 6, ry: 2.5, class: "rx-ball-shadow" });
  const ball = s(
    "g",
    {},
    s("circle", { r: 6.5, class: "rx-ball" }),
    s("path", { d: "M-6 -1 Q0 3 6 -1 M-2 -6 Q1 0 -2 6", class: "rx-ball-seam" }),
  );
  const svg = s(
    "svg",
    { viewBox: "0 0 360 400", role: "group" },
    s(
      "defs",
      {},
      arrowHead("rx-arrow", "#e6f69b"),
      arrowHead("rx-arrow-white", "#f4f7ec"),
      s(
        "radialGradient",
        { id: "rx-pass-zone" },
        s("stop", { offset: 0, "stop-color": "#a7d6ff", "stop-opacity": 0.32 }),
        s("stop", { offset: 1, "stop-color": "#a7d6ff", "stop-opacity": 0 }),
      ),
    ),
    // Opponent side
    s("rect", { x: X(-4.5), y: 10, width: 9 * M, height: 68, fill: "#3f5f51", rx: 4 }),
    s(
      "text",
      { x: X(0.7), y: 34, class: "rx-svg-caption", "text-anchor": "middle" },
      "OPPONENT SERVES FROM HERE ↓",
    ),
    // Your court: front zone lighter than back zone
    s("rect", { x: X(-4.5), y: Y(0), width: 9 * M, height: 3 * M, fill: "#2f5d51" }),
    s("rect", { x: X(-4.5), y: Y(3), width: 9 * M, height: 6 * M, fill: "#244a40" }),
    s("rect", {
      x: X(-4.5),
      y: Y(0),
      width: 9 * M,
      height: 9 * M,
      fill: "none",
      stroke: "#c9dcc4",
      "stroke-width": 1.5,
    }),
    s("line", {
      x1: X(-4.5),
      x2: X(4.5),
      y1: Y(3),
      y2: Y(3),
      stroke: "#c9dcc4",
      "stroke-width": 1.2,
      "stroke-dasharray": "5 4",
    }),
    rowLabel(1.5, "FRONT · attacks"),
    backRow,
    zones,
    // Net
    s("line", {
      x1: X(-4.75),
      x2: X(4.75),
      y1: Y(0),
      y2: Y(0),
      stroke: "#f2f6ee",
      "stroke-width": 4,
      "stroke-linecap": "round",
    }),
    s("text", { x: X(-4.75), y: Y(0) - 6, class: "rx-svg-small" }, "NET"),
    pools,
    target,
    guides,
    team,
    shadow,
    ball,
  );
  const el = h("div", { class: "rx-court" }, svg);

  /** Coverage pools under the passers, the setter's run, the ball's path and overlap lines. */
  function drawGuides(state: CourtState, players: CourtPlayer[], me: CourtPlayer) {
    const { system, rotation, phase } = state;
    pools.replaceChildren(
      ...players
        .filter((p) => p.passer)
        .map((p) => s("circle", { cx: X(p.x), cy: Y(p.z), r: 1.75 * M, fill: "url(#rx-pass-zone)" })),
    );
    const lines: Child[] = [];
    const route = setterRouteControl(rotation, system);
    const setter = players.find((p) => p.activeSetter);
    if (phase < 2 && route && setter)
      lines.push(curve(toPx(setter), toPx(route), toPx(settingTarget), "rx-route", "rx-arrow"));
    const flight = flightFor(rotation, phase, system);
    if (flight) {
      const a = toPx(flight.from),
        b = toPx(flight.to);
      const top = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - flight.h * 2 };
      lines.push(curve(a, top, b, "rx-flight", "rx-arrow-white"));
    }
    const overlap =
      state.showOverlap && phase === 0 ? overlapRulesFor(rotation, me.id, system) : [];
    for (const rule of overlap)
      lines.push(
        s("line", {
          x1: X(me.x),
          y1: Y(me.z),
          x2: X(rule.neighbor.x),
          y2: Y(rule.neighbor.z),
          class: `rx-overlap ${rule.satisfied ? "" : "bad"}`.trim(),
        }),
      );
    guides.replaceChildren(...lines.filter((line) => line instanceof Node));
    return new Set(overlap.map((rule) => rule.neighbor.id));
  }

  function createToken(id: RoleId): Token {
    const body = s("circle", { r: 15.5, class: "body" });
    const label = s("text", {
      "dominant-baseline": "central",
      "text-anchor": "middle",
      class: "label",
    });
    const tag = s(
      "g",
      { class: "set-tag", transform: "translate(0 -24)" },
      s("rect", { x: -13, y: -7, width: 26, height: 13, rx: 6.5 }),
      s("text", { "text-anchor": "middle", "dominant-baseline": "central", y: -0.5 }, "SETS"),
    );
    const token = s(
      "g",
      {
        role: "button",
        tabindex: 0,
        onclick: () => handlers.onSelect(id),
        onkeydown: (e) => {
          if (e instanceof KeyboardEvent && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handlers.onSelect(id);
          }
        },
      },
      s("circle", { r: 24, class: "hit" }),
      s("circle", { r: 20, class: "pass-ring" }),
      s("circle", { r: 21, class: "select-ring" }),
      body,
      label,
    );
    return {
      el: token,
      update(p, { phase, selected }, neighbor) {
        const isSelected = selected === p.id;
        setAttrs(token, {
          class: [
            "rx-token",
            p.activeSetter && "active-setter",
            p.restingSetter && "resting-setter",
            p.passer && phase < 2 && "passer",
            isSelected && "selected",
            neighbor && "neighbor",
          ]
            .filter(Boolean)
            .join(" "),
          "aria-pressed": isSelected,
          "aria-label": `${p.name}, ${p.frontRow ? "front" : "back"} row, zone ${p.zone}${p.activeSetter ? ", setting this rotation" : ""}${p.passer ? ", passer" : ""}`,
        });
        body.style.fill = p.color;
        setText(label, p.label);
        if (p.activeSetter) token.append(tag);
        else tag.remove();
      },
    };
  }

  /* ----------------------------------------------------------- movement -- */

  /** Puts an element at the last point, moving it there along the points if a duration is given. */
  function move(target: SVGElement, points: Pt[], timing?: KeyframeAnimationOptions) {
    moves.get(target)?.cancel();
    moves.delete(target);
    target.style.transform = translate(points[points.length - 1]);
    if (!timing) return;
    const animation = target.animate(
      points.map((p) => ({ transform: translate(p) })),
      { fill: "backwards", ...timing },
    );
    moves.set(target, animation);
    animation.onfinish = () => moves.delete(target);
  }
  /** Where an element is right now, also halfway through a movement. */
  function whereIs(target: Element): Pt {
    const { e, f } = new DOMMatrix(getComputedStyle(target).transform);
    return { x: e, y: f };
  }
  const under = (p: Pt): Pt => ({ x: p.x, y: p.y + 4 });

  function moveTeam(state: CourtState, previous: CourtState | null, players: CourtPlayer[]) {
    const { system, rotation, phase } = state;
    const at = (id: RoleId, when: ReceivePhase) => toPx(phasePosition(rotation, id, when, system));
    const flight = flightFor(rotation, phase, system);
    const restBall = () => {
      const p = toPx(flight ? flight.to : serveOrigin);
      move(ball, [p]);
      move(shadow, [under(p)]);
    };

    if (!previous || previous.system !== system || reducedMotion()) {
      for (const [id, token] of tokens) move(token.el, [at(id, phase)]);
      restBall();
      return;
    }
    if (previous.rotation !== rotation) {
      // Show the team rotating into the new receive pattern.
      for (const [id, { el }] of tokens)
        move(el, [whereIs(el), at(id, phase)], { duration: 700, easing: ease.inOut });
      restBall();
      return;
    }
    // Stepping forward one phase replays that phase's movement from the
    // previous step; any other jump glides from where tokens are now.
    const stepForward =
      phase === previous.phase + 1 || (phase === previous.phase && phase > 0);
    const before = Math.max(0, phase - 1) as ReceivePhase;
    const pace = state.playing ? 1000 : 750;
    const route = setterRouteControl(rotation, system);
    for (const p of players) {
      const token = tokens.get(p.id)?.el;
      if (!token) continue;
      if (phase === 1 && p.activeSetter && route && stepForward) {
        const a = toPx(p),
          c = toPx(route),
          b = toPx(settingTarget);
        move(
          token,
          sample((t) => quad(a, c, b, easeInOutQuad(t))),
          { duration: 1.7 * pace, delay: 150 },
        );
      } else
        move(token, [stepForward ? at(p.id, before) : whereIs(token), at(p.id, phase)], {
          duration: 1.25 * pace,
          delay: phase === 2 ? 0.45 * pace : 0,
          easing: ease.inOut,
        });
    }
    if (flight && stepForward) {
      const a = toPx(flight.from),
        b = toPx(flight.to);
      const ground = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      const timing = { duration: 1.5 * pace };
      move(
        ball,
        sample((t) => ({ x: ground(t).x, y: ground(t).y - Math.sin(Math.PI * t) * flight.h })),
        timing,
      );
      move(shadow, [under(a), under(b)], timing);
    } else restBall();
  }

  /* -------------------------------------------------------------- input -- */

  let swipe: Pt | null = null;
  el.addEventListener("pointerdown", (e) => (swipe = { x: e.clientX, y: e.clientY }));
  el.addEventListener("pointercancel", () => (swipe = null));
  el.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x,
      dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) handlers.onSwipe(dx < 0 ? 1 : -1);
  });

  return {
    el,
    update(state: CourtState) {
      const { system, rotation, phase, showOverlap } = state;
      const players = receiveFor(rotation, system);
      const me = players.find((p) => p.id === state.selected) ?? players[0];
      if (last?.system !== system) {
        for (const { el } of tokens.values()) moves.get(el)?.cancel();
        tokens = new Map(players.map((p) => [p.id, createToken(p.id)]));
        team.replaceChildren(...[...tokens.values()].map((t) => t.el));
      }
      setAttrs(svg, {
        "aria-label": `${system} serve receive, rotation ${rotation + 1}. Swipe left or right to change rotation.`,
      });
      setAttrs(zones, {
        class: `rx-zones ${phase === 0 ? "" : "faded"} ${showOverlap ? "strong" : ""}`,
      });
      setAttrs(pools, { class: `rx-pools ${phase < 2 ? "" : "hidden"}` });
      setAttrs(target, { class: `rx-target ${phase === 2 ? "pulse" : ""}` });
      setText(backRow, system === "4-2" ? "BACK · passes" : "BACK ROW");
      const neighbors = drawGuides(state, players, me);
      for (const p of players) tokens.get(p.id)?.update(p, state, neighbors.has(p.id));

      const moved =
        !last ||
        last.system !== system ||
        last.rotation !== rotation ||
        last.phase !== phase ||
        last.replay !== state.replay;
      const previous = last;
      last = state;
      if (moved) moveTeam(state, previous, players);
    },
    destroy() {
      for (const animation of moves.values()) animation.cancel();
      moves.clear();
    },
  };
}

function rowLabel(z: number, text: string) {
  return s(
    "text",
    {
      transform: `translate(${X(-4.5) - 9} ${Y(z)}) rotate(-90)`,
      "text-anchor": "middle",
      class: "rx-svg-row",
    },
    text,
  );
}

function arrowHead(id: string, fill: string) {
  return s(
    "marker",
    {
      id,
      viewBox: "0 0 10 10",
      refX: 7,
      refY: 5,
      markerWidth: 5,
      markerHeight: 5,
      orient: "auto-start-reverse",
    },
    s("path", { d: "M0 0 L10 5 L0 10 z", fill }),
  );
}

function curve(a: Pt, control: Pt, b: Pt, className: string, marker: string) {
  return s("path", {
    d: `M${a.x} ${a.y} Q${control.x} ${control.y} ${b.x} ${b.y}`,
    class: className,
    "marker-end": `url(#${marker})`,
  });
}
