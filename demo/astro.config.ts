import { createRequire } from "node:module";
import { dirname } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import highlights from "@aaron212/astro-highlights";
import pele from "@aaron212/astro-pele";
import typlet from "@aaron212/astro-typlet";
import { defineConfig } from "astro/config";

const requireFromTyplet = createRequire(import.meta.resolve("@aaron212/astro-typlet/styles.css"));
const typletFontsDir = dirname(requireFromTyplet.resolve("typlet/fonts/typlet.css"));

export default defineConfig({
  site: "https://demos.aaron212.com",
  build: { assets: "_astro-integrations" },
  outDir: "./build",
  output: "static",
  vite: {
    plugins: [tailwindcss()],
    // The linked integration's fonts resolve outside the demo workspace.
    server: { fs: { allow: [".", typletFontsDir] } },
  },
  integrations: [highlights({ lineNumbers: true, copyButton: false }), pele(), typlet({ copyTypst: true })],
});
