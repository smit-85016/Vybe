import { build } from "esbuild";
import { cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
await build({
  entryPoints: ["src/main.tsx"],
  outfile: "docs/vybe.js",
  bundle: true,
  minify: true,
  target: "es2022",
  format: "iife",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  external: ["./fonts/*"],
  legalComments: "eof",
  logLevel: "info",
});
// docs is the working GitHub Pages site. dist is a fresh copy for other static hosts.
await rm("dist", { recursive: true, force: true });
await cp("docs", "dist", { recursive: true });
