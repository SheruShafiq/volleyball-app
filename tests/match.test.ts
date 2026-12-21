import assert from "node:assert/strict";
import { test } from "node:test";
import {
  awardPoint,
  freshMatch,
  defaultRules,
  targetFor,
  validateRules,
} from "../src/lib/match.ts";
test("ordinary point increments only scoring team", () => {
  assert.deepEqual(awardPoint(freshMatch(), 0).points, [1, 0]);
});
test("set requires two point margin", () => {
  let m = { ...freshMatch(), points: [24, 24] as [number, number] };
  m = awardPoint(m, 0);
  assert.deepEqual(m.points, [25, 24]);
  m = awardPoint(m, 0);
  assert.deepEqual(m.sets, [1, 0]);
  assert.deepEqual(m.history, [[26, 24]]);
  assert.deepEqual(m.points, [0, 0]);
});
test("fifth set is played to fifteen and completes match", () => {
  const m = awardPoint({ ...freshMatch(), sets: [2, 2], points: [14, 12] }, 1);
  assert.equal(m.winner, null);
  const won = awardPoint(m, 0);
  assert.equal(won.winner, 0);
  assert.deepEqual(won.sets, [3, 2]);
  assert.equal(awardPoint(won, 1), won);
});
test("deciding set continues through deuce", () => {
  const m = awardPoint({ ...freshMatch(), sets: [2, 2], points: [14, 14] }, 1);
  assert.equal(m.winner, null);
  assert.equal(awardPoint(m, 1).winner, 1);
});
test("third set win ends match and preserves final score", () => {
  const m = awardPoint({ ...freshMatch(), sets: [2, 0], points: [24, 18] }, 0);
  assert.equal(m.winner, 0);
  assert.deepEqual(m.history, [[25, 18]]);
});

test("preserves the existing 21-point default", () => {
  const m = awardPoint({ ...freshMatch(), points: [20, 18] }, 0);
  assert.deepEqual(m.history, [[21, 18]]);
});
test("custom target, winning margin and match length are honored", () => {
  let m = freshMatch({
    ...defaultRules,
    pointsToWin: 11,
    setsToWin: 1,
    winBy: 1,
  });
  m = { ...m, points: [10, 10] };
  const won = awardPoint(m, 1);
  assert.equal(won.winner, 1);
  assert.deepEqual(won.history, [[10, 11]]);
});
test("indoor preset does not end a set at 21", () => {
  let m = freshMatch({ ...defaultRules, pointsToWin: 25 });
  m = { ...m, points: [20, 10] };
  assert.deepEqual(awardPoint(m, 0).sets, [0, 0]);
});
test("custom decider only applies when both teams are one set from winning", () => {
  const rules = {
    ...defaultRules,
    setsToWin: 2,
    pointsToWin: 21,
    decidingPoints: 11,
  };
  assert.equal(targetFor({ ...freshMatch(rules), sets: [1, 0] }), 21);
  assert.equal(targetFor({ ...freshMatch(rules), sets: [1, 1] }), 11);
  const won = awardPoint(
    { ...freshMatch(rules), sets: [1, 1], points: [10, 8] },
    0,
  );
  assert.equal(won.winner, 0);
});
test("single-set match uses normal point target", () => {
  assert.equal(
    targetFor(
      freshMatch({
        ...defaultRules,
        pointsToWin: 21,
        decidingPoints: 7,
        setsToWin: 1,
      }),
    ),
    21,
  );
});
test("cap overrides a two-point margin but never awards a tie", () => {
  const rules = { ...defaultRules, pointCap: 23 };
  let m = { ...freshMatch(rules), points: [22, 21] as [number, number] };
  m = awardPoint(m, 1);
  assert.deepEqual(m.sets, [0, 0]);
  m = awardPoint(m, 0);
  assert.deepEqual(m.history, [[23, 22]]);
});
test("uncapped sets continue until the configured margin", () => {
  const m = awardPoint(
    { ...freshMatch({ ...defaultRules, winBy: 3 }), points: [31, 30] },
    0,
  );
  assert.deepEqual(m.sets, [0, 0]);
  assert.deepEqual(awardPoint(m, 0).history, [[33, 30]]);
});
test("rule snapshots survive a point, set, JSON round trip and undo", () => {
  const r = { ...defaultRules, pointsToWin: 7, decidingPoints: 5 };
  const before = { ...freshMatch(r), points: [6, 0] as [number, number] };
  r.pointsToWin = 15;
  const after = awardPoint(before, 0);
  assert.equal(after.rules!.pointsToWin, 7);
  assert.equal(JSON.parse(JSON.stringify(after)).rules.pointsToWin, 7);
  assert.equal(before.rules!.pointsToWin, 7);
  assert.deepEqual(before.points, [6, 0]);
});
test("legacy stored matches without rules keep 21-point behavior", () => {
  const legacy = {
    points: [0, 0] as [number, number],
    sets: [0, 0] as [number, number],
    history: [] as [number, number][],
    winner: null,
  };
  const next = awardPoint({ ...legacy, points: [20, 18] }, 0);
  assert.deepEqual(next.history, [[21, 18]]);
  assert.equal(next.rules!.pointsToWin, 21);
});
test("invalid settings are rejected", () => {
  for (const override of [
    { pointsToWin: 0 },
    { pointsToWin: 1.5 },
    { setsToWin: 0 },
    { setsToWin: 6 },
    { winBy: 0 },
    { decidingPoints: 0 },
    { pointCap: 20 },
  ]) {
    assert.ok(validateRules({ ...defaultRules, ...override }));
    assert.throws(() => freshMatch({ ...defaultRules, ...override }));
  }
  assert.equal(validateRules({ ...defaultRules, pointCap: 21 }), null);
});
