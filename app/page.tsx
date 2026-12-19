"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { track } from "@/lib/analytics";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  LayoutDashboard,
  MapPin,
  Plus,
  RotateCcw,
  Trophy,
  Users,
  Volleyball,
  Zap,
  Play,
  Target,
  SlidersHorizontal,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  awardPoint,
  freshMatch,
  defaultRules,
  rulesSummary,
  targetFor,
  type Match,
  type MatchRules,
} from "./lib/match";
import MatchRulesDialog from "./match-rules";
import DrillVisualization, { DrillDiagram } from "./drill-visualization";
const Formation = lazy(() => import("./formation"));
type Fixture = {
  id: number;
  opponent: string;
  date: string;
  time: string;
  venue: string;
  home: boolean;
};
type Player = {
  id: number;
  name: string;
  role: string;
  number: number;
  points: number;
  aces: number;
  blocks: number;
};
const initialPlayers: Player[] = [
  {
    id: 1,
    name: "Alex Morgan",
    role: "Outside hitter",
    number: 7,
    points: 128,
    aces: 18,
    blocks: 12,
  },
  {
    id: 2,
    name: "Jamie Chen",
    role: "Setter",
    number: 3,
    points: 64,
    aces: 12,
    blocks: 8,
  },
  {
    id: 3,
    name: "Sam de Vries",
    role: "Middle blocker",
    number: 11,
    points: 96,
    aces: 9,
    blocks: 32,
  },
  {
    id: 4,
    name: "Noah Williams",
    role: "Opposite",
    number: 9,
    points: 112,
    aces: 15,
    blocks: 17,
  },
  {
    id: 5,
    name: "Riley Park",
    role: "Libero",
    number: 1,
    points: 18,
    aces: 0,
    blocks: 0,
  },
  {
    id: 6,
    name: "Jordan Silva",
    role: "Outside hitter",
    number: 5,
    points: 108,
    aces: 14,
    blocks: 15,
  },
  {
    id: 7,
    name: "Taylor Brooks",
    role: "Middle blocker",
    number: 12,
    points: 72,
    aces: 6,
    blocks: 21,
  },
  {
    id: 8,
    name: "Casey Janssen",
    role: "Setter",
    number: 8,
    points: 45,
    aces: 8,
    blocks: 5,
  },
];
const initialFixtures: Fixture[] = [
  {
    id: 1,
    opponent: "BF-Baddies",
    date: "2026-09-12",
    time: "19:30",
    venue: "Sporthallen Zuid · Court 2",
    home: true,
  },
  {
    id: 2,
    opponent: "East",
    date: "2026-09-16",
    time: "20:00",
    venue: "De Pijp Sports Centre",
    home: false,
  },
  {
    id: 3,
    opponent: "Ayesha :(",
    date: "2026-09-20",
    time: "14:00",
    venue: "Sporthallen Zuid · Court 1",
    home: true,
  },
];
const drills = [
  {
    id: 1,
    title: "Find your float serve",
    skill: "Serving",
    minutes: 15,
    level: "All levels",
    icon: Target,
    description: "Build a consistent toss and a serve that moves late.",
    steps: [
      "Warm up your shoulder and start three metres from the net.",
      "Toss the ball just above your extended hitting hand, slightly in front.",
      "Contact the centre with a firm, open palm. Keep the contact brief.",
      "Aim at zones 1, 6 and 5. Hit 10 serves per zone; count how many land in.",
    ],
    color: "lime",
  },
  {
    id: 2,
    title: "Set with intention",
    skill: "Setting",
    minutes: 12,
    level: "Beginner",
    icon: Volleyball,
    description: "Clean hands. Better footwork. A hittable ball every time.",
    steps: [
      "Stand one metre from a wall with hands above your forehead.",
      "Receive the ball softly with spread fingers, then extend your arms and legs.",
      "Complete three rounds of 20 wall sets.",
      "With a partner, move under the ball and set to a target at the right antenna.",
    ],
    color: "purple",
  },
  {
    id: 3,
    title: "Own the approach",
    skill: "Spiking",
    minutes: 20,
    level: "Intermediate",
    icon: Zap,
    description: "Connect your footwork, jump and contact timing.",
    steps: [
      "For a right-handed approach, walk left, right, left. Reverse for left-handed hitters.",
      "Make the last two steps quick and swing both arms behind you.",
      "Jump from both feet and reach high to contact in front of your hitting shoulder.",
      "Perform 10 shadow approaches, then 15 controlled hits with a partner. Land on both feet.",
    ],
    color: "orange",
  },
  {
    id: 4,
    title: "Close the block",
    skill: "Blocking",
    minutes: 15,
    level: "Intermediate",
    icon: Users,
    description: "Read the setter and take away the hitting lane.",
    steps: [
      "Start square to the net, feet shoulder-width apart and hands up.",
      "Follow the setter, then track the attacker’s shoulder.",
      "Shuffle to the hitting lane and jump vertically with both hands over the net.",
      "With a partner, practice 12 synchronized blocks without touching the net.",
    ],
    color: "blue",
  },
];
function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        // Hydrate browser-only storage after SSR without a hydration mismatch.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValue(JSON.parse(raw));
      }
    } catch {
      toast.error("Saved data could not be loaded.");
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        toast.error("Storage is full. Changes may not be saved.");
      }
  }, [value, key, ready]);
  return [value, setValue] as const;
}
function Badge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={`badge ${className}`}>{children}</span>;
}
function TeamMark({
  opponent = false,
  small = false,
}: {
  opponent?: boolean;
  small?: boolean;
}) {
  return (
    <span
      className={`team-mark ${opponent ? "opponent" : ""} ${small ? "small" : ""}`}
    >
      {opponent ? <Trophy /> : <Zap fill="currentColor" />}
    </span>
  );
}
export default function Home() {
  const [tab, setTab] = useState("overview");
  const main = useRef<HTMLDivElement>(null);
  const [fixtures, setFixtures] = useSaved("rally-fixtures", initialFixtures);
  const [players, setPlayers] = useSaved("rally-players", initialPlayers);
  const [lineup, setLineup] = useSaved<number[]>(
    "rally-lineup",
    [1, 2, 3, 4, 5, 6],
  );
  const [completed, setCompleted] = useSaved<number[]>("rally-training", []);
  const [match, setMatch] = useSaved<Match>("rally-match", freshMatch());
  const [undo, setUndo] = useSaved<Match[]>("rally-match-undo", []);
  const [fixtureOpen, setFixtureOpen] = useState(false);
  const [lineupOpen, setLineupOpen] = useState(false);
  const [activeDrill, setActiveDrill] = useState<
    (typeof drills)[number] | null
  >(null);
  const [activePlayer, setActivePlayer] = useState<Player | null>(null);
  const [filter, setFilter] = useState("All skills");
  const [resetOpen, setResetOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [nextRules, setNextRules] = useSaved<MatchRules>(
    "rally-match-rules",
    defaultRules,
  );
  const activeRules = match.rules ?? defaultRules;
  const matchInProgress =
    match.points.some((p) => p > 0) || match.history.length > 0;

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(
          ".reveal",
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.065,
            ease: "power3.out",
            clearProps: "all",
          },
        );
      },
      main,
    );
    return () => mm.revert();
  }, [tab]);
  function point(team: 0 | 1) {
    if (match.winner !== null) return;
    setUndo([...undo, match]);
    const next = awardPoint(match, team);
    setMatch(next);
    track("score_point", { team: team === 0 ? "home" : "away" });
    if (next.winner !== null)
      track("match_complete", { sets: next.history.length, won: next.winner === 0 });
    else if (next.history.length > match.history.length)
      track("set_complete", { set: next.history.length });
    if (next.history.length > match.history.length)
      toast.success(
        next.winner !== null
          ? "Match complete!"
          : "Set complete! Next set is ready.",
      );
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(
        `.score-${team}`,
        { scale: 1.2 },
        { scale: 1, duration: 0.4, ease: "back.out(3)" },
      );
  }
  const sorted = [...fixtures].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
  );
  const next = sorted[0];
  const totalPoints = players.reduce((s, p) => s + p.points, 0);
  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "fixtures", label: "Fixtures", icon: CalendarDays },
    { id: "team", label: "My team", icon: Users },
    { id: "stats", label: "Statistics", icon: ChartNoAxesCombined },
    { id: "training", label: "Training", icon: Zap },
  ];
  function fixtureRow(f: Fixture) {
    const date = new Date(f.date + "T12:00:00");
    return (
      <div className="fixture-row" key={f.id}>
        <div className="date-tile">
          <span>{date.toLocaleDateString("en", { month: "short" })}</span>
          <strong>{date.getDate()}</strong>
        </div>
        <div className="fixture-info">
          <strong>
            Islamabadies <span>vs</span> {f.opponent}
          </strong>
          <p>
            {f.time} <span>·</span> {f.venue}
          </p>
        </div>
        <Badge className={f.home ? "home" : "away"}>
          {f.home ? "Home" : "Away"}
        </Badge>
        <button
          className="icon-button"
          aria-label={`Edit lineup for ${f.opponent}`}
          onClick={() => setLineupOpen(true)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    );
  }
  return (
    <div className="app-shell" ref={main}>
      <Toaster position="top-center" />
      <Tabs
        value={tab}
        onValueChange={(t) => {
          setTab(t);
          track("tab_view", { tab: t });
        }}
        className="app-tabs"
      >
        <header className="topbar">
          <Link className="brand" href="/" aria-label="Metanoia by Sheru home">
            <Volleyball />
            <span className="brand-lockup">
              <span className="brand-name">
                metanoia<span className="brand-dot">.</span>
              </span>
              <span className="brand-byline">by Sheru</span>
            </span>
          </Link>
          <TabsList className="desktop-nav" variant="line">
            {nav.map((n) => (
              <TabsTrigger key={n.id} value={n.id}>
                <n.icon size={17} />
                {n.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="team-account">
            <span className="account-avatar">TV</span>
            <div>
              <strong>Islamabadies</strong>
              <span>Team workspace</span>
            </div>
            <Badge>2026 / 27</Badge>
          </div>
        </header>
        <div className="workspace">
          <div className="page-heading reveal">
            <div>
              <div className="eyebrow">
                THUNDER VOLLEYBALL CLUB <span>/</span> SEASON 2026–27
              </div>
              <h1>
                {tab === "overview"
                  ? "Every point. Together."
                  : tab === "fixtures"
                    ? "Your next chapter."
                    : tab === "team"
                      ? "One team. All in."
                      : tab === "stats"
                        ? "Progress you can see."
                        : tab === "training"
                          ? "Better with every rep."
                          : "Make every point count."}
              </h1>
              <p>
                {tab === "overview"
                  ? "Your team, your game. Let’s keep the momentum going."
                  : tab === "fixtures"
                    ? "The schedule, the squad, and everything before first serve."
                    : tab === "team"
                      ? "Meet your roster and build your starting six."
                      : tab === "stats"
                        ? "Track individual performance across your team."
                        : tab === "training"
                          ? "Small improvements. A stronger game."
                          : "Tap to score. Stay in the game."}
              </p>
            </div>
            <button className="button dark" onClick={() => setTab("score")}>
              <span className="live-dot" />
              Match center
              <ArrowUpRight size={17} />
            </button>
          </div>
          <TabsContent value="overview">
            <div className="overview-grid">
              <section className="next-match reveal">
                <div className="card-top">
                  <Badge className="lime-badge">UP NEXT</Badge>
                  <span>Regional League · Matchday 09</span>
                </div>
                <div className="match-teams">
                  <div>
                    <TeamMark />
                    <h2>Islamabadies</h2>
                    <span>HOME TEAM</span>
                  </div>
                  <div className="versus">
                    VS<span>BEST OF {nextRules.setsToWin * 2 - 1}</span>
                  </div>
                  <div>
                    <TeamMark opponent />
                    <h2>{next?.opponent ?? "No opponent"}</h2>
                    <span>AWAY TEAM</span>
                  </div>
                </div>
                <div className="match-bottom">
                  <div>
                    <span>
                      <CalendarDays size={15} />
                      {next
                        ? new Date(next.date + "T12:00:00").toLocaleDateString(
                            "en",
                            {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            },
                          )
                        : "Add a fixture"}
                      <i /> {next?.time}
                    </span>
                    <span>
                      <MapPin size={15} />
                      {next?.venue}
                    </span>
                  </div>
                  <button
                    className="button lime"
                    onClick={() => setLineupOpen(true)}
                  >
                    Set lineup
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              </section>
              <section className="momentum reveal">
                <div className="card-top">
                  <span className="eyebrow">THE SEASON SO FAR</span>
                  <Trophy size={20} />
                </div>
                <h2>
                  A little grit.
                  <br />A lot of growth.
                </h2>
                <div className="season-number">
                  08<span>matches played</span>
                </div>
                <div className="season-form">
                  <span>RECENT FORM</span>
                  <div>
                    {["W", "W", "L", "W", "W"].map((v, i) => (
                      <span className={v === "W" ? "win" : "loss"} key={i}>
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="momentum-footer">
                  <span>6 wins · 2 losses</span>
                  <Badge>Sample season</Badge>
                </div>
              </section>
            </div>
            <div className="metrics reveal">
              {[
                {
                  label: "Win rate",
                  value: "75",
                  unit: "%",
                  icon: Trophy,
                  detail: "6 of 8 matches",
                  bars: [25, 40, 31, 50, 42, 64, 75],
                },
                {
                  label: "Team points",
                  value: totalPoints,
                  unit: "",
                  icon: Target,
                  detail: "Across your roster",
                  bars: [20, 35, 32, 47, 40, 63, 72],
                },
                {
                  label: "Service aces",
                  value: players.reduce((s, p) => s + p.aces, 0),
                  unit: "",
                  icon: Zap,
                  detail: "Making first contact count",
                  bars: [20, 17, 35, 27, 48, 45, 68],
                },
                {
                  label: "Training completed",
                  value: completed.length,
                  unit: " / 4",
                  icon: Flame,
                  detail: completed.length
                    ? "Keep the momentum going"
                    : "Your next rep starts here",
                  bars: [14, 25, 20, 36, 32, 48, 60],
                },
              ].map((m) => (
                <div className="metric" key={m.label}>
                  <div className="metric-label">
                    {m.label}
                    <m.icon size={17} />
                  </div>
                  <div className="metric-body">
                    <strong>
                      {m.value}
                      <span>{m.unit}</span>
                    </strong>
                    <div className="spark-bars" aria-hidden="true">
                      {m.bars.map((h, i) => (
                        <i style={{ height: h * 0.55 }} key={i} />
                      ))}
                    </div>
                  </div>
                  <p>{m.detail}</p>
                </div>
              ))}
            </div>
            <div className="lower-grid">
              <section className="panel reveal">
                <div className="section-heading">
                  <h2>
                    On the calendar <span>{fixtures.length}</span>
                  </h2>
                  <button
                    className="text-button"
                    onClick={() => setTab("fixtures")}
                  >
                    All fixtures
                    <ArrowRight size={16} />
                  </button>
                </div>
                {sorted.slice(0, 3).map(fixtureRow)}
              </section>
              <section className="panel train-preview reveal">
                <div className="section-heading">
                  <h2>A little better, every day.</h2>
                  <Zap size={19} />
                </div>
                <div className="drill-mini">
                  <div className="drill-icon">
                    <Target size={38} />
                  </div>
                  <div>
                    <Badge>Serving</Badge>
                    <h3>Find your float serve</h3>
                    <p>
                      15 min <span>·</span> All levels
                    </p>
                  </div>
                </div>
                <button
                  className="button outline full"
                  onClick={() => setActiveDrill(drills[0])}
                >
                  <Play size={15} />
                  Start this drill
                  <ArrowUpRight size={17} />
                </button>
              </section>
            </div>
            <div className="bottom-note reveal">
              <span>
                <span className="tiny-dot" />
                Good teams show up. Great teams show up together.
              </span>
              <span>Demo workspace · Saved on this device</span>
            </div>
          </TabsContent>
          <TabsContent value="fixtures">
            <section className="panel reveal">
              <div className="section-heading">
                <h2>Upcoming fixtures</h2>
                <button
                  className="button dark"
                  onClick={() => setFixtureOpen(true)}
                >
                  <Plus size={17} />
                  Add fixture
                </button>
              </div>
              {sorted.map(fixtureRow)}
            </section>
            <Suspense
              fallback={
                <div className="panel court-canvas">Loading formation…</div>
              }
            >
              <Formation />
            </Suspense>
          </TabsContent>
          <TabsContent value="team">
            <div className="section-heading reveal">
              <h2>
                The roster <span>{players.length} players</span>
              </h2>
              <button
                className="button dark"
                onClick={() => setLineupOpen(true)}
              >
                Edit starting six
                <ArrowUpRight size={17} />
              </button>
            </div>
            <div className="player-grid">
              {players.map((p, i) => (
                <button
                  className="player-card reveal"
                  key={p.id}
                  onClick={() => setActivePlayer(p)}
                >
                  <div className="player-card-top">
                    <span className={`player-avatar tone-${i % 4}`}>
                      {p.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                    <span className="jersey">
                      {String(p.number).padStart(2, "0")}
                    </span>
                  </div>
                  <h2>{p.name}</h2>
                  <p>{p.role}</p>
                  <div className="player-card-bottom">
                    <Badge className={lineup.includes(p.id) ? "home" : ""}>
                      {lineup.includes(p.id) ? "Starting six" : "Bench"}
                    </Badge>
                    <span>
                      {p.points} pts <ArrowUpRight size={15} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="stats">
            <div className="stats-layout">
              <section className="panel reveal">
                <div className="section-heading">
                  <h2>Player performance</h2>
                  <Badge>Season totals</Badge>
                </div>
                <p className="muted">
                  Select a player to record points, aces, and blocks.
                </p>
                <div className="stats-table">
                  <div className="stat-row table-head">
                    <span>PLAYER</span>
                    <span>POINTS</span>
                    <span>ACES</span>
                    <span>BLOCKS</span>
                  </div>
                  {[...players]
                    .sort((a, b) => b.points - a.points)
                    .map((p, i) => (
                      <button
                        className="stat-row"
                        key={p.id}
                        onClick={() => setActivePlayer(p)}
                      >
                        <span>
                          <i>{i + 1}</i>
                          <strong>{p.name}</strong>
                        </span>
                        <strong>{p.points}</strong>
                        <span>{p.aces}</span>
                        <span>{p.blocks}</span>
                      </button>
                    ))}
                </div>
              </section>
              <section className="panel reveal">
                <div className="section-heading">
                  <h2>Team contribution</h2>
                  <Target size={18} />
                </div>
                {[...players]
                  .sort((a, b) => b.points - a.points)
                  .slice(0, 5)
                  .map((p) => (
                    <div className="contribution" key={p.id}>
                      <div>
                        <span>{p.name}</span>
                        <strong>
                          {Math.round(
                            (p.points / Math.max(1, totalPoints)) * 100,
                          )}
                          %
                        </strong>
                      </div>
                      <Progress
                        value={
                          (p.points /
                            Math.max(1, ...players.map((p) => p.points))) *
                          100
                        }
                      />
                    </div>
                  ))}
                <p className="muted">
                  Share of the team’s {totalPoints} recorded points.
                </p>
              </section>
            </div>
          </TabsContent>
          <TabsContent value="training">
            <div className="training-toolbar reveal">
              <div className="filter-list">
                {[
                  "All skills",
                  "Serving",
                  "Setting",
                  "Spiking",
                  "Blocking",
                ].map((f) => (
                  <button
                    aria-pressed={filter === f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => setFilter(f)}
                    key={f}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <span>{completed.length} of 4 drills completed</span>
            </div>
            <div className="drill-grid">
              {drills
                .filter((d) => filter === "All skills" || d.skill === filter)
                .map((d) => (
                  <button
                    className="drill-card reveal"
                    key={d.id}
                    onClick={() => setActiveDrill(d)}
                  >
                    <div className={`drill-art ${d.color}`}>
                      <DrillDiagram skill={d.skill} preview />
                      <span className="drill-number">0{d.id}</span>
                      {completed.includes(d.id) && (
                        <Badge>
                          <Check size={14} />
                          Completed
                        </Badge>
                      )}
                    </div>
                    <div className="drill-content">
                      <Badge>{d.skill}</Badge>
                      <h2>{d.title}</h2>
                      <p>{d.description}</p>
                      <div>
                        <span>
                          <Clock3 size={14} />
                          {d.minutes} min · {d.level}
                        </span>
                        <ArrowUpRight size={20} />
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </TabsContent>
          <TabsContent value="score">
            <section className="scoreboard reveal">
              <div className="card-top">
                <Badge className="lime-badge">
                  {match.winner !== null
                    ? "MATCH COMPLETE"
                    : "LIVE SCOREKEEPER"}
                </Badge>
                <span>
                  Set{" "}
                  {Math.min(
                    activeRules.setsToWin * 2 - 1,
                    match.history.length + 1,
                  )}{" "}
                  · Best of {activeRules.setsToWin * 2 - 1}
                </span>
              </div>
              <div className="score-rules-bar">
                <span>
                  Playing to {targetFor(match)} · Win by {activeRules.winBy}
                  {activeRules.pointCap !== null
                    ? ` · Cap ${activeRules.pointCap}`
                    : ""}
                </span>
                <button
                  className="text-button"
                  onClick={() => setRulesOpen(true)}
                >
                  <SlidersHorizontal size={16} />
                  Match rules
                </button>
              </div>
              <div className="score-teams">
                {[0, 1].map((team) => (
                  <div key={team}>
                    <TeamMark opponent={team === 1} />
                    <h2>
                      {team === 0
                        ? "Islamabadies"
                        : (next?.opponent ?? "Visitors")}
                    </h2>
                    <div className={`big-score score-${team}`}>
                      {match.winner !== null
                        ? match.history.at(-1)?.[team]
                        : match.points[team]}
                    </div>
                    <p>{match.sets[team]} sets won</p>
                    <button
                      className="button lime"
                      disabled={match.winner !== null}
                      onClick={() => point(team as 0 | 1)}
                    >
                      <Plus size={20} />
                      Point
                    </button>
                  </div>
                ))}
              </div>
              {match.winner !== null && (
                <h2 className="winner">
                  <Trophy />
                  {match.winner === 0
                    ? "Islamabadies"
                    : (next?.opponent ?? "Visitors")}{" "}
                  wins {Math.max(...match.sets)}–{Math.min(...match.sets)}!
                </h2>
              )}
              <div className="score-controls">
                <button
                  className="button outline"
                  disabled={!undo.length}
                  onClick={() => {
                    setMatch(undo[undo.length - 1]);
                    setUndo(undo.slice(0, -1));
                    track("score_undo");
                  }}
                >
                  <RotateCcw size={16} />
                  Undo point
                </button>
                <button
                  className="text-button"
                  onClick={() => setResetOpen(true)}
                >
                  New match
                </button>
              </div>
              {match.history.length > 0 && (
                <div className="set-history">
                  {match.history.map((s, i) => (
                    <span key={i}>
                      SET {i + 1}
                      <strong>
                        {s[0]} – {s[1]}
                      </strong>
                    </span>
                  ))}
                </div>
              )}
            </section>
            <p className="scoring-note">
              {rulesSummary(activeRules)}. Scores save on this device.
            </p>
            {matchInProgress &&
              JSON.stringify(activeRules) !== JSON.stringify(nextRules) && (
                <p className="pending-rules" role="status">
                  Next match: {rulesSummary(nextRules)}. Choose “New match” to
                  use these rules.
                </p>
              )}
          </TabsContent>
        </div>
        <TabsList className="mobile-nav">
          {nav.map((n) => (
            <TabsTrigger key={n.id} value={n.id}>
              <n.icon size={21} />
              <span>{n.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <footer className="site-footer">
        <span>
          <strong>Metanoia</strong> <span className="brand-dot">.</span> by
          Sheru
        </span>
        <span>Rally volleyball workspace</span>
      </footer>
      <Dialog open={fixtureOpen} onOpenChange={setFixtureOpen}>
        <DialogContent>
          <DialogTitle>Add a fixture</DialogTitle>
          <DialogDescription>
            Plan the next match for Islamabadies.
          </DialogDescription>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFixtures([
                ...fixtures,
                {
                  id: Date.now(),
                  opponent: String(fd.get("opponent")).trim(),
                  date: String(fd.get("date")),
                  time: String(fd.get("time")),
                  venue: String(fd.get("venue")).trim(),
                  home: fd.get("home") === "on",
                },
              ]);
              setFixtureOpen(false);
              track("fixture_add");
              toast.success("Fixture added to your calendar.");
            }}
          >
            <label>
              Opponent
              <input
                name="opponent"
                required
                maxLength={50}
                placeholder="Team name"
              />
            </label>
            <div className="form-row">
              <label>
                Date
                <input
                  type="date"
                  name="date"
                  required
                  defaultValue="2026-09-23"
                />
              </label>
              <label>
                First serve
                <input type="time" name="time" required defaultValue="19:30" />
              </label>
            </div>
            <label>
              Venue
              <input
                name="venue"
                required
                placeholder="Sports hall and court"
                maxLength={100}
              />
            </label>
            <label className="checkbox-label">
              <Checkbox name="home" defaultChecked />
              Home match
            </label>
            <button className="button dark full" type="submit">
              Add fixture
              <Plus size={16} />
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={lineupOpen} onOpenChange={setLineupOpen}>
        <DialogContent>
          <DialogTitle>Your starting six</DialogTitle>
          <DialogDescription>
            Select six players. Changes save automatically on this device.
          </DialogDescription>
          <div className="lineup-list">
            {players.map((p) => (
              <button
                aria-pressed={lineup.includes(p.id)}
                key={p.id}
                onClick={() => {
                  if (lineup.includes(p.id))
                    setLineup(lineup.filter((id) => id !== p.id));
                  else if (lineup.length < 6) setLineup([...lineup, p.id]);
                  else toast("Remove a player before adding another.");
                }}
              >
                <span className="number-tag">{p.number}</span>
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.role}</small>
                </span>
                <span
                  className={`check-box ${lineup.includes(p.id) ? "checked" : ""}`}
                >
                  {lineup.includes(p.id) && <Check size={15} />}
                </span>
              </button>
            ))}
          </div>
          <button
            className="button dark full"
            disabled={lineup.length !== 6}
            onClick={() => {
              setLineupOpen(false);
              track("lineup_confirm");
              toast.success("Starting six is ready.");
            }}
          >
            Confirm lineup · {lineup.length} / 6
          </button>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!activeDrill}
        onOpenChange={(open) => {
          if (!open) setActiveDrill(null);
        }}
      >
        <DialogContent className="drill-dialog">
          {activeDrill && (
            <>
              <Badge>
                {activeDrill.skill} · {activeDrill.minutes} min
              </Badge>
              <DialogTitle>{activeDrill.title}</DialogTitle>
              <DialogDescription>{activeDrill.description}</DialogDescription>
              <DrillVisualization
                key={activeDrill.id}
                skill={activeDrill.skill}
                steps={activeDrill.steps}
              />
              <button
                className="button dark full"
                onClick={() => {
                  if (!completed.includes(activeDrill.id))
                    setCompleted([...completed, activeDrill.id]);
                  track("drill_complete", {
                    drill: activeDrill.id,
                    skill: activeDrill.skill,
                    repeat: completed.includes(activeDrill.id),
                  });
                  setActiveDrill(null);
                  toast.success("Drill completed. One rep closer.");
                }}
              >
                <Check size={17} />
                {completed.includes(activeDrill.id)
                  ? "Complete again"
                  : "Mark completed"}
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!activePlayer}
        onOpenChange={(open) => {
          if (!open) setActivePlayer(null);
        }}
      >
        <DialogContent>
          {activePlayer && (
            <>
              <DialogTitle>{activePlayer.name}</DialogTitle>
              <DialogDescription>
                #{activePlayer.number} · {activePlayer.role}. Update season
                totals after a match.
              </DialogDescription>
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  setPlayers(
                    players.map((p) =>
                      p.id === activePlayer.id
                        ? {
                            ...p,
                            points: Number(fd.get("points")),
                            aces: Number(fd.get("aces")),
                            blocks: Number(fd.get("blocks")),
                          }
                        : p,
                    ),
                  );
                  setActivePlayer(null);
                  toast.success("Player statistics updated.");
                }}
              >
                {(["points", "aces", "blocks"] as const).map((k) => (
                  <label key={k} className="capitalize">
                    {k}
                    <input
                      name={k}
                      type="number"
                      min="0"
                      max="99999"
                      step="1"
                      required
                      defaultValue={activePlayer[k]}
                    />
                  </label>
                ))}
                <button className="button dark full">
                  Save statistics
                  <Check size={17} />
                </button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
      {rulesOpen && (
        <MatchRulesDialog
          rules={matchInProgress ? nextRules : activeRules}
          inProgress={matchInProgress}
          onClose={() => setRulesOpen(false)}
          onSave={(rules) => {
            setNextRules(rules);
            if (!matchInProgress) {
              setMatch(freshMatch(rules));
              setUndo([]);
            }
            toast.success(
              matchInProgress
                ? "Rules saved for your next match."
                : "Match rules updated.",
            );
          }}
        />
      )}
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Start a new match?</AlertDialogTitle>
          <AlertDialogDescription>
            This clears the current score and point history. New rules:{" "}
            {rulesSummary(nextRules)}.
          </AlertDialogDescription>
          <AlertDialogCancel>Keep current match</AlertDialogCancel>
          <AlertDialogAction
            className="button dark"
            onClick={() => {
              setMatch(freshMatch(nextRules));
              setUndo([]);
              track("match_new");
            }}
          >
            Start new match
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
