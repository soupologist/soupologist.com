import { getCollection, type CollectionEntry } from "astro:content";

export type Day = CollectionEntry<"ejercicio">["data"];

// what colour a day gets on the grid. checked top to bottom, first match
// wins, so a gym + basketball day is "gym + basketball" and not just "gym".
// greens get brighter the closer a day is to the ideal (morning set, gym
// and basketball); other sports get their own colour.
// `active` is whether the day counts as showing up (streaks, consistency)
export const categories = [
  {
    key: "ideal",
    label: "morning + gym + basketball",
    colour: "#39ff14",
    active: true,
    match: (d: Day) => !!d.morning && !!d.gym && !!d.basketball,
  },
  {
    key: "gym-ball",
    label: "gym + basketball",
    colour: "#24b00c",
    active: true,
    match: (d: Day) => !!d.gym && !!d.basketball,
  },
  {
    key: "badminton",
    label: "badminton",
    colour: "#4cc9f0",
    active: true,
    match: (d: Day) => !!d.badminton,
  },
  {
    key: "pickleball",
    label: "pickleball",
    colour: "#ff5fa2",
    active: true,
    match: (d: Day) => !!d.pickleball,
  },
  {
    key: "gym",
    label: "gym",
    colour: "#167307",
    active: true,
    match: (d: Day) => !!d.gym,
  },
  {
    key: "basketball",
    label: "basketball",
    colour: "#ff7a1a",
    active: true,
    match: (d: Day) => !!d.basketball,
  },
  {
    key: "morning",
    label: "morning set",
    colour: "#0e4205",
    active: true,
    match: (d: Day) => !!d.morning,
  },
  {
    key: "busy",
    label: "busy",
    colour: "#5c5a54",
    active: false,
    match: (d: Day) => d.busy !== undefined,
  },
  {
    key: "rest",
    label: "rest",
    colour: "#33322e",
    active: false,
    match: (d: Day) => d.rest !== undefined,
  },
] as const;

export type Category = (typeof categories)[number];

export const categoryOf = (day: Day | undefined): Category | undefined =>
  day ? categories.find((c) => c.match(day)) : undefined;

// --- dates, as "YYYY-MM-DD" strings so there's no timezone drift ---------

const DAY_MS = 24 * 60 * 60 * 1000;
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) =>
  toIso(new Date(toDate(iso).getTime() + n * DAY_MS));
// 0 = monday … 6 = sunday
export const weekday = (iso: string) => (toDate(iso).getUTCDay() + 6) % 7;

// "today" is whenever the site was built, in india
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export const shortDate = (iso: string) =>
  toDate(iso)
    .toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    })
    .toLowerCase();

// -------------------------------------------------------------------------

export async function getLog() {
  const entries = await getCollection("ejercicio");
  const days = new Map(entries.map((e) => [e.id, e.data]));
  const sorted = [...days.keys()].sort();
  const end = today();
  const start = sorted[0] ?? end;

  // every date from the first logged day up to today, gaps included
  const range: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) range.push(d);

  const isActive = (iso: string) => !!categoryOf(days.get(iso))?.active;

  return {
    days,
    range,
    start,
    end,
    consistency: consistency(range, isActive, end),
    streaks: streaks(range, isActive),
    exercises: exerciseStats(days, end),
    sports: sportStats(days, end),
  };
}

function consistency(
  range: string[],
  isActive: (iso: string) => boolean,
  end: string,
) {
  const count = (dates: string[]) => ({
    active: dates.filter(isActive).length,
    total: dates.length,
  });
  const from30 = addDays(end, -29);
  const from7 = addDays(end, -6);
  return {
    all: count(range),
    last30: count(range.filter((d) => d >= from30)),
    last7: count(range.filter((d) => d >= from7)),
  };
}

// today not being logged yet doesn't break the streak — it just isn't
// counted until it is
function streaks(range: string[], isActive: (iso: string) => boolean) {
  let longest = 0;
  let run = 0;
  for (const d of range) {
    run = isActive(d) ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  const back = [...range].reverse();
  if (back.length && !isActive(back[0])) back.shift();
  for (const d of back) {
    if (!isActive(d)) break;
    current++;
  }
  return { current, longest };
}

export type Session = { date: string; sets: number[]; total: number };

const average = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : undefined;

// gym and morning sets both count — an exercise is an exercise
function exerciseStats(days: Map<string, Day>, end: string) {
  const byName = new Map<string, Session[]>();
  for (const [date, day] of [...days].sort(([a], [b]) => a.localeCompare(b))) {
    for (const workout of [day.gym, day.morning]) {
      for (const [name, sets] of Object.entries(workout ?? {})) {
        const sessions = byName.get(name) ?? [];
        sessions.push({ date, sets, total: sets.reduce((a, b) => a + b, 0) });
        byName.set(name, sessions);
      }
    }
  }

  const from30 = addDays(end, -29);
  const from7 = addDays(end, -6);
  const summarise =(sessions: Session[]) => {
    if (!sessions.length) return undefined;
    const bestSet = sessions.reduce((best, s) =>
      Math.max(...s.sets) > Math.max(...best.sets) ? s : best,
    );
    const bestTotal = sessions.reduce((best, s) =>
      s.total > best.total ? s : best,
    );
    return {
      sessions: sessions.length,
      bestSet: { reps: Math.max(...bestSet.sets), date: bestSet.date },
      bestTotal: { reps: bestTotal.total, date: bestTotal.date },
      avgTotal: average(sessions.map((s) => s.total))!,
      avgSet: average(sessions.flatMap((s) => s.sets))!,
    };
  };

  return [...byName]
    .map(([name, sessions]) => ({
      name,
      last: sessions.at(-1)!,
      all: summarise(sessions)!,
      recent: summarise(sessions.filter((s) => s.date >= from30)),
      week: summarise(sessions.filter((s) => s.date >= from7)),
    }))
    .sort((a, b) => b.all.sessions - a.all.sessions);
}

function sportStats(days: Map<string, Day>, end: string) {
  const from30 = addDays(end, -29);
  return (["basketball", "badminton", "pickleball"] as const)
    .map((sport) => {
      const played = [...days]
        .filter(([, day]) => day[sport])
        .map(([date, day]) => ({ date, minutes: day[sport]!.minutes }));
      const minutes = played.flatMap((p) => p.minutes ?? []);
      return {
        sport,
        sessions: played.length,
        last30: played.filter((p) => p.date >= from30).length,
        hours: minutes.reduce((a, b) => a + b, 0) / 60,
        avgMinutes: average(minutes),
      };
    })
    .filter((s) => s.sessions > 0);
}
