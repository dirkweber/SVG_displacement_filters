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
  root: "src",
  publicDir: false,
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
