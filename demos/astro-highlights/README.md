# Astro Highlights demo

From the repository root, install dependencies and start the Astro development server.

```sh
mise install
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm --filter astro-highlights-demo dev
```

Open the `/astro-highlights/` path on the local URL printed by Astro. The demo links to the workspace package and
compiles it before starting Astro.
