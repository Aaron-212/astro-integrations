import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isSatteriProcessor, satteri } from "@astrojs/markdown-satteri";
import type { AstroIntegration } from "astro";
import { highlightsHast, type HighlightsOptions } from "./satteri.js";

export type { FenceMeta, HighlightsOptions, HighlightsTransformer, HighlightsTransformerContext } from "./satteri.js";

const virtualConfigId = "virtual:astro-highlights/config";
const resolvedConfigId = "\0" + virtualConfigId;

function normalizePath(path: string): string {
  return path.replaceAll("\\", "/");
}

function tryRealpath(path: string): string {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
}

const componentPath = fileURLToPath(new URL("../src/components/Highlights.astro", import.meta.url));
const componentRealpath = normalizePath(tryRealpath(componentPath));
const componentNormalizedPath = normalizePath(componentPath);

function isHighlightsComponent(importer?: string): boolean {
  if (!importer) return false;
  const importerPath = importer.split("?")[0];
  const normalized = normalizePath(importerPath);
  return (
    normalized === componentNormalizedPath ||
    normalized === componentRealpath ||
    normalizePath(tryRealpath(importerPath)) === componentRealpath
  );
}

function configPlugin(options: HighlightsOptions) {
  // Config and the Vite SSR module may run in different module graphs in the same process.
  const key = `astro-highlights/config/${globalThis.crypto.randomUUID()}`;
  Object.defineProperty(globalThis, Symbol.for(key), { value: options, configurable: true });
  const { transformers: _transformers, ...portableOptions } = options;
  const fallback = JSON.stringify(JSON.stringify(portableOptions));

  return {
    name: "astro-highlights:config",
    enforce: "pre" as const,
    applyToEnvironment(environment: { config: { consumer: string } }) {
      return environment.config.consumer === "server";
    },
    resolveId(id: string, importer?: string) {
      if (id === virtualConfigId || (id === "./integration-config.js" && isHighlightsComponent(importer))) {
        return resolvedConfigId;
      }
    },
    load(id: string) {
      if (id !== resolvedConfigId) return;
      return `export const integrationConfig = globalThis[Symbol.for(${JSON.stringify(key)})] ?? JSON.parse(${fallback});`;
    },
  };
}

export default function highlights(options: HighlightsOptions = {}): AstroIntegration {
  const plugin = highlightsHast(options);

  return {
    name: "astro-highlights",
    hooks: {
      "astro:config:setup": ({ config, updateConfig, injectScript }) => {
        const processor = config.markdown.processor;
        if (!isSatteriProcessor(processor)) {
          throw new Error("astro-highlights requires Astro's Sätteri Markdown processor.");
        }

        updateConfig({
          vite: {
            plugins: [configPlugin(options)],
          },
          markdown: {
            syntaxHighlight: false,
            processor: satteri({
              ...processor.options,
              hastPlugins: [plugin, ...processor.options.hastPlugins],
            }),
          },
        });

        // Include CSS in each page's stylesheet metadata so ClientRouter can preserve it during navigation.
        injectScript("page-ssr", 'import "@aaron212/astro-highlights/styles.css";');
        // The integrated component uses this page script for its copy controls.
        injectScript(
          "page",
          'import astroHighlightsCopyUrl from "@aaron212/astro-highlights/copy?url&no-inline";\n' +
            "void import(/* @vite-ignore */ astroHighlightsCopyUrl);",
        );
      },
      "astro:config:done": ({ config }) => {
        const processor = config.markdown.processor;
        if (!isSatteriProcessor(processor) || !processor.options.hastPlugins.includes(plugin)) {
          throw new Error(
            "Another integration removed astro-highlights. Place astro-highlights after integrations " +
              "that configure markdown.processor.",
          );
        }
        if (config.markdown.syntaxHighlight !== false) {
          throw new Error("astro-highlights requires markdown.syntaxHighlight to remain disabled.");
        }
      },
    },
  };
}
