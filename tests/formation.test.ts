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

/* ------------------------------------------------------------------ 4–2 -- */
import {
  activeSetterFor,
  overlapRulesFor,
  examplePasserFor,
  exampleHitterFor,
  setterRouteControl,
} from "../app/lib/formation.ts";

test("4–2: setters, outsides and middles stay opposite in every rotation", () => {
  for (let r = 0; r < 6; r++) {
    const f = formationFor(r, "4-2");
    assert.equal(new Set(f.map((p) => p.zone)).size, 6);
    assert.equal(f.filter((p) => p.frontRow).length, 3);
    for (const [a, b] of [["S1", "S2"], ["OH1", "OH2"], ["MB1", "MB2"]]) {
      const za = f.find((p) => p.id === a)!.zone,
        zb = f.find((p) => p.id === b)!.zone;
      assert.equal(Math.abs(za - zb), 3);
    }
  }
});

test("4–2: exactly one front-row setter sets; S1 owns rotations 1–3, S2 owns 4–6", () => {
  const owners = [0, 1, 2, 3, 4, 5].map((r) => activeSetterFor(r, "4-2"));
  assert.deepEqual(owners.map((p) => p.id), ["S1", "S1", "S1", "S2", "S2", "S2"]);
  assert.deepEqual(owners.map((p) => p.zone), [4, 3, 2, 4, 3, 2]);
  for (let r = 0; r < 6; r++) {
    const p = receiveFor(r, "4-2");
    assert.equal(p.filter((p) => p.activeSetter).length, 1);
    assert.equal(p.filter((p) => p.restingSetter).length, 1);
    assert.equal(p.find((p) => p.restingSetter)!.frontRow, false);
  }
});

test("4–2: the whole back row passes (libero, back-row outside, resting setter)", () => {
  for (let r = 0; r < 6; r++) {
    const p = receiveFor(r, "4-2");
    const passers = p.filter((p) => p.passer);
    assert.equal(passers.length, 3);
    assert.ok(passers.every((p) => !p.frontRow));
    assert.deepEqual(passers.map((p) => p.kind).sort(), ["middle", "outside", "setter"]);
    assert.ok(passers.find((p) => p.kind === "middle")!.libero);
    assert.equal(exampleHitterFor(r, "4-2").frontRow, true);
    assert.equal(examplePasserFor(r, "4-2").zone, 6);
  }
});

test("4–2: rotations 4–6 mirror 1–3 with 1 and 2 swapped", () => {
  const swap = (id: string) => id.replace(/[12]$/, (d) => (d === "1" ? "2" : "1"));
  for (let r = 0; r < 3; r++) {
    const a = receiveFor(r, "4-2"),
      b = receiveFor(r + 3, "4-2");
    for (const p of a) {
      const q = b.find((q) => q.id === swap(p.id))!;
      assert.deepEqual([q.x, q.z, q.zone], [p.x, p.z, p.zone]);
    }
  }
});

for (const system of ["5-1", "4-2"] as const)
  test(`${system}: every player satisfies every overlap rule at serve contact`, () => {
    for (let r = 0; r < 6; r++)
      for (const p of receiveFor(r, system)) {
        assert.ok(Math.abs(p.x) < 4.5 && p.z > 0 && p.z < 9);
        const rules = overlapRulesFor(r, p.id, system);
        assert.equal(rules.length, p.zone === 3 || p.zone === 6 ? 3 : 2);
        for (const rule of rules)
          assert.ok(rule.satisfied, `${system} R${r + 1} ${p.label} ${rule.relation} ${rule.neighbor.label}`);
      }
  });

test("4–2: only the front-row setter moves on serve; back row stays behind the attack line", () => {
  for (let r = 0; r < 6; r++)
    for (const p of receiveFor(r, "4-2")) {
      const serve = phasePosition(r, p.id, 1, "4-2");
      assert.deepEqual(serve, p.activeSetter ? settingTarget : { x: p.x, z: p.z });
      const attack = attackPosition(r, p.id, "4-2");
      if (!p.frontRow) assert.ok(attack.z > 3, `R${r + 1} ${p.label}`);
      assert.ok(Math.abs(attack.x) < 4.5 && attack.z > 0 && attack.z < 9);
    }
  assert.equal(setterRouteControl(2, "4-2"), null);
  assert.equal(setterRouteControl(5, "4-2"), null);
  assert.ok(setterRouteControl(0, "4-2"));
});
