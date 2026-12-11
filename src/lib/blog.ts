import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

// every post, newest first. drafts only exist in dev
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    "blog",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date));
}

const parse = (post: Post) => new Date(`${post.data.date}T00:00:00Z`);

// "Dec 10"
export const shortDate = (post: Post) =>
  parse(post).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });