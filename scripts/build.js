import { readFile, writeFile, rm, mkdir, copyFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { build } from "esbuild";
await rm("dist", { recursive: true, force: true });
await mkdir("dist/engine", { recursive: true });
const modules = ["three.core.min.js", "three.module.min.js", "LICENSE"];
// Check the three distributed files against the reviewed upstream r180 build.
const expected = {
  "engine/three.module.min.js": "e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6",
  "engine/three.core.min.js": "61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de",
  "engine/LICENSE": "bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601",
};
for (const n of modules) {
  const file = "node_modules/three/" + (n === "LICENSE" ? n : "build/" + n);
  if (
    createHash("sha256")
      .update(await readFile(file))
      .digest("hex") !== expected["engine/" + n]
  )
    throw Error("Three mismatch");
  await copyFile(file, "dist/engine/" + n);
}
for (const file of ["index.html", "coast.svg"]) await copyFile(file, "dist/" + file);
const licenses = await Promise.all(
  ["react", "react-dom", "scheduler"].map((k) => readFile("node_modules/" + k + "/LICENSE", "utf8")),
);
await writeFile("dist/licenses.txt", licenses.join("\n"));
await build({
  entryPoints: ["foundry/tide-shell.tsx"],
  outdir: "dist/foundry",
  bundle: true,
  format: "esm",
  splitting: true,
  external: ["../engine/three.module.min.js"],
  target: "es2022",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
