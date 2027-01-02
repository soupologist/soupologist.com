import { defineCollection, z } from "astro:content";
import { file, glob } from "astro/loaders";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { teamCodes } from "./lib/matchday";
import { cityKeys } from "./lib/socials";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    // drafts show up in `npm run dev` but never in the built site
    draft: z.boolean().default(false),
  }),
});

// isl matchday posters at /matchday-art — one list in
// content/matchday-art/posters.yaml with the images next to it (the format is
// at the top of that file). entries are keyed by their image name, so no ids
// to write; `order` is just their place in the file, for same-day ties
const posters = defineCollection({
  loader: file("./src/content/matchday-art/posters.yaml", {
    parser: (text) =>
      (parseYaml(text) ?? []).map((poster: { image?: string }, order: number) => ({
        ...poster,
        order,
        id: String(poster.image ?? "").replace(/^\.\//, "").replace(/\.\w+$/, ""),
      })),
  }),
  schema: ({ image }) =>
    z
      .object({
        home: z.enum(teamCodes),
        away: z.enum(teamCodes),
        date: z.coerce.date(),
        image: image(),
        insta: z.url(),
        note: z.string().optional(),
        // both filled in by the parser above
        id: z.string(),
        order: z.number(),
      })
      // so a typo like `notes:` fails the build instead of vanishing
      .strict(),
});

const music = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/music" }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    duration: z.string(),
    audio: z.string(),
    cover: z.string().optional(),
    tags: z.array(z.string()).default([]),
    location: z.string().optional(),
    published: z.boolean().default(true),
  }),
});

// one file per /now snapshot, named by date (2026-10-08.md). newest is shown
// as the current one, the rest stay on the page as a log
const now = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/now" }),
  schema: z.object({
    date: z.coerce.date(),
  }),
});

// what changed on the site itself (keepachangelog.com, minus the version
// numbers). one file per day something shipped, named by date, with the body
// split into ## added / ## changed / ## removed / ## fixed — only the ones
// that apply
const changelog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/changelog" }),
  schema: z.object({
    date: z.coerce.date(),
  }),
});

// one file per job. frontmatter is the header (logo, role, dates) plus the
// one-or-two-line `summary` that /work's timeline shows; the body is the full
// write-up on /work/<file name> — any markdown, as long as it needs to be.
// `start` is only for ordering (newest first); `dates` is what actually shows
const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    location: z.string(),
    dates: z.string(),
    start: z.coerce.date(),
    summary: z.string(),
    // lives in public/images/logos/ — trim transparent padding first, then
    // they all fit the same 160×44 box
    logo: z.string(),
  }),
});

// tier lists — one folder per list under content/tierlists, any topic:
//   tierlists/biryani/index.md              title (+ custom tiers) and the intro
//                                           paragraph → /tierlists/biryani
//   tierlists/biryani/paradise/index.md     one entry: frontmatter + write-up,
//   tierlists/biryani/paradise/1.jpg        with its photos sitting next to it
// entries show in the order they're listed under `order` in the list's index.md
// (by folder name). anything not listed goes after those, a–z
const tierlists = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: "./src/content/tierlists",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: z.object({
    title: z.string(),
    tiers: z.array(z.string()).default(["S", "A", "B", "C", "D", "F"]),
    order: z.array(z.string()).default([]),
    // drafts show up in `npm run dev` but never in the built site
    draft: z.boolean().default(false),
  }),
});

const tieritems = defineCollection({
  loader: glob({
    pattern: "*/*/index.md",
    base: "./src/content/tierlists",
    // "biryani/paradise" — the first segment is the list it belongs to
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      tier: z.string(),
      place: z.string().optional(),
      // what the tile on the board shows — shrunk to tile size, so any
      // resolution is fine
      logo: image().optional(),
      photos: z.array(image()).default([]),
    }),
});

// weeknotes — one per ISO week (monday → sunday), named by the week:
//   weeknotes/2026-w47.md            just words
//   weeknotes/2026-w47/index.md      words + photos sitting next to it
//                                    (reference them as ./1.jpg)
// the week number and date range come from the name, so frontmatter is only
// the title. lives at /weeknotes/2026/47. `draft: true` shows up in
// `npm run dev` but not in the build
const weeknotes = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/weeknotes",
    generateId: ({ entry }) =>
      entry
        .replace(/\/index\.md$/, "")
        .replace(/\.md$/, "")
        .toLowerCase(),
  }),
  schema: z.object({
    title: z.string(),
    draft: z.boolean().default(false),
  }),
});

