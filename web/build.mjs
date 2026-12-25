import { cpSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

cpSync("web/public", "dist", { recursive: true });
cpSync("shared", "dist", { recursive: true });
cpSync("docs/swagger", "dist/swagger", { recursive: true });
writeFileSync("dist/.nojekyll", "");
await build({
  entryPoints: ["web/app.jsx", "web/classic.jsx"],
  bundle: true,
  format: "esm",
  splitting: true,
  minify: true,
  outdir: "dist",
});
