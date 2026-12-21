# Astro Integrations

A monorepo of Astro integrations and Sätteri Markdown plugins.

## Packages

| Package                                                     | Description                                            | Demo                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| [`@aaron212/astro-highlights`](./packages/astro-highlights) | Server-side syntax highlighting with Pierre Highlights | [Demo](https://demos.aaron212.com/astro-highlights/) |
| [`@aaron212/astro-pele`](./packages/astro-pele)             | Client-side Mermaid diagrams with Pele                 | [Demo](https://demos.aaron212.com/astro-pele/)       |
| [`@aaron212/astro-typlet`](./packages/astro-typlet)         | Server-side Typst math rendering with Typlet           | [Demo](https://demos.aaron212.com/astro-typlet/)     |

## Development

```sh
mise install
mise exec -- pnpm install
mise exec -- pnpm check
mise exec -- pnpm lint
mise exec -- pnpm run format --check
```

Run the shared demo site:

```sh
mise exec -- pnpm dev
```

The demo builds all three workspace packages before starting Astro. Use `pnpm build:demos` for a static build,
`pnpm run preview` for a Cloudflare preview deployment and `pnpm run deploy` for production.

The shared Worker serves the homepage, the three demo paths and `/_astro-integrations/*`. Before the first production
deployment, check ownership of the homepage and transfer the existing demo routes from the individual Workers.

## Releases

Push a package-scoped SemVer tag (`<package>@<major>.<minor>.<patch>[-prerelease]`, for example `astro-typlet@0.3.6`)
to trigger the npm staging workflow in [`.github/workflows/publish.yml`](./.github/workflows/publish.yml).
