import { s, type Child } from "../dom.ts";
import type { Skill } from "../data.ts";

type Demo = {
  titles: string[];
  cues: string[];
  /** Ball flight per step, as an SVG path. */
  paths: string[];
  /** Where the player stands per step. */
  player: [number, number][];
};

export const demos: Record<Skill, Demo> = {
  Serving: {
    titles: ["Prepare", "Toss", "Contact", "Aim"],
    cues: [
      "Start close to the net with a relaxed shoulder.",
      "A small toss, just in front of your hitting shoulder.",
      "Firm palm. Brief contact. Send the ball over the net.",
      "Work through your targets; count accurate serves.",
    ],
    paths: [
      "M 88 167 L 88 167",
      "M 88 167 Q 94 110 100 92",
      "M 100 92 Q 260 25 394 205",
      "M 100 92 Q 285 25 410 205",
    ],
    player: [[75, 195], [75, 195], [75, 195], [75, 195]],
  },
  Setting: {
    titles: ["Get ready", "Extend", "Repeat", "Find a partner"],
    cues: [
      "Face the wall and place your hands above your forehead.",
      "Use your legs and arms to send the ball up to the wall.",
      "Keep the ball above your forehead on each return.",
      "Move under the ball and set toward your partner’s target.",
    ],
    paths: [
      "M 125 132 L 125 132",
      "M 125 132 Q 200 28 306 82",
      "M 306 82 Q 210 28 125 132",
      "M 125 132 Q 250 10 389 146",
    ],
    player: [[125, 195], [125, 195], [125, 195], [145, 195]],
  },
  Spiking: {
    titles: ["Left · right · left", "Plant", "Reach high", "Land & repeat"],
    cues: [
      "Right-handed approach: left, right, left. Mirror for left-handed hitters.",
      "Make the last two steps quicker and plant both feet.",
      "Jump from both feet; contact high and in front.",
      "Land on both feet and reset before the next repetition.",
    ],
    paths: [
      "M 320 53 L 320 53",
      "M 320 53 L 320 53",
      "M 320 53 Q 350 80 407 196",
      "M 407 196 L 407 196",
    ],
    player: [[114, 196], [207, 196], [290, 108], [305, 196]],
  },
  Blocking: {
    titles: [
      "Ready stance",
      "Read the attack",
      "Close the gap",
      "Block together",
    ],
    cues: [
      "Face the net, with hands ready and feet apart.",
      "Watch the setter, then identify the hitting lane.",
      "Move along the net to meet the attacker.",
      "Jump together, reach over, and land without touching the net.",
    ],
    paths: [
      "M 355 60 L 355 60",
      "M 355 60 Q 320 42 285 65",
      "M 285 65 L 285 65",
      "M 285 65 Q 266 110 348 102",
    ],
    player: [[125, 182], [125, 182], [258, 182], [258, 116]],
  },
};
const label = (x: number, y: number, text: string, attrs = {}) => s("text", { x, y, ...attrs }, text);
const marker = (x: number, y: number, text: string) =>
  label(x, y, text, { "text-anchor": "middle", class: "marker-text" });

/** The drawing for one step of a drill. Decorative when used as a card preview. */
export function drillDiagram(skill: Skill, step: number, preview = false): SVGSVGElement {
  const demo = demos[skill];
  const [x, y] = demo.player[step];
  const figure = { Serving: serving, Setting: setting, Spiking: spiking, Blocking: blocking }[skill];
  const { ball, letter, name, scenery } = figure(step);
  return s(
    "svg",
    {
      class: `drill-diagram ${preview ? "preview" : ""}`.trim(),
      viewBox: "0 0 480 260",
      role: preview ? null : "img",
      "aria-hidden": preview ? "true" : null,
      "aria-label": preview ? null : `${skill}: ${demo.titles[step]}. ${demo.cues[step]}`,
    },
    s("path", { d: "M 35 220 H 445", stroke: "#a3b593", "stroke-width": 2 }),
    ...scenery,
    s("path", {
      class: "demo-flight",
      d: demo.paths[step],
      fill: "none",
      stroke: "#8c9f65",
      "stroke-width": 2,
      "stroke-dasharray": "5 5",
    }),
    s(
      "g",
      { class: "demo-player", transform: `translate(${x} ${y})` },
      s("circle", { r: 21, fill: "#d8ed91", stroke: "#4a6844", "stroke-width": 2 }),
      s("text", { y: 5, "text-anchor": "middle", class: "marker-text" }, letter),
      skill === "Blocking" &&
        step === 3 &&
        s("path", {
          d: "M -10 -21 V -36 M 10 -21 V -36",
          stroke: "#4a6844",
          "stroke-width": 4,
          "stroke-linecap": "round",
        }),
      s("text", { y: 41, "text-anchor": "middle" }, name),
    ),
    s("circle", {
      class: "demo-ball",
      cx: ball[0],
      cy: ball[1],
      r: 8,
      fill: "#fff",
      stroke: "#647653",
      "stroke-width": 2,
    }),
  );
}

