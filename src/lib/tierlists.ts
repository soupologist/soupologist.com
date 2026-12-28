import { getCollection } from "astro:content";

// every tier list. drafts only exist in dev
export const getTierlists = () =>
  getCollection("tierlists", ({ data }) => import.meta.env.DEV || !data.draft);
