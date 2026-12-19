"use client";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
} from "lucide-react";
import Court from "./court";
import { track } from "@/lib/analytics";
import {
  activeSetterFor,
  examplePasserFor,
  exampleHitterFor,
  lessonsFor,
  overlapRulesFor,
  receiveFor,
  setterRouteControl,
  type CourtPlayer,
  type ReceivePhase,
  type RoleId,
  type SystemId,
} from "./lib/formation";

const STORAGE_KEY = "rally.receive.system";
const stepNames = ["Ready", "Serve", "Pass", "Set"] as const;

function stepCopy(system: SystemId, rotation: number) {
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
          text: `${setter.label} is in the front row, so ${setter.label} sets. ${resting!.label} is in the back row this time and passes with the others.`,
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

function jobFor(p: CourtPlayer, system: SystemId, rotation: number) {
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

function overlapSentence(rotation: number, id: RoleId, system: SystemId) {
  const rules = overlapRulesFor(rotation, id, system);
  const name = (p: CourtPlayer) => (p.libero ? "L" : p.label);
  const parts = rules.map((r) => `${r.relation} ${name(r.neighbor)}`);
  const me = receiveFor(rotation, system).find((p) => p.id === id)!;
  return `Before the serve, ${me.label} must stay ${parts.slice(0, -1).join(", ")}${parts.length > 1 ? " and " : ""}${parts.at(-1)}.`;
}

export default function Formation() {
  const [system, setSystem] = useState<SystemId>("4-2");
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState<ReceivePhase>(0);
  const [playing, setPlaying] = useState(false);
  const [replay, setReplay] = useState(0);
  const [selected, setSelected] = useState<RoleId>("S1");
  const [showOverlap, setShowOverlap] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "5-1" || saved === "4-2") {
        // Restoring a per-device preference after hydration.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSystem(saved);
        setSelected(saved === "5-1" ? "S" : "S1");
      }
    } catch {
      /* storage unavailable */
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(media.matches);
      if (media.matches) setPlaying(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        if (phase === 3) setPlaying(false);
        else setPhase((phase + 1) as ReceivePhase);
      },
      phase === 0 ? 900 : 2300,
    );
    return () => clearTimeout(timer);
  }, [phase, playing, replay]);

  const players = receiveFor(rotation, system);
  const setter = players.find((p) => p.activeSetter)!;
  const resting = players.find((p) => p.restingSetter);
  const tracked = players.find((p) => p.id === selected) ?? setter;
  const lesson = lessonsFor(system)[rotation];
  const copy = stepCopy(system, rotation)[phase];

  function chooseSystem(next: SystemId) {
    if (next === system) return;
    track("formation_system", { system: next });
    setSystem(next);
    setSelected(activeSetterFor(rotation, next).id);
    setPhase(0);
    setPlaying(false);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }
  function chooseRotation(r: number) {
    const next = ((r % 6) + 6) % 6;
    track("formation_rotation", { system, rotation: next + 1 });
    setRotation(next);
    setPhase(0);
    setPlaying(false);
    // Keep following the setter role across rotations where it changes hands.
    if (tracked.kind === "setter") setSelected(activeSetterFor(next, system).id);
  }
  function choosePhase(p: ReceivePhase) {
    setPlaying(false);
    setPhase(p);
  }
  function togglePlay() {
    if (playing) return setPlaying(false);
    track("formation_play", { system, rotation: rotation + 1 });
    if (phase === 3 || reduced) setPhase(0);
    setReplay((n) => n + 1);
    if (!reduced) setPlaying(true);
  }

  const groups =
    system === "4-2"
      ? ["S1 sets", "S2 sets"]
      : ["Setter in back", "Setter in front"];

  return (
    <section className="rx panel reveal" aria-label={`Learn ${system} serve receive`}>
      <header className="rx-head">
        <div className="rx-title">
          <span className="badge">LEARN THE GAME · SERVE RECEIVE</span>
          <h2>Where do we stand when they serve?</h2>
        </div>
        <div className="rx-system" role="radiogroup" aria-label="Offensive system">
          {(["4-2", "5-1"] as const).map((id) => (
            <button
              key={id}
              role="radio"
              aria-checked={system === id}
              onClick={() => chooseSystem(id)}
            >
              <strong>{id === "4-2" ? "4–2" : "5–1"}</strong>
              <span>{id === "4-2" ? "2 setters" : "1 setter"}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="rx-rotations">
        <button
          className="rx-arrow"
          aria-label="Previous rotation"
          onClick={() => chooseRotation(rotation - 1)}
        >
          <ChevronLeft size={20} />
        </button>
        {[0, 1].map((g) => (
          <div key={g} className={`rx-group ${Math.floor(rotation / 3) === g ? "current" : ""}`}>
            <span className="rx-group-label">{groups[g]}</span>
            <div>
              {[0, 1, 2].map((i) => {
                const r = g * 3 + i;
                return (
                  <button
                    key={r}
                    aria-pressed={rotation === r}
                    aria-label={`Rotation ${r + 1}`}
                    onClick={() => chooseRotation(r)}
                  >
                    {r + 1}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <button
          className="rx-arrow"
          aria-label="Next rotation"
          onClick={() => chooseRotation(rotation + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <p className="rx-status" aria-live="polite">
        <span className="rx-who">
          <span className="rx-dot setter" />
          <strong>{setter.label} sets</strong>
          <span>
            {system === "5-1" ? `${setter.frontRow ? "front" : "back"} row · ` : ""}zone {setter.zone}
          </span>
        </span>
        {resting && (
          <span className="rx-who">
            <span className="rx-dot resting" />
            <strong>{resting.label} passes</strong>
            <span>zone {resting.zone}</span>
          </span>
        )}
      </p>

      <div className="rx-layout">
        <div className="rx-stage">
          <div className="rx-stage-top">
            <span className="rx-step-pill">
              {phase + 1} · {stepNames[phase]}
            </span>
            <span className="rx-cue">{copy.cue}</span>
            <button
              className={`rx-overlap-toggle ${showOverlap ? "on" : ""}`}
              aria-pressed={showOverlap}
              onClick={() => {
                setShowOverlap(!showOverlap);
                if (!showOverlap) choosePhase(0);
              }}
            >
              <ShieldCheck size={15} />
              Overlap
            </button>
          </div>
          <Court
            system={system}
            rotation={rotation}
            phase={phase}
            replay={replay}
            playing={playing}
            selected={tracked.id}
            showOverlap={showOverlap}
            onSelect={setSelected}
            onSwipe={(d) => chooseRotation(rotation + d)}
          />
          <div className="rx-legend" aria-hidden="true">
            <span><i className="k-pass" />Passes</span>
            <span><i className="k-set" />Sets</span>
            <span><i className="k-route" />Setter run</span>
            <span><i className="k-ball" />Ball</span>
          </div>

          <div className="rx-steps" role="tablist" aria-label="Steps of the play">
            {stepNames.map((name, i) => (
              <button
                key={name}
                role="tab"
                aria-selected={phase === i}
                className={i <= phase ? "done" : ""}
                onClick={() => choosePhase(i as ReceivePhase)}
              >
                <span className="bar" />
                <span className="name">
                  {i + 1} {name}
                </span>
              </button>
            ))}
          </div>
          <div className="rx-transport">
            <button
              className="button outline"
              aria-label="Previous step"
              disabled={phase === 0}
              onClick={() => choosePhase((phase - 1) as ReceivePhase)}
            >
              <ChevronLeft size={18} />
            </button>
            <button className="button dark rx-play" onClick={togglePlay}>
              {playing ? <Pause size={17} /> : phase === 3 ? <RotateCcw size={17} /> : <Play size={17} />}
              {playing ? "Pause" : phase === 3 ? "Watch again" : reduced ? "Show from start" : "Watch the play"}
            </button>
            <button
              className="button outline"
              aria-label="Next step"
              disabled={phase === 3}
              onClick={() => choosePhase((phase + 1) as ReceivePhase)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <p className="rx-swipe-hint">Swipe the court to change rotation</p>
        </div>

        <aside className="rx-coach">
          <div className="rx-card" aria-live="polite">
            <span className="eyebrow">
              ROTATION {rotation + 1} · STEP {phase + 1} OF 4
            </span>
            <h3>{copy.title}</h3>
            <p>{copy.text}</p>
            <div className="rx-lesson">
              <strong>{lesson.title}</strong>
              <p>{phase < 2 ? lesson.why : lesson.attack}</p>
            </div>
            {system === "4-2" && (
              <p className="rx-mirror">
                <SkipForward size={14} />
                Rotation {((rotation + 3) % 6) + 1} is this same pattern with every 1 and 2 swapped.
                Learn three, know all six.
              </p>
            )}
          </div>

          <div className="rx-player">
            <div className="rx-player-head">
              <span className="rx-chip-badge" style={{ background: tracked.color }}>
                {tracked.label}
              </span>
              <div>
                <strong>{tracked.name}</strong>
                <span>
                  {tracked.frontRow ? "Front" : "Back"} row · zone {tracked.zone}
                </span>
              </div>
            </div>
            <p>{jobFor(tracked, system, rotation)}</p>
            <p className="rx-rule">
              <ShieldCheck size={15} />
              {overlapSentence(rotation, tracked.id, system)}
              {!showOverlap && (
                <button
                  className="text-button"
                  onClick={() => {
                    setShowOverlap(true);
                    choosePhase(0);
                  }}
                >
                  Show on court
                </button>
              )}
            </p>
            <div className="rx-chips" aria-label="Follow a player">
              {players.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={tracked.id === p.id}
                  onClick={() => setSelected(p.id)}
                >
                  <span style={{ background: p.color }}>{p.label}</span>
                  {p.short}
                </button>
              ))}
            </div>
          </div>

          <details className="rx-details">
            <summary>How does the overlap rule work?</summary>
            <p>
              Until the serve is hit, each player must keep their rotation order:
              front-row players ahead of the back-row player behind them, and
              left-to-right order within each row (4 · 3 · 2 in front, 5 · 6 · 1
              behind). Tap <strong>Overlap</strong> and pick a player to see their
              neighbours. Once the serve is hit, everyone can move, but back-row
              players still cannot block or attack above the net in front of the
              attack line.
            </p>
          </details>
          <details className="rx-details">
            <summary>4–2 or 5–1: what’s the difference?</summary>
            <p>
              <strong>4–2:</strong> two setters stand opposite each other, so one
              is always in the front row. That one sets. You only ever have two
              front-row attackers, but nobody has to run far, which makes it the
              easier system to learn.
            </p>
            <p>
              <strong>5–1:</strong> one setter sets in all six rotations, even
              from the back row. That gives three front-row attackers half the
              time, but the setter must hide during serve receive and run to the
              target.
            </p>
          </details>
          <p className="rx-reference">
            {system === "4-2"
              ? "Teaching variant: the setter sets from right front, the libero replaces the back-row middle and the whole back row passes. Some teams set from the middle or receive with five; coaches may adjust."
              : "Teaching variant: three passers, and a libero replaces the back-row middle. Positions and timing are simplified; coaches may adjust."}
          </p>
        </aside>
      </div>
    </section>
  );
}