type Figure = { ball: [number, number]; letter: string; name: string; scenery: Child[] };

const net = (x: number) => [
  s("path", {
    d: `M ${x} 220 V 90 ${[95, 108, 121, 134, 147].map((y, i) => `M ${x - 2} ${y} H ${x + (i ? 13 : 17)}`).join(" ")}`,
    stroke: "#94a686",
    "stroke-width": 2,
  }),
  label(x + 17, 88, "NET"),
];
const target = (cx: number) =>
  s("ellipse", {
    cx,
    cy: 217,
    rx: 28,
    ry: 7,
    fill: "#dce9a6",
    stroke: "#8d9e50",
    "stroke-dasharray": "3 3",
  });

function serving(): Figure {
  return { ball: [88, 167], letter: "S", name: "SERVER", scenery: [...net(250), target(402)] };
}

function setting(step: number): Figure {
  const partner = [
    target(390),
    s("circle", { cx: 395, cy: 195, r: 20, fill: "#c2dbfa" }),
    marker(395, 200, "P"),
    label(395, 244, "PARTNER", { "text-anchor": "middle" }),
  ];
  const wall = [
    s("path", { d: "M 320 35 V 220", stroke: "#74886a", "stroke-width": 6 }),
    label(333, 52, "WALL"),
    target(390),
  ];
  return { ball: [125, 132], letter: "S", name: "SETTER", scenery: step === 3 ? partner : wall };
}

function spiking(): Figure {
  const steps = [
    ["L", 105],
    ["R", 165],
    ["L", 207],
  ] as const;
  return {
    ball: [320, 53],
    letter: "H",
    name: "HITTER",
    scenery: [
      ...net(345),
      s("path", {
        d: "M 85 207 L 145 207 L 190 207 L 217 207",
        stroke: "#81966a",
        "stroke-width": 2,
        "stroke-dasharray": "4 5",
      }),
      ...steps.map(([foot, x]) =>
        s(
          "g",
          {},
          s("rect", { x: x - 9, y: 229, width: 19, height: 10, rx: 5, fill: "#77995a" }),
          label(x, 254, foot, { "text-anchor": "middle" }),
        ),
      ),
    ],
  };
}

function blocking(step: number): Figure {
  const partnerY = step === 3 ? 116 : 182;
  return {
    ball: [355, 60],
    letter: "B",
    name: "BLOCKER",
    scenery: [
      s("path", { d: "M 50 140 H 431 M 50 155 H 431", stroke: "#98ac88", "stroke-width": 2 }),
      ...Array.from({ length: 19 }, (_, i) =>
        s("path", { d: `M ${55 + i * 20} 140 V 155`, stroke: "#98ac88" }),
      ),
      label(395, 130, "NET"),
      s("circle", { cx: 287, cy: 68, r: 18, fill: "#e1bfa2" }),
      marker(287, 73, "A"),
      label(360, 47, "ATTACKER"),
      s(
        "g",
        { class: "demo-partner" },
        s("circle", { cx: 300, cy: partnerY, r: 20, fill: "#c2dbfa" }),
        marker(300, partnerY + 5, "B"),
      ),
    ],
  };
}
