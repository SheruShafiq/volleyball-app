import assert from "node:assert/strict";
import { test } from "node:test";
import { awardPoint, freshMatch } from "../app/lib/match.ts";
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
