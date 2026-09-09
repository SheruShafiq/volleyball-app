export type Match = {
  points: [number, number];
  sets: [number, number];
  history: [number, number][];
  winner: number | null;
};
export const freshMatch = (): Match => ({
  points: [0, 0],
  sets: [0, 0],
  history: [],
  winner: null,
});
export function awardPoint(match: Match, team: 0 | 1): Match {
  if (match.winner !== null) return match;
  const points: [number, number] = [...match.points];
  points[team]++;
  const target = match.sets[0] + match.sets[1] === 4 ? 15 : 25;
  if (points[team] >= target && points[team] - points[1 - team] >= 2) {
    const sets: [number, number] = [...match.sets];
    sets[team]++;
    return {
      points: [0, 0],
      sets,
      history: [...match.history, points],
      winner: sets[team] === 3 ? team : null,
    };
  }
  return { ...match, points };
}
