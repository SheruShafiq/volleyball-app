// The words of the serve-receive classroom.
import {
  activeSetterFor,
  examplePasserFor,
  exampleHitterFor,
  overlapRulesFor,
  receiveFor,
  setterRouteControl,
  type CourtPlayer,
  type RoleId,
  type SystemId,
} from "../lib/formation.ts";

export function stepCopy(system: SystemId, rotation: number) {
  const setter = activeSetterFor(rotation, system);
  const passer = examplePasserFor(rotation, system);
  const hitter = exampleHitterFor(rotation, system);
  const resting = receiveFor(rotation, system).find((p) => p.restingSetter);
  const who = (p: CourtPlayer) => (p.libero ? "the libero" : p.label);
  return system === "4-2"
    ? [
        {
          cue: "Blue pools: the back row passes.",
          title: "Back row passes. Front row attacks.",
          text: `${setter.label} is in the front row, so ${setter.label} sets. ${resting?.label} is in the back row this time and passes with the others.`,
        },
        {
          cue: `Serve hit: ${setter.label} goes to SET HERE.`,
          title: `The serve frees ${setter.label}.`,
          text: `Nobody may move before the serve is hit. Once it is, ${setter.label} heads for the target at the net while the passers read the ball.`,
        },
        {
          cue: `${who(passer)} passes high to the target.`,
          title: "First touch: pass high to the target.",
          text: `In this example ${who(passer)} passes. The front-row hitters back off the net to get ready to attack.`,
        },
        {
          cue: `${setter.label} sets ${hitter.label} on the left.`,
          title: `Second touch: ${setter.label} sets.`,
          text: `A 4–2 has two front-row attackers: the outside on the left and the middle. ${hitter.label} gets this set.`,
        },
      ]
    : [
        {
          cue: "Blue pools: the three passers.",
          title: "Three passers. One shared job.",
          text: "The two outsides and the libero cover the serve. The setter hides behind them and never passes.",
        },
        {
          cue: "Serve hit: the setter runs to the target.",
          title: "The serve releases the setter.",
          text: "Once the opponent hits the serve, the setter leaves their starting spot and runs to the target.",
        },
        {
          cue: "The libero passes high to the target.",
          title: "First touch: give the setter time.",
          text: "A high pass to the target gives the setter time. The hitters move into their attacking lanes.",
        },
        {
          cue: `The setter finds ${hitter.label}.`,
          title: "Second touch: find an attacker.",
          text: "The setter sends the ball to a front-row attacker. The next touch is the attack.",
        },
      ];
}

export function jobFor(p: CourtPlayer, system: SystemId, rotation: number) {
  if (p.activeSetter && system === "4-2" && !setterRouteControl(rotation, system))
    return "Front-row setter: sets this rally, and already stands on the target.";
  if (p.activeSetter)
    return system === "4-2"
      ? "Front-row setter: sets this rally. Stays put until the serve is hit, then goes to the target."
      : "Sets every rally. Hidden from the serve, then runs to the target.";
  if (p.restingSetter)
    return "Back-row setter: passes and defends now. Sets again once rotated to the front row.";
  if (p.libero) return `Replaces the back-row middle (${p.id}). Passes the serve.`;
  if (p.passer) return "Passes the serve, then covers the back court.";
  if (!p.frontRow) return "Back row, hidden from the serve. Covers the hitter.";
  if (p.kind === "middle") return "Front-row middle: quick attack and block.";
  if (p.kind === "opposite") return "Front-row opposite: attacks from the right.";
  return "Front-row outside: attacks from the left pin.";
}

export function overlapSentence(rotation: number, id: RoleId, system: SystemId) {
  const rules = overlapRulesFor(rotation, id, system);
  const name = (p: CourtPlayer) => (p.libero ? "L" : p.label);
  const parts = rules.map((r) => `${r.relation} ${name(r.neighbor)}`);
  const me = receiveFor(rotation, system).find((p) => p.id === id)!;
  return `Before the serve, ${me.label} must stay ${parts.slice(0, -1).join(", ")}${parts.length > 1 ? " and " : ""}${parts.at(-1)}.`;
}
