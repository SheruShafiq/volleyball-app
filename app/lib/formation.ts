// Serve-receive teaching data for the 5–1 and 4–2 systems.
//
// Court coordinates: x runs left (-4.5) to right (+4.5) as your team faces the
// net; z runs from the net (0) to your baseline (9). The attack line is z = 3.

export type SystemId = "5-1" | "4-2";
export type RoleKind = "setter" | "outside" | "middle" | "opposite";
export type RoleId =
  | "S"
  | "S1"
  | "S2"
  | "OH1"
  | "OH2"
  | "MB1"
  | "MB2"
  | "OPP";

export type RoleDefinition = {
  id: RoleId;
  kind: RoleKind;
  name: string;
  short: string;
  startZone: number;
  color: string;
  description: string;
};

export type ReceivePhase = 0 | 1 | 2 | 3;
export type CourtPoint = { x: number; z: number };

export type ReceiveLesson = {
  title: string;
  why: string;
  constraint: string;
  attack: string;
};

export const colors = {
  setter: "#e6f69b",
  restingSetter: "#f0f5cf",
  outside: "#c2dbfa",
  middle: "#e0cdf3",
  opposite: "#f3c8a5",
  libero: "#f3f5ed",
} as const;

export const settingTarget: CourtPoint = { x: 2, z: 1.05 };

export const zones: Record<number, { x: number; z: number; name: string }> = {
  1: { x: 3, z: 7, name: "Right back" },
  2: { x: 3, z: 2, name: "Right front" },
  3: { x: 0, z: 2, name: "Middle front" },
  4: { x: -3, z: 2, name: "Left front" },
  5: { x: -3, z: 7, name: "Left back" },
  6: { x: 0, z: 7, name: "Middle back" },
};

export function zoneFor(startZone: number, rotation: number) {
  return ((((startZone - 1 - rotation) % 6) + 6) % 6) + 1;
}
const wrap = (rotation: number) => ((rotation % 6) + 6) % 6;

/* ------------------------------------------------------------------ 5–1 -- */

export const roles: readonly RoleDefinition[] = [
  {
    id: "S",
    kind: "setter",
    name: "Setter",
    short: "Setter",
    startZone: 1,
    color: colors.setter,
    description: "Runs the offense in all six rotations.",
  },
  {
    id: "OH1",
    kind: "outside",
    name: "Outside hitter 1",
    short: "Outside 1",
    startZone: 2,
    color: colors.outside,
    description: "An outside attacker and serve receiver.",
  },
  {
    id: "MB2",
    kind: "middle",
    name: "Middle blocker 2",
    short: "Middle 2",
    startZone: 3,
    color: colors.middle,
    description: "Closes the block and attacks quick sets.",
  },
  {
    id: "OPP",
    kind: "opposite",
    name: "Opposite",
    short: "Opposite",
    startZone: 4,
    color: colors.opposite,
    description: "Rotates opposite the setter and attacks from the right.",
  },
  {
    id: "OH2",
    kind: "outside",
    name: "Outside hitter 2",
    short: "Outside 2",
    startZone: 5,
    color: colors.outside,
    description: "Rotates opposite the other outside hitter.",
  },
  {
    id: "MB1",
    kind: "middle",
    name: "Middle blocker 1",
    short: "Middle 1",
    startZone: 6,
    color: colors.middle,
    description: "Rotates opposite the other middle blocker.",
  },
];

// A three-passer 5–1 teaching variant. These are receive locations, NOT fixed
// rotation zones. The libero takes the back-row middle's slot in every receive.
const receiveLayouts51: Partial<Record<RoleId, [number, number]>>[] = [
  { S: [3.55, 7.65], OH1: [2.65, 5.45], MB2: [0, 1.1], OPP: [-3.4, 1.15], OH2: [-2.7, 6.3], MB1: [0, 6.75] },
  { S: [1.5, 2.2], OH1: [2.8, 6.1], MB2: [3.5, 1], OPP: [0.2, 0.95], OH2: [-2.75, 5.5], MB1: [-0.2, 6.6] },
  { S: [-2.3, 2.1], OH1: [0, 6.75], MB2: [2.8, 6.15], OPP: [3.5, 1], OH2: [-2.7, 5.5], MB1: [-3.85, 0.85] },
  { S: [-3.8, 1.1], OH1: [-2.8, 6.15], MB2: [0, 6.75], OPP: [3.7, 7.7], OH2: [2.8, 5.45], MB1: [1.1, 1] },
  { S: [1.3, 1], OH1: [-2.8, 5.45], MB2: [-0.2, 6.6], OPP: [1.35, 7.8], OH2: [2.8, 6.1], MB1: [3.5, 1] },
  { S: [1.8, 1], OH1: [-2.65, 5.45], MB2: [-3.8, 1], OPP: [-3.7, 7.75], OH2: [0, 6.65], MB1: [2.8, 6.15] },
];

