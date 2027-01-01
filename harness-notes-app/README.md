# Harness Notes

A small illustrated blog about how coding agents work, distilled from the research vault in
this repository.

- **Posts**: short posts in eleven categories, in reading order. Each has one isometric
  illustration whose steps you can play or click through.
- **Cheatsheets**: one page per category with the key words, rules, fixes and a comparison of
  pi, OpenCode and Codex. They print cleanly.
- **Search** covers posts and terms. Progress and theme are remembered in the browser.

## Run it

```bash
npm install
npm run dev      # http://localhost:5180
npm run check    # validate the content
npm run build
```

## Where things are

```
src/content/           one JSON file per category: posts, illustrations, cheatsheet
src/components/scene/  the isometric illustration and its 38 objects
src/pages/             home, category, post, cheatsheets
src/lib/blog.ts        category order and search
scripts/check-content.mjs
```

To add or change a post, follow `CONTENT_GUIDE.md`. The app reads only `src/content/`. The vault
keeps the full detail, and each post's `covers` field names the concept notes behind it.
