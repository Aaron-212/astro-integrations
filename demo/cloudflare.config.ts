import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "astro-integrations-demo",
    compatibilityDate: "2026-11-23",
    workersDev: false,
    previewUrls: false,
    assets: { notFoundHandling: "404-page" },
    domains: ["astro-integrations-demo.aaron212.com"],
  },
});
