import type { IconName } from "./icons.ts";

export type Fixture = {
  id: number;
  opponent: string;
  date: string;
  time: string;
  venue: string;
  home: boolean;
};

export type Player = {
  id: number;
  name: string;
  role: string;
  number: number;
  points: number;
  aces: number;
  blocks: number;
};

export type Skill = "Serving" | "Setting" | "Spiking" | "Blocking";

export type Drill = {
  id: number;
  title: string;
  skill: Skill;
  minutes: number;
  level: string;
  description: string;
  steps: string[];
  color: "lime" | "purple" | "orange" | "blue";
};

export type TabId = "overview" | "fixtures" | "team" | "stats" | "training" | "score";

export const TEAM = "Islamabadies";

export const navItems: { id: TabId; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "layoutDashboard" },
  { id: "fixtures", label: "Fixtures", icon: "calendarDays" },
  { id: "team", label: "My team", icon: "users" },
  { id: "stats", label: "Statistics", icon: "chartNoAxesCombined" },
  { id: "training", label: "Training", icon: "zap" },
];

export const headings: Record<TabId, { title: string; text: string }> = {
  overview: {
    title: "Every point. Together.",
    text: "Your team, your game. Let’s keep the momentum going.",
  },
  fixtures: {
    title: "Your next chapter.",
    text: "The schedule, the squad, and everything before first serve.",
  },
  team: { title: "One team. All in.", text: "Meet your roster and build your starting six." },
  stats: {
    title: "Progress you can see.",
    text: "Track individual performance across your team.",
  },
  training: { title: "Better with every rep.", text: "Small improvements. A stronger game." },
  score: { title: "Make every point count.", text: "Tap to score. Stay in the game." },
};

export const initialPlayers: Player[] = [
  { id: 1, name: "Alex Morgan", role: "Outside hitter", number: 7, points: 128, aces: 18, blocks: 12 },
  { id: 2, name: "Jamie Chen", role: "Setter", number: 3, points: 64, aces: 12, blocks: 8 },
  { id: 3, name: "Sam de Vries", role: "Middle blocker", number: 11, points: 96, aces: 9, blocks: 32 },
  { id: 4, name: "Noah Williams", role: "Opposite", number: 9, points: 112, aces: 15, blocks: 17 },
  { id: 5, name: "Riley Park", role: "Libero", number: 1, points: 18, aces: 0, blocks: 0 },
  { id: 6, name: "Jordan Silva", role: "Outside hitter", number: 5, points: 108, aces: 14, blocks: 15 },
  { id: 7, name: "Taylor Brooks", role: "Middle blocker", number: 12, points: 72, aces: 6, blocks: 21 },
  { id: 8, name: "Casey Janssen", role: "Setter", number: 8, points: 45, aces: 8, blocks: 5 },
];

export const initialFixtures: Fixture[] = [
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

export const drills: Drill[] = [
  {
    id: 1,
    title: "Find your float serve",
    skill: "Serving",
    minutes: 15,
    level: "All levels",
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
