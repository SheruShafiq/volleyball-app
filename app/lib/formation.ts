export const roles = [
  {
    id: "S",
    name: "Setter",
    startZone: 1,
    color: "#e6f69b",
    description: "Runs the offense in all six rotations.",
  },
  {
    id: "OH1",
    name: "Outside hitter 1",
    startZone: 2,
    color: "#c2dbfa",
    description: "An outside attacker and serve receiver.",
  },
  {
    id: "MB2",
    name: "Middle blocker 2",
    startZone: 3,
    color: "#e0cdf3",
    description: "Closes the block and attacks quick sets.",
  },
  {
    id: "OPP",
    name: "Opposite",
    startZone: 4,
    color: "#f3c8a5",
    description: "Rotates opposite the setter and attacks from the right.",
  },
  {
    id: "OH2",
    name: "Outside hitter 2",
    startZone: 5,
    color: "#c2dbfa",
    description: "Rotates opposite the other outside hitter.",
  },
  {
    id: "MB1",
    name: "Middle blocker 1",
    startZone: 6,
    color: "#e0cdf3",
    description: "Rotates opposite the other middle blocker.",
  },
] as const;
export type RoleId = (typeof roles)[number]["id"];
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
export function formationFor(rotation: number) {
  return roles.map((role) => {
    const zone = zoneFor(role.startZone, rotation);
    return {
      ...role,
      zone,
      frontRow: zone >= 2 && zone <= 4,
      ...zones[zone],
      name: role.name,
    };
  });
}

export type ReceivePhase = 0 | 1 | 2 | 3;
export type CourtPoint = { x: number; z: number };
export const settingTarget: CourtPoint = { x: 2, z: 1.05 };
// A three-passer 5–1 teaching variant. x increases left-to-right; z increases
// away from the net. These are receive locations, NOT fixed rotation zones.
// The libero takes the back-row middle's rotational slot in every receive.
const receiveLayouts: Record<RoleId, [number, number]>[] = [
  {
    S: [3.55, 7.65],
    OH1: [2.65, 5.45],
    MB2: [0, 1.1],
    OPP: [-3.4, 1.15],
    OH2: [-2.7, 6.3],
    MB1: [0, 6.75],
  },
  {
    S: [1.5, 2.2],
    OH1: [2.8, 6.1],
    MB2: [3.5, 1],
    OPP: [0.2, 0.95],
    OH2: [-2.75, 5.5],
    MB1: [-0.2, 6.6],
  },
  {
    S: [-2.3, 2.1],
    OH1: [0, 6.75],
    MB2: [2.8, 6.15],
    OPP: [3.5, 1],
    OH2: [-2.7, 5.5],
    MB1: [-3.85, 0.85],
  },
  {
    S: [-3.8, 1.1],
    OH1: [-2.8, 6.15],
    MB2: [0, 6.75],
    OPP: [3.7, 7.7],
    OH2: [2.8, 5.45],
    MB1: [1.1, 1],
  },
  {
    S: [1.3, 1],
    OH1: [-2.8, 5.45],
    MB2: [-0.2, 6.6],
    OPP: [1.35, 7.8],
    OH2: [2.8, 6.1],
    MB1: [3.5, 1],
  },
  {
    S: [1.8, 1],
    OH1: [-2.65, 5.45],
    MB2: [-3.8, 1],
    OPP: [-3.7, 7.75],
    OH2: [0, 6.65],
    MB1: [2.8, 6.15],
  },
];
export const receiveLessons = [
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
export function receiveFor(rotation: number) {
  const index = ((rotation % 6) + 6) % 6;
  return formationFor(index).map((role) => {
    const libero = role.id.startsWith("MB") && !role.frontRow;
    const [x, z] = receiveLayouts[index][role.id];
    return {
      ...role,
      x,
      z,
      libero,
      passer: libero || role.id.startsWith("OH"),
      label: libero ? "L" : role.id,
      name: libero ? "Libero" : role.name,
      color: libero ? "#f3f5ed" : role.color,
    };
  });
}
export function attackPosition(rotation: number, id: RoleId): CourtPoint {
  const players = receiveFor(rotation);
  const p = players.find((p) => p.id === id)!;
  if (id === "S") return { ...settingTarget };
  if (p.libero) return { x: -1.7, z: 6.8 };
  if (!p.frontRow) return { x: id === "OPP" ? 3.3 : 0.5, z: 6.4 };
  if (id.startsWith("MB")) return { x: 0, z: 1.95 };
  if (((rotation % 6) + 6) % 6 === 0)
    return { x: id === "OPP" ? -3.5 : 3.5, z: 2.7 };
  return { x: id === "OPP" ? 3.5 : -3.5, z: 2.7 };
}
export function phasePosition(
  rotation: number,
  id: RoleId,
  phase: ReceivePhase,
): CourtPoint {
  if (phase >= 2 || (phase === 1 && id === "S"))
    return attackPosition(rotation, id);
  const p = receiveFor(rotation).find((p) => p.id === id)!;
  return { x: p.x, z: p.z };
}