export const receiveLessons: readonly ReceiveLesson[] = [
  {
    title: "Make room for the setter.",
    why: "Outside 1 drops back to pass on the right. The setter starts behind them, then runs forward as soon as the serve is hit.",
    constraint: "Before contact: S stays behind OH1 and to the right of L.",
    attack:
      "For this first-ball pattern, Outside 1 attacks on the right and the opposite attacks on the left. They do not cross while receiving.",
  },
  {
    title: "Tuck the setter behind the front row.",
    why: "The setter starts close to the net, behind the opposite. Both outsides and the libero spread out to receive.",
    constraint: "Before contact: S stays behind OPP, between L and OH1.",
    attack:
      "Outside 2 opens to the left pin. The middle and opposite move to the middle and right attacking lanes.",
  },
  {
    title: "Release the setter from the left.",
    why: "The front middle stays close to the left sideline. The setter starts just behind them; Outside 2 drops back to help pass.",
    constraint:
      "Before contact: S stays behind the front middle and left of OH1. OH2 stays in front of OH1.",
    attack:
      "After the serve, the setter crosses toward the right-front target. Outside 2 prepares to attack on the left.",
  },
  {
    title: "Hide the opposite; free the setter.",
    why: "The setter starts at left front. Outside 2 drops back on the right, with the back-row opposite tucked behind them.",
    constraint:
      "Before contact: S stays left of the middle. OPP stays behind OH2 and right of L.",
    attack:
      "The setter travels across the front. Outside 2 moves to the left attacking lane; the back-row opposite stays behind the attack line.",
  },
  {
    title: "Let the passers cover the width.",
    why: "Outside 1 drops back on the left. The opposite stays behind the passers while the setter waits near the target.",
    constraint:
      "Before contact: L stays behind OH1. OPP stays between L and OH2, behind S.",
    attack:
      "The setter has little distance to travel. Outside 1 opens to the left and the front middle prepares a quick attack.",
  },
  {
    title: "Keep the setter ready on the right.",
    why: "Outside 1 drops back to pass on the left. The opposite tucks behind them, leaving the outsides and libero to receive.",
    constraint:
      "Before contact: OPP stays behind the front middle and left of OH2. OH2 stays behind OH1.",
    attack:
      "The setter is already close to the setting target. Outside 1 releases to attack on the left after the pass.",
  },
];

/* ------------------------------------------------------------------ 4–2 -- */

// Two setters opposite each other. S1 starts at left front, so S1 sets in
// rotations 1–3 and S2 sets in rotations 4–6. Service order from zone 1:
// S2 → OH2 → MB2 → S1 → OH1 → MB1.
export const roles42: readonly RoleDefinition[] = [
  {
    id: "S2",
    kind: "setter",
    name: "Setter 2",
    short: "Setter 2",
    startZone: 1,
    color: colors.setter,
    description:
      "Sets when in the front row (rotations 4–6); passes and defends in the back row.",
  },
  {
    id: "OH2",
    kind: "outside",
    name: "Outside hitter 2",
    short: "Outside 2",
    startZone: 2,
    color: colors.outside,
    description: "Attacks from the left when in front; passes when in back.",
  },
  {
    id: "MB2",
    kind: "middle",
    name: "Middle blocker 2",
    short: "Middle 2",
    startZone: 3,
    color: colors.middle,
    description: "Blocks and attacks the middle; the libero replaces them in back.",
  },
  {
    id: "S1",
    kind: "setter",
    name: "Setter 1",
    short: "Setter 1",
    startZone: 4,
    color: colors.setter,
    description:
      "Sets when in the front row (rotations 1–3); passes and defends in the back row.",
  },
  {
    id: "OH1",
    kind: "outside",
    name: "Outside hitter 1",
    short: "Outside 1",
    startZone: 5,
    color: colors.outside,
    description: "Attacks from the left when in front; passes when in back.",
  },
  {
    id: "MB1",
    kind: "middle",
    name: "Middle blocker 1",
    short: "Middle 1",
    startZone: 6,
    color: colors.middle,
    description: "Blocks and attacks the middle; the libero replaces them in back.",
  },
];

