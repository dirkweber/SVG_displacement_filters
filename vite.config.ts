import { globSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import postcssConfig from "./postcss.config.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const src = resolve(rootDir, "src");

function htmlInputs() {
  return Object.fromEntries(
    globSync("**/index.html", { cwd: src }).map((file) => {
      const name = file.replace(/\/index\.html$/, "").replace(/^index\.html$/, "index");
      return [name, resolve(src, file)];
    }),
  );
}

export default defineConfig({
  // The demo is published under /wp-content/static/demos/2021/liquify/.
  // A relative base keeps built asset URLs next to each page instead of the domain root.
  base: "./",
  root: "src",
  // Files in src/public are copied to dist unchanged. The gallery links
  // absolutemap.svg with a plain <a href>, which Vite does not emit as an asset.
  publicDir: "public",
  html: {
    additionalAssetSources: {
      feImage: { srcAttributes: ["href", "xlink:href"] },
    },
  },
  css: {
    transformer: "postcss",
    postcss: {
      plugins: postcssConfig.plugins,
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rolldownOptions: {
      input: htmlInputs(),
    },
  },
  lint: {
    ignorePatterns: ["dist/**", "dev/**", "node_modules/**"],
    options: { typeAware: true, typeCheck: true },
  },
  fmt: { ignorePatterns: ["dist/**", "dev/**", "node_modules/**", "report.*.json"] },
});
