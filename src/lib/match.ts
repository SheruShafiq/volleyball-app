export type MatchRules = {
  pointsToWin: number;
  decidingPoints: number;
  setsToWin: number;
  winBy: number;
  pointCap: number | null;
};
// Preserve the workspace's existing 21-point house rule for older saved matches.
export const defaultRules: MatchRules = {
  pointsToWin: 21,
  decidingPoints: 15,
  setsToWin: 3,
  winBy: 2,
  pointCap: null,
};
export function validateRules(rules: MatchRules): string | null {
  if (
    ![rules.pointsToWin, rules.decidingPoints].every(
      (n) => Number.isInteger(n) && n >= 1 && n <= 99,
    )
  )
    return "Point targets must be whole numbers from 1 to 99.";
  if (
    !Number.isInteger(rules.setsToWin) ||
    rules.setsToWin < 1 ||
    rules.setsToWin > 5
  )
    return "Choose 1 to 5 sets to win.";
  if (!Number.isInteger(rules.winBy) || rules.winBy < 1 || rules.winBy > 5)
    return "Winning margin must be between 1 and 5.";
  if (
    rules.pointCap !== null &&
    (!Number.isInteger(rules.pointCap) ||
      rules.pointCap <
        Math.max(
          rules.pointsToWin,
          rules.setsToWin > 1 ? rules.decidingPoints : 1,
        ) ||
      rules.pointCap > 199)
  )
    return "The cap must be at least every active set target, and at most 199.";
  return null;
}
export type Match = {
  points: [number, number];
  sets: [number, number];
  history: [number, number][];
  winner: number | null;
  rules?: MatchRules;
};
export const freshMatch = (rules: MatchRules = defaultRules): Match => {
  const error = validateRules(rules);
  if (error) throw new Error(error);
  return {
    points: [0, 0],
    sets: [0, 0],
    history: [],
    winner: null,
    rules: { ...rules },
  };
};
export function targetFor(match: Match): number {
  const rules = match.rules ?? defaultRules;
  return rules.setsToWin > 1 &&
    match.sets[0] === rules.setsToWin - 1 &&
    match.sets[1] === rules.setsToWin - 1
    ? rules.decidingPoints
    : rules.pointsToWin;
}
export function rulesSummary(rules: MatchRules): string {
  return `${rules.setsToWin === 1 ? "One set" : `First to ${rules.setsToWin} sets`} · to ${rules.pointsToWin}${rules.setsToWin > 1 ? `, decider to ${rules.decidingPoints}` : ""} · win by ${rules.winBy}${rules.pointCap !== null ? ` · cap at ${rules.pointCap}` : " · no cap"}`;
}
export function awardPoint(match: Match, team: 0 | 1): Match {
  if (match.winner !== null) return match;
  const rules = match.rules ?? defaultRules;
  const points: [number, number] = [...match.points];
  points[team]++;
  const leads = points[team] > points[1 - team];
  const winsByMargin =
    points[team] >= targetFor(match) &&
    points[team] - points[1 - team] >= rules.winBy;
  const winsAtCap =
    rules.pointCap !== null && points[team] >= rules.pointCap && leads;
  if (winsByMargin || winsAtCap) {
    const sets: [number, number] = [...match.sets];
    sets[team]++;
    return {
      points: [0, 0],
      sets,
      history: [...match.history, points],
      winner: sets[team] >= rules.setsToWin ? team : null,
      rules: { ...rules },
    };
  }
  return { ...match, points, rules: { ...rules } };
}
