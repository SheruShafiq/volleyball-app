"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  attackPosition,
  examplePasserFor,
  exampleHitterFor,
  overlapRulesFor,
  phasePosition,
  receiveFor,
  setterRouteControl,
  settingTarget,
  type CourtPoint,
  type ReceivePhase,
  type RoleId,
  type SystemId,
} from "./lib/formation";

// Top-down court. 1 m = 34 px. Net at y = 78, your baseline at y = 384.
const M = 34;
const X = (x: number) => 180 + x * M;
const Y = (z: number) => 78 + z * M;
const serveOrigin: CourtPoint = { x: -3.85, z: -1.2 };
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

type Pt = { x: number; y: number };
const toPx = (p: CourtPoint): Pt => ({ x: X(p.x), y: Y(p.z) });
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

/** Ball flight for the phase: ground start, ground end, apex height in px. */
function flightFor(rotation: number, phase: ReceivePhase, system: SystemId) {
  const passer = examplePasserFor(rotation, system);
  const hitter = exampleHitterFor(rotation, system);
  if (phase === 1)
    return { from: serveOrigin, to: { x: passer.x, z: passer.z - 0.3 }, h: 70 };
  if (phase === 2)
    return { from: { x: passer.x, z: passer.z - 0.3 }, to: settingTarget, h: 95 };
  if (phase === 3) {
    const a = attackPosition(rotation, hitter.id, system);
    return { from: settingTarget, to: { x: a.x + 0.35, z: a.z - 0.55 }, h: 80 };
  }
  return null;
}