// ejercicio — the gym / sport log at /ejercicio. one file per month
// (ejercicio/2026-11.yaml), each a list of days in any order:
//
//   - date: 2026-11-24
//     gym:                          exercise: reps per set, as written in the
//       pcu: 9, 7, 4                notepad. codes (pcu, plr, pd) are listed
//       parallel dips: 15, 12       in exerciseCodes below; any other name
//     basketball:                   becomes a new exercise on the page
//       minutes: 60
//       note: couldn't hit a three
//
//   - date: 2026-11-25
//     morning:                      a home set, same shape as gym
//       parallel dips: 12, 10
//     badminton: { minutes: 45, note: doubles }   (pickleball: same shape)
//
//   - date: 2026-11-26
//     busy: office till late        or `rest: knees are cooked` — the text
//                                   is optional, `rest:` alone is fine
//
// any day can also have a `note:`. days that aren't in any file show up as
// gaps. one entry per day, keyed by its date. a note with a comma in it
// can't go inside { … } — use the indented form for those
const ejercicioDir = "./src/content/ejercicio";
const sets = z
  .union([z.string(), z.number()])
  .transform((value) =>
    String(value)
      .split(/[,\s]+/)
      .filter(Boolean)
      .map(Number),
  )
  .refine((reps) => reps.length > 0 && reps.every(Number.isInteger), {
    message: 'sets should look like "9, 7, 4"',
  });
// notepad codes → what the page shows. add a line here for a new exercise,
// or just write the full name in the yaml. codes are case-insensitive
const exerciseCodes: Record<string, string> = {
  pcu: "parallel chin ups",
  plr: "parallel leg raises",
  pd: "parallel dips",
  opu: "ordinary push ups",
  pu: "pull ups",
  lr: "leg raises"
};
const workout = z.record(z.string(), sets).transform((exercises, ctx) => {
  const named: Record<string, number[]> = {};
  for (const [code, reps] of Object.entries(exercises)) {
    const name = exerciseCodes[code.trim().toLowerCase()] ?? code.trim();
    if (named[name]) {
      ctx.addIssue({
        code: "custom",
        message: `"${name}" is in the same workout twice`,
      });
    }
    named[name] = reps;
  }
  return named;
});
// strict, so a typo (`basketbal:`, `mins:`) fails the build instead of the
// day quietly losing it
const sport = z
  .object({
    minutes: z.number().optional(),
    note: z.string().optional(),
  })
  .strict();
const reason = z.string().nullable().optional();

const ejercicio = defineCollection({
  loader: {
    name: "ejercicio-months",
    load: async ({ store, parseData, watcher, logger }) => {
      const loadAll = async () => {
        store.clear();
        const files = (await readdir(ejercicioDir).catch(() => []))
          .filter((name) => /^\d{4}-\d{2}\.ya?ml$/.test(name))
          .sort();
        for (const file of files) {
          const days = parseYaml(
            await readFile(join(ejercicioDir, file), "utf8"),
          ) ?? [];
          if (!Array.isArray(days)) {
            throw new Error(`ejercicio/${file} should be a list of days`);
          }
          for (const day of days) {
            const id = String(day?.date ?? "").slice(0, 10);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) {
              throw new Error(
                `ejercicio/${file}: every day needs a date like 2026-11-24`,
              );
            }
            if (store.has(id)) {
              throw new Error(`ejercicio: ${id} is logged twice`);
            }
            const data = await parseData({ id, data: { ...day, date: id } });
            store.set({ id, data });
          }
        }
      };
      await loadAll();
      watcher?.add(ejercicioDir);
      watcher?.on("all", async (_event, path) => {
        if (!path.replace(/\\/g, "/").includes("/content/ejercicio/")) return;
        logger.info("reloading ejercicio");
        await loadAll();
      });
    },
  },
  schema: z.object({
    date: z.string(),
    gym: workout.optional(),
    morning: workout.optional(),
    basketball: sport.optional(),
    badminton: sport.optional(),
    pickleball: sport.optional(),
    busy: reason,
    rest: reason,
    note: z.string().optional(),
  }).strict(),
});

// every SOCIAL on the /socials map: content/socials/outlets.yaml, grouped by
// city. one entry per city, keyed by its name there
const socials = defineCollection({
  loader: file("./src/content/socials/outlets.yaml", {
    parser: (text) =>
      Object.entries(parseYaml(text) ?? {}).map(([city, outlets]) => ({
        id: city,
        city,
        outlets,
      })),
  }),
  schema: z.object({
    id: z.string(),
    city: z.enum(cityKeys),
    outlets: z.array(
      z
        .object({
          name: z.string(),
          been: z.boolean().default(false),
          // only needed once the city has its own map
          lat: z.number().optional(),
          lng: z.number().optional(),
          side: z.enum(["left", "right"]).default("right"),
          // the write-up, as "list/entry"
          tierlist: z.string().optional(),
        })
        .strict(),
    ),
  }),
});

export const collections = {
  socials,
  ejercicio,
  blog,
  posters,
  music,
  now,
  changelog,
  weeknotes,
  work,
  tierlists,
  tieritems,
};