// Rotations 4–6 are rotations 1–3 with every "1" and "2" swapped.
const swap42: Record<string, RoleId> = {
  S1: "S2", S2: "S1", OH1: "OH2", OH2: "OH1", MB1: "MB2", MB2: "MB1",
};
const baseLayouts42: Partial<Record<RoleId, [number, number]>>[] = [
  // R1: S1 (Z4) slides along the net; OH2 (Z2) waits off the net to swing left.
  { S1: [-1.4, 1.05], MB2: [0.4, 1.55], OH2: [2.6, 2.8], OH1: [-2.8, 6], MB1: [0, 6.6], S2: [2.8, 6] },
  // R2: S1 (Z3) is one step from the target.
  { OH1: [-3.2, 2.3], S1: [1.2, 1.05], MB2: [3, 1.3], MB1: [-2.8, 6.1], S2: [0, 6.6], OH2: [2.8, 6.1] },
  // R3: S1 (Z2) already stands on the target.
  { MB1: [-2.4, 1.15], OH1: [-1.2, 2.4], S1: [2, 1.05], S2: [-2.8, 6.1], OH2: [0, 6.6], MB2: [2.8, 6.1] },
];
const receiveLayouts42 = [0, 1, 2, 3, 4, 5].map((r) => {
  const base = baseLayouts42[r % 3];
  if (r < 3) return base;
  return Object.fromEntries(
    Object.entries(base).map(([id, point]) => [swap42[id], point]),
  ) as Partial<Record<RoleId, [number, number]>>;
});

function lessons42(): ReceiveLesson[] {
  const make = (a: "1" | "2"): ReceiveLesson[] => {
    const b = a === "1" ? "2" : "1";
    return [
      {
        title: `S${a} slides along the net.`,
        why: `S${a} is the front-row setter, so S${a} sets this rally. S${b} is in the back row and passes like everyone else back there.`,
        constraint: `Before contact: S${a} stays left of MB${b} and in front of OH${a}. S${b} stays right of the libero.`,
        attack: `S${a} runs along the net to the target. OH${b} swings from the right to the left pin; MB${b} attacks the middle.`,
      },
      {
        title: `S${a} is one step from the target.`,
        why: `The setter starts in the middle of the front row, right at the net. The whole back row — including S${b} — spreads out to pass.`,
        constraint: `Before contact: S${a} stays between OH${a} and MB${b}, and in front of S${b}.`,
        attack: `S${a} steps right to set. OH${a} opens to the left pin and MB${b} comes inside for a quick attack.`,
      },
      {
        title: `S${a} is already where the set happens.`,
        why: `S${a} starts at right front, on the target. No running: the easiest rotation to set from.`,
        constraint: `Before contact: S${a} stays right of OH${a} and in front of the libero (who replaces MB${b}).`,
        attack: `OH${a} opens to the left pin behind MB${a}, who slides to the middle.`,
      },
    ];
  };
  return [...make("1"), ...make("2")];
}
export const receiveLessons42: readonly ReceiveLesson[] = lessons42();

/* --------------------------------------------------------------- shared -- */

export type SystemSpec = {
  id: SystemId;
  label: string;
  tagline: string;
  roles: readonly RoleDefinition[];
  layouts: Partial<Record<RoleId, [number, number]>>[];
  lessons: readonly ReceiveLesson[];
};

export const systems: Record<SystemId, SystemSpec> = {
  "5-1": {
    id: "5-1",
    label: "5–1",
    tagline: "One setter runs the offense in every rotation.",
    roles,
    layouts: receiveLayouts51,
    lessons: receiveLessons,
  },
  "4-2": {
    id: "4-2",
    label: "4–2",
    tagline: "Two setters. Whoever is in the front row sets.",
    roles: roles42,
    layouts: receiveLayouts42,
    lessons: receiveLessons42,
  },
};

export function formationFor(rotation: number, system: SystemId = "5-1") {
  return systems[system].roles.map((role) => {
    const zone = zoneFor(role.startZone, rotation);
    return { ...role, zone, frontRow: zone >= 2 && zone <= 4, ...zones[zone], name: role.name };
  });
}

export type CourtPlayer = ReturnType<typeof formationFor>[number] & {
  libero: boolean;
  passer: boolean;
  activeSetter: boolean;
  restingSetter: boolean;
  label: string;
};

export function receiveFor(rotation: number, system: SystemId = "5-1"): CourtPlayer[] {
  const index = wrap(rotation);
  const layout = systems[system].layouts[index];
  return formationFor(index, system).map((role) => {
    const libero = role.kind === "middle" && !role.frontRow;
    const isSetter = role.kind === "setter";
    const activeSetter = isSetter && (system === "5-1" || role.frontRow);
    const restingSetter = isSetter && !activeSetter;
    const [x, z] = layout[role.id]!;
    return {
      ...role,
      x,
      z,
      libero,
      // 5–1: both outsides and the libero pass. 4–2: the whole back row passes.
      passer: system === "5-1" ? libero || role.kind === "outside" : !role.frontRow,
      activeSetter,
      restingSetter,
      label: libero ? "L" : role.id,
      name: libero ? "Libero" : role.name,
      short: libero ? "Libero" : role.short,
      color: libero ? colors.libero : restingSetter ? colors.restingSetter : role.color,
    };
  });
}

