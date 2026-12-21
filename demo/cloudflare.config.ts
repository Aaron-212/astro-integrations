import { defineConfig, triggers } from "cf/config";
import { demos } from "./src/demos.ts";

const paths = [
  "/",
  "/_astro-integrations/*",
  ...Object.keys(demos).flatMap((name) => [`/astro-${name}`, `/astro-${name}/*`]),
];

export default defineConfig(({ isPreview }) => ({
  worker: {
    name: "astro-integrations-demo",
    compatibilityDate: "2026-11-23",
    workersDev: false,
    previewUrls: false,
    assets: { notFoundHandling: "404-page" },
    triggers: isPreview
      ? []
      : paths.map((path) => triggers.fetch({ pattern: `demos.aaron212.com${path}`, zone: "aaron212.com" })),
  },
}));
