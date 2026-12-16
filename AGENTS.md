# soupologist.com

Astro site (content collections + MDX + Tailwind v4). No UI framework — the
interactive bits (e.g. `BackgroundVideo.astro`) are plain `<script>` islands,
not React. The navbar lives in `components/Navbar.astro` and is rendered once by
`BaseLayout.astro`; pages shouldn't add their own. Don't reach for `@astrojs/react` or similar unless a piece
of interactivity actually needs component-level state.

## Commits

Scoped, Conventional Commits style: `type(scope): summary`.

- **Subject:** lowercase, imperative ("add", not "added"), no full stop, about
  72 characters at most. Details go in the body, as short `-` bullets, not in
  the subject.
- **Types:** `feat` (something new on the site), `fix` (something broken),
  `content` (posts, posters, notes, tierlist entries: writing, not code),
  `style` (visual only), `refactor`, `chore` (deps, config, tooling), `docs`
  (README, this file).
- **Scope:** the part of the site touched, named after its page or collection:
  `matchday-art`, `blog`, `weeknotes`, `ejercicio`, `work`, `tierlists`, `now`,
  `about`, `changelog`, `navbar`, `layout`. Use `site` for changes across
  several pages. A commit that needs two scopes is usually two commits.

```
feat(matchday-art): swipe between posters on phones
content(matchday-art): add notes for six more posters
fix(navbar): stop it swallowing clicks on the page behind
```
