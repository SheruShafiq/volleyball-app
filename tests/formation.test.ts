import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formationFor,
  zoneFor,
  receiveFor,
  phasePosition,
  attackPosition,
  settingTarget,
} from "../app/lib/formation.ts";
test("setter follows clockwise sequence from zone 1", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((r) => zoneFor(1, r)),
    [1, 6, 5, 4, 3, 2, 1],
  );
});
test("every rotation has six unique zones and three front-row players", () => {
  for (let r = 0; r < 6; r++) {
    const f = formationFor(r);
    assert.equal(new Set(f.map((p) => p.zone)).size, 6);
    assert.equal(f.filter((p) => p.frontRow).length, 3);
    assert.equal(f.filter((p) => p.id === "S").length, 1);
  }
});
test("setter/opposite, outsides and middles stay three positions apart", () => {
  for (let r = 0; r < 6; r++) {
    const f = formationFor(r);
    for (const [a, b] of [
      ["S", "OPP"],
      ["OH1", "OH2"],
      ["MB1", "MB2"],
    ]) {
      assert.equal(
        Math.abs(
          f.find((p) => p.id === a)!.zone - f.find((p) => p.id === b)!.zone,
        ),
        3,
      );
    }
  }
});
test("setter has three back-row and three front-row rotations", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map((r) => formationFor(r)[0].frontRow),
    [false, false, false, true, true, true],
  );
});
test("six rotations return every player to their starting position", () => {
  assert.deepEqual(formationFor(6), formationFor(0));
});

test("serve receive uses two outsides and one back-row libero as its three passers", () => {
  for (let rotation = 0; rotation < 6; rotation++) {
    const p = receiveFor(rotation);
    assert.equal(p.length, 6);
    assert.equal(p.filter((p) => p.libero).length, 1);
    assert.equal(p.find((p) => p.libero)!.frontRow, false);
    assert.deepEqual(
      p
        .filter((p) => p.passer)
        .map((p) => p.label)
        .sort(),
      ["L", "OH1", "OH2"],
    );
    assert.equal(p.filter((p) => p.id.startsWith("MB") && !p.libero).length, 1);
  }
});
test("all six receive arrangements preserve front/back and left/right overlap order", () => {
  for (let r = 0; r < 6; r++) {
    const players = receiveFor(r),
      zone = (n: number) => players.find((p) => p.zone === n)!;
    for (const row of [
      [4, 3, 2],
      [5, 6, 1],
    ]) {
      assert.ok(
        zone(row[0]).x < zone(row[1]).x,
        `rotation ${r + 1}, left-middle order`,
      );
      assert.ok(
        zone(row[1]).x < zone(row[2]).x,
        `rotation ${r + 1}, middle-right order`,
      );
    }
    for (const [front, back] of [
      [4, 5],
      [3, 6],
      [2, 1],
    ])
      assert.ok(
        zone(front).z < zone(back).z,
        `rotation ${r + 1}, front/back order ${front}/${back}`,
      );
    for (const p of players) {
      assert.ok(Math.abs(p.x) < 4.5 && p.z > 0 && p.z < 9);
    }
  }
});
test("ready stage preserves receive positions; only the setter releases during the serve", () => {
  for (let r = 0; r < 6; r++)
    for (const p of receiveFor(r)) {
      assert.deepEqual(phasePosition(r, p.id, 0), { x: p.x, z: p.z });
      assert.deepEqual(
        phasePosition(r, p.id, 1),
        p.id === "S" ? settingTarget : { x: p.x, z: p.z },
      );
    }
});
test("every rotation has a front-row outside to receive the example set", () => {
  for (let r = 0; r < 6; r++)
    assert.equal(
      receiveFor(r).filter((p) => p.frontRow && p.id.startsWith("OH")).length,
      1,
    );
});
test("first rotation keeps outside and opposite in their first-ball lanes", () => {
  assert.ok(attackPosition(0, "OH1").x > 0);
  assert.ok(attackPosition(0, "OPP").x < 0);
});
test("back-row players stay back in the example attack except the setter who sets", () => {
  for (let r = 0; r < 6; r++)
    for (const p of receiveFor(r)) {
      const position = attackPosition(r, p.id);
      if (!p.frontRow && p.id !== "S")
        assert.ok(position.z > 3, `rotation ${r + 1} ${p.label}`);
      assert.ok(Math.abs(position.x) < 4.5 && position.z > 0 && position.z < 9);
    }
});
test("serve receive repeats after six rotations", () => {
  assert.deepEqual(receiveFor(0), receiveFor(6));
});
