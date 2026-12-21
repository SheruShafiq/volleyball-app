import { type Scope } from "./dom.ts";
import {
  initialFixtures,
  initialPlayers,
  type Fixture,
  type Player,
  type TabId,
} from "./data.ts";
import { defaultRules, freshMatch, type Match, type MatchRules } from "./lib/match.ts";
import { toast } from "./ui/toast.ts";

/** A value that tells its watchers when it changes. */
export class Cell<T> {
  #value: T;
  #watchers = new Set<() => void>();
  constructor(value: T) {
    this.#value = value;
  }
  get(): T {
    return this.#value;
  }
  set(value: T) {
    if (Object.is(value, this.#value)) return;
    this.#value = value;
    for (const watcher of [...this.#watchers]) watcher();
  }
  watch(watcher: () => void): () => void {
    this.#watchers.add(watcher);
    return () => this.#watchers.delete(watcher);
  }
}

/** Runs `update` now and whenever one of the cells changes, until the scope is disposed. */
export function watch(scope: Scope, cells: Pick<Cell<unknown>, "watch">[], update: () => void) {
  for (const cell of cells) scope.add(cell.watch(update));
  update();
}

/** A cell kept in localStorage. The keys and shapes are shared with the earlier React version. */
function saved<T>(key: string, initial: T, isValid: (value: unknown) => value is T): Cell<T> {
  let value = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!isValid(parsed)) throw new TypeError(`Unexpected data in ${key}`);
      value = parsed;
    }
  } catch {
    toast.error("Saved data could not be loaded.");
  }
  const cell = new Cell(value);
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(cell.get()));
    } catch {
      toast.error("Storage is full. Changes may not be saved.");
    }
  };
  save();
  cell.watch(save);
  return cell;
}

// Only checks what the screens can't do without, so older data still loads.
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isList =
  <T>(isItem: (v: unknown) => v is T) =>
  (v: unknown): v is T[] =>
    Array.isArray(v) && v.every(isItem);
const isNumber = (v: unknown): v is number => typeof v === "number";
const isFixture = (v: unknown): v is Fixture =>
  isObject(v) && typeof v.opponent === "string" && typeof v.date === "string";
const isPlayer = (v: unknown): v is Player =>
  isObject(v) && isNumber(v.id) && typeof v.name === "string";
const isRules = (v: unknown): v is MatchRules =>
  isObject(v) && isNumber(v.pointsToWin) && isNumber(v.setsToWin);
const isMatch = (v: unknown): v is Match =>
  isObject(v) && Array.isArray(v.points) && Array.isArray(v.sets) && Array.isArray(v.history);

export const currentTab = new Cell<TabId>("overview");
export const fixtures = saved("rally-fixtures", initialFixtures, isList(isFixture));
export const players = saved("rally-players", initialPlayers, isList(isPlayer));
export const lineup = saved("rally-lineup", [1, 2, 3, 4, 5, 6], isList(isNumber));
export const completed = saved("rally-training", [], isList(isNumber));
export const match = saved("rally-match", freshMatch(), isMatch);
export const undo = saved("rally-match-undo", [], isList(isMatch));
export const nextRules = saved("rally-match-rules", defaultRules, isRules);

export const sortedFixtures = () =>
  [...fixtures.get()].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
  );
export const nextFixture = (): Fixture | undefined => sortedFixtures()[0];
export const activeRules = () => match.get().rules ?? defaultRules;
export const matchInProgress = () =>
  match.get().points.some((p) => p > 0) || match.get().history.length > 0;
export const totalPoints = () => players.get().reduce((sum, p) => sum + p.points, 0);
export const playersByPoints = () => [...players.get()].sort((a, b) => b.points - a.points);
