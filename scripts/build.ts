// Bundles src/ into dist/ with esbuild. `--dev` watches and serves it instead.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { build, context, type BuildOptions } from "esbuild";

const DEV_PORT = 5173;
const dev = process.argv.includes("--dev");

// Local builds read .env files like Next did. Real environment variables win.
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* not there */
  }
}

const options = {
  entryPoints: ["src/main.ts", "src/styles/main.css"],
  outdir: "dist/assets",
  entryNames: dev ? "[name]" : "[name]-[hash]",
  bundle: true,
  format: "esm",
  target: ["es2022", "safari16"],
  minify: !dev,
  sourcemap: dev ? "inline" : false,
  // Keeps the icon licence, in a file next to the bundle.
  legalComments: dev ? "none" : "linked",
  define: {
    __DEV__: String(dev),
    __GA_ID__: JSON.stringify(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ""),
  },
  metafile: true,
  logLevel: "info",
} satisfies BuildOptions;

async function writeHtml(js: string, css: string) {
  const template = await readFile("src/index.html", "utf8");
  await writeFile("dist/index.html", template.replace("%JS%", js).replace("%CSS%", css));
}

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("public", "dist", { recursive: true });

if (dev) {
  await writeHtml("/assets/main.js", "/assets/main.css");
  const watcher = await context(options);
  await watcher.watch();
  await watcher.serve({ servedir: "dist", host: "127.0.0.1", port: DEV_PORT });
} else {
  const { metafile } = await build(options);
  const output = (entry: string) => {
    const file = Object.entries(metafile.outputs).find(([, o]) => o.entryPoint === entry)?.[0];
    if (!file) throw new Error(`No output for ${entry}`);
    return `/assets/${basename(file)}`;
  };
  await writeHtml(output("src/main.ts"), output("src/styles/main.css"));
}
