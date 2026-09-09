"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Route,
  ShieldCheck,
  Target,
} from "lucide-react";
import Court from "./court";
import {
  receiveFor,
  receiveLessons,
  type ReceivePhase,
  type RoleId,
} from "./lib/formation";
const stages = [
  {
    name: "Get ready",
    title: "Three passers. One shared job.",
    description:
      "The two outsides and libero cover the serve. Pass toward the target at right front; the setter takes the second touch.",
  },
  {
    name: "Receive",
    title: "The serve releases the setter.",
    description:
      "Once the opponent hits the serve, the setter can leave their starting spot. Watch the lime route to the setting target.",
  },
  {
    name: "Pass",
    title: "First touch: give the setter time.",
    description:
      "In this example the libero passes high toward the target. The front-row hitters now move into their attacking lanes.",
  },
  {
    name: "Set",
    title: "Second touch: find an attacker.",
    description:
      "The setter sends the ball to a front-row outside. The next touch would be the attack over the net.",
  },
];
export default function Formation() {
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState<ReceivePhase>(0);
  const [playing, setPlaying] = useState(false);
  const [replay, setReplay] = useState(0);
  const [selected, setSelected] = useState<RoleId>("S");
  const [reduced, setReduced] = useState(false);
  const players = receiveFor(rotation),
    lesson = receiveLessons[rotation],
    setter = players[0],
    tracked = players.find((p) => p.id === selected)!;
  useEffect(() => {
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
    if (!playing || reduced) return;
    const timer = setTimeout(
      () => {
        if (phase === 3) setPlaying(false);
        else setPhase((phase + 1) as ReceivePhase);
      },
      phase === 0 ? 2300 : 3600,
    );
    return () => clearTimeout(timer);
  }, [phase, playing, reduced, replay]);
  function chooseRotation(r: number) {
    setRotation(r);
    setPhase(0);
    setPlaying(false);
    setReplay((n) => n + 1);
  }
  function choosePhase(p: ReceivePhase) {
    setPlaying(false);
    setPhase(p);
    setReplay((n) => n + 1);
  }
  return (
    <section
      className="receive-lab panel reveal"
      aria-label="Learn 5–1 serve receive"
    >
      <header className="receive-heading">
        <div>
          <span className="badge">LEARN THE GAME · 5–1 SERVE RECEIVE</span>
          <h2>See the pass. Understand the play.</h2>
          <p>
            One setter in every rotation. Learn where to receive, then watch the
            team build an attack.
          </p>
        </div>
        <span className="receive-system">
          5<span>hitters</span>
          <i>–</i>1<span>setter</span>
        </span>
      </header>
      <div className="receive-rotation-bar">
        <div>
          <strong>Rotation {rotation + 1}</strong>
          <span>
            Setter starts in zone {setter.zone} ·{" "}
            {setter.frontRow ? "Front row" : "Back row"}
          </span>
        </div>
        <div
          className="receive-rotations"
          aria-label="Choose serve-receive rotation"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <button
              key={i}
              aria-pressed={rotation === i}
              aria-label={`Rotation ${i + 1}, setter zone ${[1, 6, 5, 4, 3, 2][i]}`}
              onClick={() => chooseRotation(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="receive-layout">
        <div className="receive-stage">
          <div className="receive-view-heading">
            <span>YOUR TEAM · FACING THE NET</span>
            <span>
              <i />
              {stages[phase].name}
            </span>
          </div>
          <p className="receive-in-court-cue">
            {
              [
                "Blue rings mark the three receivers.",
                "Serve hit: the setter runs to the target.",
                "The libero passes high to ‘SET HERE’.",
                "The setter finds a front-row outside.",
              ][phase]
            }
          </p>
          <Court
            rotation={rotation}
            selected={selected}
            phase={phase}
            replay={replay}
            playing={playing}
            onSelect={setSelected}
          />
          <div className="receive-map-key">
            <span>
              <i className="passer-key" />
              Ready to pass
            </span>
            <span>
              <i className="route-key" />
              Setter’s route
            </span>
            <span>
              <i className="ball-key" />
              Ball
            </span>
          </div>
          <div className="receive-playback">
            <button
              className="button dark"
              disabled={reduced}
              onClick={() => {
                if (phase === 3 && !playing) {
                  setPhase(0);
                  setReplay((n) => n + 1);
                }
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}{" "}
              {playing
                ? "Pause"
                : phase === 3
                  ? "Watch again"
                  : "Watch the play"}
            </button>
            <button
              className="button outline"
              aria-label="Reset walkthrough"
              onClick={() => choosePhase(0)}
            >
              <RotateCcw size={17} />
            </button>
            <button
              className="button outline"
              aria-label="Next step"
              onClick={() => choosePhase(((phase + 1) % 4) as ReceivePhase)}
            >
              <ArrowRight size={17} />
            </button>
          </div>
          {reduced && (
            <p className="receive-reduced">
              Reduced motion is on. Select a step to view each position.
            </p>
          )}
        </div>
        <aside className="receive-coaching">
          <nav className="receive-steps" aria-label="Walkthrough steps">
            {stages.map((stage, i) => (
              <button
                key={stage.name}
                aria-current={phase === i ? "step" : undefined}
                onClick={() => choosePhase(i as ReceivePhase)}
              >
                <span>{i + 1}</span>
                {stage.name}
              </button>
            ))}
          </nav>
          <div className="receive-lesson" aria-live="polite">
            <span className="eyebrow">STEP {phase + 1} OF 4</span>
            <h3>{stages[phase].title}</h3>
            <p>{stages[phase].description}</p>
          </div>
          <div className="receive-tip">
            <Route size={19} />
            <div>
              <strong>{lesson.title}</strong>
              <p>{phase < 2 ? lesson.why : lesson.attack}</p>
            </div>
          </div>
          <details className="receive-overlap">
            <summary>
              <ShieldCheck size={17} />
              Why can they stand like that?
            </summary>
            <p>{lesson.constraint}</p>
            <p>
              Before the serve is hit, keep the receiving team’s rotation order:
              front players ahead of their back-row partners, and left-to-right
              order within each row. After contact, everyone can move. A
              back-row player still has back-row attack and blocking
              restrictions.
            </p>
          </details>
          <div className="receive-player-guide">
            <div className="receive-guide-title">
              <strong>Meet the six</strong>
              <span>Tap a role to follow it</span>
            </div>
            <div className="receive-player-chips">
              {players.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={selected === p.id}
                  onClick={() => setSelected(p.id)}
                >
                  <span style={{ background: p.color }}>{p.label}</span>
                  {p.libero
                    ? "Libero"
                    : p.id === "S"
                      ? "Setter"
                      : p.id === "OPP"
                        ? "Opposite"
                        : p.id.startsWith("OH")
                          ? "Outside " + p.id.at(-1)
                          : "Middle"}
                </button>
              ))}
            </div>
            <p className="receive-tracked" aria-live="polite">
              <strong>{tracked.name}</strong> ·{" "}
              {tracked.frontRow ? "Front-row" : "Back-row"} player
              {tracked.libero ? ` · replaces ${tracked.id}` : ""}.{" "}
              {tracked.passer
                ? "Helps receive the serve."
                : tracked.id === "S"
                  ? "Moves to the target for the second touch."
                  : "Prepares for the next contact."}
            </p>
          </div>
        </aside>
      </div>
      <footer className="receive-footer">
        <p>
          <Target size={16} />
          <span>
            The goal stays the same in every rotation:{" "}
            <strong>pass to the setter, then attack.</strong>
          </span>
        </p>
        <div>
          <button
            className="text-button"
            onClick={() => chooseRotation((rotation + 5) % 6)}
          >
            <ArrowLeft size={16} />
            Previous rotation
          </button>
          <button
            className="text-button"
            onClick={() => chooseRotation((rotation + 1) % 6)}
          >
            Next rotation
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
      <p className="receive-reference">
        One common three-passer teaching variant; a libero replaces the back-row
        middle. Positions and timing are simplified, and coaches may adjust the
        receive pattern.{" "}
        <a
          href="https://www.nlsd122.org/c/application/files/4616/2360/1466/5-1_diagram.pdf"
          target="_blank"
          rel="noreferrer"
        >
          5–1 coaching reference ↗
        </a>
      </p>
    </section>
  );
}