export const lessonsFor = (system: SystemId = "5-1") => systems[system].lessons;

export function activeSetterFor(rotation: number, system: SystemId = "5-1") {
  return receiveFor(rotation, system).find((p) => p.activeSetter)!;
}

/** The player who takes the example serve. */
export function examplePasserFor(rotation: number, system: SystemId = "5-1") {
  const players = receiveFor(rotation, system);
  return system === "5-1"
    ? players.find((p) => p.libero)!
    : players.find((p) => p.zone === 6)!;
}

/** The front-row outside who receives the example set. */
export function exampleHitterFor(rotation: number, system: SystemId = "5-1") {
  return receiveFor(rotation, system).find(
    (p) => p.frontRow && p.kind === "outside",
  )!;
}

export function attackPosition(
  rotation: number,
  id: RoleId,
  system: SystemId = "5-1",
): CourtPoint {
  const p = receiveFor(rotation, system).find((p) => p.id === id)!;
  if (p.activeSetter) return { ...settingTarget };
  if (system === "4-2") {
    // Back row settles into base defence in zone order (5 · 6 · 1): no crossing.
    if (!p.frontRow)
      return { 5: { x: -2.6, z: 6.4 }, 6: { x: 0, z: 6.9 }, 1: { x: 2.6, z: 6.4 } }[
        p.zone as 5 | 6 | 1
      ];
    if (p.kind === "middle") return { x: 0, z: 1.95 };
    return { x: -3.5, z: 2.7 };
  }
  if (p.libero) return { x: -1.7, z: 6.8 };
  if (!p.frontRow) return { x: id === "OPP" ? 3.3 : 0.5, z: 6.4 };
  if (p.kind === "middle") return { x: 0, z: 1.95 };
  if (wrap(rotation) === 0) return { x: id === "OPP" ? -3.5 : 3.5, z: 2.7 };
  return { x: id === "OPP" ? 3.5 : -3.5, z: 2.7 };
}

export function phasePosition(
  rotation: number,
  id: RoleId,
  phase: ReceivePhase,
  system: SystemId = "5-1",
): CourtPoint {
  const p = receiveFor(rotation, system).find((p) => p.id === id)!;
  if (phase >= 2 || (phase === 1 && p.activeSetter))
    return attackPosition(rotation, id, system);
  return { x: p.x, z: p.z };
}

/** Control point for the active setter's curved route to the target, or null if they are already there. */
export function setterRouteControl(
  rotation: number,
  system: SystemId = "5-1",
): CourtPoint | null {
  const s = activeSetterFor(rotation, system);
  if (Math.hypot(s.x - settingTarget.x, s.z - settingTarget.z) < 0.3) return null;
  if (system === "5-1" && wrap(rotation) === 0) return { x: 4, z: Math.max(1.3, s.z * 0.5) };
  if (s.z < 1.6) return { x: (s.x + settingTarget.x) / 2, z: 0.2 };
  return { x: settingTarget.x, z: Math.max(1.3, s.z * 0.5) };
}

export type OverlapRule = {
  neighbor: CourtPlayer;
  relation: "left of" | "right of" | "in front of" | "behind";
  satisfied: boolean;
};

const rowOrder = [
  [4, 3, 2],
  [5, 6, 1],
];
const partner: Record<number, number> = { 4: 5, 5: 4, 3: 6, 6: 3, 2: 1, 1: 2 };

/** Who this player must stay left/right of and in front of/behind at serve contact. */
export function overlapRulesFor(
  rotation: number,
  id: RoleId,
  system: SystemId = "5-1",
): OverlapRule[] {
  const players = receiveFor(rotation, system);
  const me = players.find((p) => p.id === id)!;
  const at = (zone: number) => players.find((p) => p.zone === zone)!;
  const rules: OverlapRule[] = [];
  const row = rowOrder.find((r) => r.includes(me.zone))!;
  const i = row.indexOf(me.zone);
  if (i > 0) {
    const n = at(row[i - 1]);
    rules.push({ neighbor: n, relation: "right of", satisfied: me.x > n.x });
  }
  if (i < 2) {
    const n = at(row[i + 1]);
    rules.push({ neighbor: n, relation: "left of", satisfied: me.x < n.x });
  }
  const n = at(partner[me.zone]);
  rules.push(
    me.frontRow
      ? { neighbor: n, relation: "in front of", satisfied: me.z < n.z }
      : { neighbor: n, relation: "behind", satisfied: me.z > n.z },
  );
  return rules;
}
