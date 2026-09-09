"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
type Demo = {
  titles: string[];
  cues: string[];
  paths: string[];
  player: [number, number][];
};
const demos: Record<string, Demo> = {
  Serving: {
    titles: ["Prepare", "Toss", "Contact", "Aim"],
    cues: [
      "Start close to the net with a relaxed shoulder.",
      "A small toss, just in front of your hitting shoulder.",
      "Firm palm. Brief contact. Send the ball over the net.",
      "Work through your targets; count accurate serves.",
    ],
    paths: [
      "M 88 167 L 88 167",
      "M 88 167 Q 94 110 100 92",
      "M 100 92 Q 260 25 394 205",
      "M 100 92 Q 285 25 410 205",
    ],
    player: [
      [75, 195],
      [75, 195],
      [75, 195],
      [75, 195],
    ],
  },
  Setting: {
    titles: ["Get ready", "Extend", "Repeat", "Find a partner"],
    cues: [
      "Face the wall and place your hands above your forehead.",
      "Use your legs and arms to send the ball up to the wall.",
      "Keep the ball above your forehead on each return.",
      "Move under the ball and set toward your partner’s target.",
    ],
    paths: [
      "M 125 132 L 125 132",
      "M 125 132 Q 200 28 306 82",
      "M 306 82 Q 210 28 125 132",
      "M 125 132 Q 250 10 389 146",
    ],
    player: [
      [125, 195],
      [125, 195],
      [125, 195],
      [145, 195],
    ],
  },
  Spiking: {
    titles: ["Left · right · left", "Plant", "Reach high", "Land & repeat"],
    cues: [
      "Right-handed approach: left, right, left. Mirror for left-handed hitters.",
      "Make the last two steps quicker and plant both feet.",
      "Jump from both feet; contact high and in front.",
      "Land on both feet and reset before the next repetition.",
    ],
    paths: [
      "M 320 53 L 320 53",
      "M 320 53 L 320 53",
      "M 320 53 Q 350 80 407 196",
      "M 407 196 L 407 196",
    ],
    player: [
      [114, 196],
      [207, 196],
      [290, 108],
      [305, 196],
    ],
  },
  Blocking: {
    titles: [
      "Ready stance",
      "Read the attack",
      "Close the gap",
      "Block together",
    ],
    cues: [
      "Face the net, with hands ready and feet apart.",
      "Watch the setter, then identify the hitting lane.",
      "Move along the net to meet the attacker.",
      "Jump together, reach over, and land without touching the net.",
    ],
    paths: [
      "M 355 60 L 355 60",
      "M 355 60 Q 320 42 285 65",
      "M 285 65 L 285 65",
      "M 285 65 Q 266 110 348 102",
    ],
    player: [
      [125, 182],
      [125, 182],
      [258, 182],
      [258, 116],
    ],
  },
};
export function DrillDiagram({
  skill,
  step = 2,
  preview = false,
}: {
  skill: string;
  step?: number;
  preview?: boolean;
}) {
  const demo = demos[skill] ?? demos.Serving;
  const isSpike = skill === "Spiking",
    isBlock = skill === "Blocking",
    isSet = skill === "Setting";
  const [x, y] = demo.player[step];
  return (
    <svg
      className={`drill-diagram ${preview ? "preview" : ""}`}
      viewBox="0 0 480 260"
      role={preview ? undefined : "img"}
      aria-hidden={preview || undefined}
      aria-label={
        preview
          ? undefined
          : `${skill}: ${demo.titles[step]}. ${demo.cues[step]}`
      }
    >
      <path d="M 35 220 H 445" stroke="#a3b593" strokeWidth="2" />
      {isSet && step < 3 ? (
        <>
          <path d="M 320 35 V 220" stroke="#74886a" strokeWidth="6" />
          <text x="333" y="52">
            WALL
          </text>
        </>
      ) : !isBlock && !isSet ? (
        <>
          <path
            d={
              isSpike
                ? "M 345 220 V 90 M 343 95 H 362 M 343 108 H 358 M 343 121 H 358 M 343 134 H 358 M 343 147 H 358"
                : "M 250 220 V 90 M 248 95 H 267 M 248 108 H 263 M 248 121 H 263 M 248 134 H 263 M 248 147 H 263"
            }
            stroke="#94a686"
            strokeWidth="2"
          />
          <text x={isSpike ? 362 : 267} y="88">
            NET
          </text>
        </>
      ) : isBlock ? (
        <>
          <path
            d="M 50 140 H 431 M 50 155 H 431"
            stroke="#98ac88"
            strokeWidth="2"
          />
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} d={`M ${55 + i * 20} 140 V 155`} stroke="#98ac88" />
          ))}
          <text x="395" y="130">
            NET
          </text>
        </>
      ) : null}
      {isSpike && (
        <>
          <path
            d="M 85 207 L 145 207 L 190 207 L 217 207"
            stroke="#81966a"
            strokeWidth="2"
            strokeDasharray="4 5"
          />
          {[
            ["L", 105],
            ["R", 165],
            ["L", 207],
          ].map(([label, x]) => (
            <g key={label + String(x)}>
              <rect
                x={Number(x) - 9}
                y="229"
                width="19"
                height="10"
                rx="5"
                fill="#77995a"
              />
              <text x={Number(x)} y="254" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
        </>
      )}
      {!isSpike && !isBlock && (
        <ellipse
          cx={isSet ? 390 : 402}
          cy="217"
          rx="28"
          ry="7"
          fill="#dce9a6"
          stroke="#8d9e50"
          strokeDasharray="3 3"
        />
      )}
      {isBlock && (
        <>
          <circle cx="287" cy="68" r="18" fill="#e1bfa2" />
          <text x="287" y="73" textAnchor="middle" className="marker-text">
            A
          </text>
          <text x="360" y="47">
            ATTACKER
          </text>
          <g className="demo-partner">
            <circle
              cx="300"
              cy={step === 3 ? 116 : 182}
              r="20"
              fill="#c2dbfa"
            />
            <text
              x="300"
              y={step === 3 ? 121 : 187}
              textAnchor="middle"
              className="marker-text"
            >
              B
            </text>
          </g>
        </>
      )}
      {isSet && step === 3 && (
        <>
          <circle cx="395" cy="195" r="20" fill="#c2dbfa" />
          <text x="395" y="200" textAnchor="middle" className="marker-text">
            P
          </text>
          <text x="395" y="244" textAnchor="middle">
            PARTNER
          </text>
        </>
      )}
      <path
        className="demo-flight"
        d={demo.paths[step]}
        fill="none"
        stroke="#8c9f65"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <g className="demo-player" transform={`translate(${x} ${y})`}>
        <circle r="21" fill="#d8ed91" stroke="#4a6844" strokeWidth="2" />
        <text y="5" textAnchor="middle" className="marker-text">
          {isBlock ? "B" : isSet ? "S" : isSpike ? "H" : "S"}
        </text>
        {isBlock && step === 3 && (
          <path
            d="M -10 -21 V -36 M 10 -21 V -36"
            stroke="#4a6844"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
        <text y="41" textAnchor="middle">
          {isBlock
            ? "BLOCKER"
            : isSet
              ? "SETTER"
              : isSpike
                ? "HITTER"
                : "SERVER"}
        </text>
      </g>
      <circle
        className="demo-ball"
        cx={isSpike ? 320 : isBlock ? 355 : isSet ? 125 : 88}
        cy={isSpike ? 53 : isBlock ? 60 : isSet ? 132 : 167}
        r="8"
        fill="#fff"
        stroke="#647653"
        strokeWidth="2"
      />
    </svg>
  );
}
export default function DrillVisualization({
  skill,
  steps,
}: {
  skill: string;
  steps: string[];
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [replay, setReplay] = useState(0);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const playingRef = useRef(false);
  const demo = demos[skill] ?? demos.Serving;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches);
      if (media.matches) setPlaying(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!root.current) return;
    const el = root.current;
    const ball = el.querySelector(".demo-ball");
    const path = el.querySelector<SVGPathElement>(".demo-flight");
    if (!ball || !path) return;
    const context = gsap.context(() => {
      const length = path.getTotalLength();
      const progress = { value: 0 };
      const update = () => {
        const point = path.getPointAtLength(progress.value * length);
        gsap.set(ball, { attr: { cx: point.x, cy: point.y } });
      };
      update();
      const timeline = gsap.timeline({
        paused: true,
        onComplete: () => {
          if (playingRef.current) setStep((s) => (s + 1) % steps.length);
        },
      });
      if (reduced) {
        progress.value = 1;
        update();
      } else {
        timeline.to(progress, {
          value: 1,
          duration: 2.4,
          ease: "none",
          onUpdate: update,
        });
        if (skill === "Spiking" || skill === "Blocking") {
          const previous = demo.player[Math.max(0, step - 1)],
            current = demo.player[step];
          timeline.fromTo(
            ".demo-player",
            { attr: { transform: `translate(${previous[0]} ${previous[1]})` } },
            {
              attr: { transform: `translate(${current[0]} ${current[1]})` },
              duration: 1.1,
              ease: "power2.inOut",
            },
            0,
          );
        }
        timeline.to({}, { duration: 2.1 });
      }
      animation.current = timeline;
      if (playingRef.current && !reduced) timeline.play();
      else timeline.progress(1, true).pause();
    }, root);
    return () => {
      animation.current = null;
      context.revert();
    };
  }, [skill, step, replay, reduced, demo, steps.length]);
  useEffect(() => {
    playingRef.current = playing;
    if (playing && !reduced) {
      if (animation.current?.progress() === 1) animation.current.restart();
      else animation.current?.play();
    } else animation.current?.pause();
  }, [playing, reduced]);
  function choose(i: number) {
    playingRef.current = false;
    setPlaying(false);
    setStep(i);
    setReplay((r) => r + 1);
  }
  return (
    <div className="drill-walkthrough" ref={root}>
      <div className="demo-surface">
        <div className="demo-heading">
          <span>
            {skill === "Blocking" ? "FRONT VIEW" : "SIDE VIEW"} · MOVEMENT GUIDE
          </span>
          <span>
            {step + 1} / {steps.length}
          </span>
        </div>
        <DrillDiagram skill={skill} step={step} />
        <div className="demo-caption" aria-live="polite">
          <strong>{demo.titles[step]}</strong>
          <p>{demo.cues[step]}</p>
        </div>
      </div>
      <div className="demo-controls">
        <button
          className="button outline"
          aria-label="Previous drill step"
          onClick={() => choose((step + steps.length - 1) % steps.length)}
        >
          <ArrowLeft size={17} />
        </button>
        <button
          className="button dark"
          disabled={reduced}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
          {playing ? "Pause" : "Play demo"}
        </button>
        <button
          className="button outline"
          aria-label="Replay demonstration"
          onClick={() => {
            playingRef.current = !reduced;
            setStep(0);
            setReplay((r) => r + 1);
            setPlaying(!reduced);
          }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          className="button outline"
          aria-label="Next drill step"
          onClick={() => choose((step + 1) % steps.length)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
      {reduced && (
        <p className="demo-motion-note">
          Reduced motion is on. Use the arrows or steps to view each position.
        </p>
      )}
      <ol className="visual-drill-steps">
        {steps.map((text, i) => (
          <li key={text}>
            <button
              aria-current={i === step ? "step" : undefined}
              onClick={() => choose(i)}
            >
              <span>{i + 1}</span>
              <div>
                <strong>{demo.titles[i]}</strong>
                <p>{text}</p>
              </div>
            </button>
          </li>
        ))}
      </ol>
      <p className="demo-motion-note">
        Schematic movement guide; distances and timing are illustrative.{" "}
        <a
          href="https://usavolleyball.org/resources-for-athletes/volleyball-specific-skills/"
          target="_blank"
          rel="noreferrer"
        >
          More coaching guidance ↗
        </a>
      </p>
    </div>
  );
}