export default function Court({
  system,
  rotation,
  phase,
  replay,
  playing,
  selected,
  showOverlap,
  onSelect,
  onSwipe,
}: {
  system: SystemId;
  rotation: number;
  phase: ReceivePhase;
  replay: number;
  playing: boolean;
  selected: RoleId;
  showOverlap: boolean;
  onSelect: (id: RoleId) => void;
  onSwipe: (delta: 1 | -1) => void;
}) {
  const players = receiveFor(rotation, system);
  const tokens = useRef<Partial<Record<RoleId, SVGGElement | null>>>({});
  const ball = useRef<SVGGElement>(null);
  const ballShadow = useRef<SVGEllipseElement>(null);
  const last = useRef<{ system: SystemId; rotation: number; phase: number } | null>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const route = setterRouteControl(rotation, system);
  const setter = players.find((p) => p.activeSetter)!;
  const setterStart = toPx(setter);
  const setterRoutePath = route
    ? `M${setterStart.x} ${setterStart.y} Q${X(route.x)} ${Y(route.z)} ${X(settingTarget.x)} ${Y(settingTarget.z)}`
    : null;
  const flight = flightFor(rotation, phase, system);
  const flightPath = flight
    ? (() => {
        const a = toPx(flight.from),
          b = toPx(flight.to);
        return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - flight.h * 2} ${b.x} ${b.y}`;
      })()
    : null;

  // Move tokens and ball whenever the system, rotation or step changes.
  useIsoLayoutEffect(() => {
    timeline.current?.kill();
    const prev = last.current;
    last.current = { system, rotation, phase };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ids = players.map((p) => p.id);
    const end = (id: RoleId) => toPx(phasePosition(rotation, id, phase, system));
    const ballEl = ball.current!,
      shadowEl = ballShadow.current!;
    const placeBall = (ground: Pt, lift = 0) => {
      gsap.set(ballEl, { x: ground.x, y: ground.y - lift });
      gsap.set(shadowEl, { attr: { cx: ground.x, cy: ground.y + 4 } });
    };
    const finalBall = () => {
      const f = flightFor(rotation, phase, system);
      placeBall(toPx(f ? f.to : serveOrigin), 0);
    };

    const snap = !prev || prev.system !== system || reduced;
    if (snap) {
      ids.forEach((id) => gsap.set(tokens.current[id]!, end(id)));
      finalBall();
      return;
    }
    const tl = gsap.timeline();
    timeline.current = tl;
    if (prev.rotation !== rotation) {
      // Show the team rotating into the new receive pattern.
      ids.forEach((id) =>
        tl.to(tokens.current[id]!, { ...end(id), duration: 0.7, ease: "power2.inOut" }, 0),
      );
      finalBall();
      return;
    }
    // Stepping forward one phase replays that phase's movement from the
    // previous step; any other jump glides from where tokens are now.
    const stepForward = phase === prev.phase + 1 || (phase === prev.phase && phase > 0);
    const slow = playing ? 1 : 0.75;
    ids.forEach((id) => {
      const el = tokens.current[id]!;
      const p = players.find((p) => p.id === id)!;
      if (stepForward) {
        gsap.set(el, toPx(phasePosition(rotation, id, (phase - 1) as ReceivePhase, system)));
      }
      if (phase === 1 && p.activeSetter && route && stepForward) {
        const a = toPx(p),
          c = toPx(route),
          b = toPx(settingTarget);
        const t = { v: 0 };
        tl.to(
          t,
          {
            v: 1,
            duration: 1.7 * slow,
            ease: "power1.inOut",
            onUpdate: () => gsap.set(el, quad(a, c, b, t.v)),
          },
          0.15,
        );
      } else
        tl.to(el, { ...end(id), duration: 1.25 * slow, ease: "power2.inOut" }, phase === 2 ? 0.45 * slow : 0);
    });
    const f = flightFor(rotation, phase, system);
    if (f && stepForward) {
      const a = toPx(f.from),
        b = toPx(f.to);
      const t = { v: 0 };
      placeBall(a);
      tl.to(
        t,
        {
          v: 1,
          duration: 1.5 * slow,
          ease: "none",
          onUpdate: () =>
            placeBall(
              { x: a.x + (b.x - a.x) * t.v, y: a.y + (b.y - a.y) * t.v },
              Math.sin(Math.PI * t.v) * f.h,
            ),
        },
        0,
      );
    } else finalBall();
  }, [system, rotation, phase, replay]);

  useEffect(() => () => void timeline.current?.kill(), []);

  const overlap = showOverlap && phase === 0 ? overlapRulesFor(rotation, selected, system) : [];
  const me = players.find((p) => p.id === selected)!;

  return (
    <div
      className="rx-court"
      onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x,
          dy = e.clientY - s.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) onSwipe(dx < 0 ? 1 : -1);
      }}
      onPointerCancel={() => (swipe.current = null)}
    >
      <svg
        viewBox="0 0 360 400"
        role="group"
        aria-label={`${system} serve receive, rotation ${rotation + 1}. Swipe left or right to change rotation.`}
      >
        <defs>
          <marker id="rx-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#e6f69b" />
          </marker>
          <marker id="rx-arrow-white" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#f4f7ec" />
          </marker>
          <radialGradient id="rx-pass-zone">
            <stop offset="0" stopColor="#a7d6ff" stopOpacity="0.32" />
            <stop offset="1" stopColor="#a7d6ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Opponent side */}
        <rect x={X(-4.5)} y={10} width={9 * M} height={68} fill="#3f5f51" rx="4" />
        <text x={X(0.7)} y={34} className="rx-svg-caption" textAnchor="middle">
          OPPONENT SERVES FROM HERE ↓
        </text>

        {/* Your court: front zone lighter than back zone */}
        <rect x={X(-4.5)} y={Y(0)} width={9 * M} height={3 * M} fill="#2f5d51" />
        <rect x={X(-4.5)} y={Y(3)} width={9 * M} height={6 * M} fill="#244a40" />
        <rect x={X(-4.5)} y={Y(0)} width={9 * M} height={9 * M} fill="none" stroke="#c9dcc4" strokeWidth="1.5" />
        <line x1={X(-4.5)} x2={X(4.5)} y1={Y(3)} y2={Y(3)} stroke="#c9dcc4" strokeWidth="1.2" strokeDasharray="5 4" />
        <text transform={`translate(${X(-4.5) - 9} ${Y(1.5)}) rotate(-90)`} textAnchor="middle" className="rx-svg-row">
          FRONT · attacks
        </text>
        <text transform={`translate(${X(-4.5) - 9} ${Y(6)}) rotate(-90)`} textAnchor="middle" className="rx-svg-row">
          {system === "4-2" ? "BACK · passes" : "BACK ROW"}
        </text>

        {/* Zone numbers */}
        <g className={`rx-zones ${phase === 0 ? "" : "faded"} ${showOverlap ? "strong" : ""}`}>
          {[
            [4, -3, 1.5], [3, 0, 1.5], [2, 3, 1.5],
            [5, -3, 6], [6, 0, 6], [1, 3, 6],
          ].map(([n, x, z]) => (
            <text key={n} x={X(x)} y={Y(z)} textAnchor="middle" dominantBaseline="central">
              {n}
            </text>
          ))}
        </g>

        {/* Net */}
        <line x1={X(-4.75)} x2={X(4.75)} y1={Y(0)} y2={Y(0)} stroke="#f2f6ee" strokeWidth="4" strokeLinecap="round" />
        <text x={X(-4.75)} y={Y(0) - 6} className="rx-svg-small">NET</text>

        {/* Who passes: soft coverage pools */}
        <g className={`rx-pools ${phase < 2 ? "" : "hidden"}`}>
          {players.filter((p) => p.passer).map((p) => (
            <circle key={p.id} cx={X(p.x)} cy={Y(p.z)} r={1.75 * M} fill="url(#rx-pass-zone)" />
          ))}
        </g>

        {/* Setting target */}
        <g className={`rx-target ${phase === 2 ? "pulse" : ""}`}>
          <circle cx={X(settingTarget.x)} cy={Y(settingTarget.z)} r={15} />
          <text x={X(settingTarget.x)} y={Y(settingTarget.z) + 28} textAnchor="middle">
            SET HERE
          </text>
        </g>

        {/* Setter route */}
        {phase < 2 && setterRoutePath && (
          <path d={setterRoutePath} className="rx-route" markerEnd="url(#rx-arrow)" />
        )}

        {/* Ball flight guide */}
        {flightPath && <path d={flightPath} className="rx-flight" markerEnd="url(#rx-arrow-white)" />}

        {/* Overlap guides for the selected player */}
        {overlap.map((rule) => (
          <line
            key={rule.neighbor.id}
            x1={X(me.x)}
            y1={Y(me.z)}
            x2={X(rule.neighbor.x)}
            y2={Y(rule.neighbor.z)}
            className={`rx-overlap ${rule.satisfied ? "" : "bad"}`}
          />
        ))}

        {/* Players */}
        {players.map((p) => {
          const highlighted = overlap.some((r) => r.neighbor.id === p.id);
          return (
            <g
              key={`${system}-${p.id}`}
              ref={(el) => {
                tokens.current[p.id] = el;
              }}
              className={[
                "rx-token",
                p.activeSetter && "active-setter",
                p.restingSetter && "resting-setter",
                p.passer && phase < 2 && "passer",
                selected === p.id && "selected",
                highlighted && "neighbor",
              ]
                .filter(Boolean)
                .join(" ")}
              role="button"
              tabIndex={0}
              aria-pressed={selected === p.id}
              aria-label={`${p.name}, ${p.frontRow ? "front" : "back"} row, zone ${p.zone}${p.activeSetter ? ", setting this rotation" : ""}${p.passer ? ", passer" : ""}`}
              onClick={() => onSelect(p.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(p.id);
                }
              }}
            >
              <circle r="24" className="hit" />
              <circle r="20" className="pass-ring" />
              <circle r="21" className="select-ring" />
              <circle r="15.5" className="body" style={{ fill: p.color }} />
              <text dominantBaseline="central" textAnchor="middle" className="label">
                {p.label}
              </text>
              {p.activeSetter && (
                <g className="set-tag" transform="translate(0 -24)">
                  <rect x="-13" y="-7" width="26" height="13" rx="6.5" />
                  <text textAnchor="middle" dominantBaseline="central" y="-0.5">SETS</text>
                </g>
              )}
            </g>
          );
        })}

        {/* Ball */}
        <ellipse ref={ballShadow} rx="6" ry="2.5" className="rx-ball-shadow" />
        <g ref={ball}>
          <circle r="6.5" className="rx-ball" />
          <path d="M-6 -1 Q0 3 6 -1 M-2 -6 Q1 0 -2 6" className="rx-ball-seam" />
        </g>
      </svg>
    </div>
  );
}
