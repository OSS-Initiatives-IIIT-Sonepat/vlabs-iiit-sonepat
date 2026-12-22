// Copies the circuit engine and the 3D bench from vlabs-simulation into
// src/simulator. Edit them THERE, then run this; never edit the copy.
//
//   npm run sync:simulator            (expects ../vlabs-simulation)
//   npm run sync:simulator -- <path>
//   npm run sync:simulator -- --check   fails when the copy is out of date
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  existsSync,
  statSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const source = resolve(
  root,
  args.find((a) => !a.startsWith("--")) ?? "../vlabs-simulation",
  "src",
);
const target = join(root, "src/simulator");

if (!existsSync(join(source, "sim/engine.ts"))) {
  console.error(
    `No simulator at ${source}. Clone vlabs-simulation next to this repo, or pass its path.`,
  );
  process.exit(1);
}

const TAKE = ["model", "sim", "three", "bridge/share.ts"];
// VLabs draws the bench one way: the simulator's default, cheapest look. Its
// two heavier modes need extra packages and an HDR file, so they stay out.
const SKIP = new Set(["three/render-modes/bvh-worker.d.ts"]);
const noMode = (name) => `/** This render mode is not part of VLabs. */
export class ${name}Pipeline {
  [key: string]: any;
  constructor(..._args: unknown[]) {
    throw new Error("${name} rendering is not available in VLabs");
  }
}

export async function create${name}Pipeline(...args: unknown[]): Promise<${name}Pipeline> {
  return new ${name}Pipeline(...args);
}
`;
const REPLACE = {
  "three/render-modes/enhanced.ts": noMode("Enhanced"),
  "three/render-modes/studio.ts": noMode("Studio"),
};

function walk(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => walk(join(path, name)));
}

const files = new Map([
  [
    "README.md",
    "# Simulator engine (copied)\n\nThe circuit engine and 3D bench of [vlabs-simulation](https://github.com/OSS-Initiatives-IIIT-Sonepat/vlabs-simulation).\nDo not edit these files. Change them in that repo, then run `npm run sync:simulator` here.\n",
  ],
]);
for (const entry of TAKE) {
  for (const file of walk(join(source, entry))) {
    const name = relative(source, file).replaceAll("\\", "/");
    if (!name.endsWith(".ts") || SKIP.has(name)) continue;
    files.set(
      name,
      REPLACE[name] ?? readFileSync(file, "utf8").replaceAll("\r\n", "\n"),
    );
  }
}

const current = existsSync(target)
  ? walk(target).map((f) => relative(target, f).replaceAll("\\", "/"))
  : [];
const stale = current.filter((f) => !files.has(f));
const changed = [...files].filter(
  ([name, text]) =>
    !current.includes(name) ||
    readFileSync(join(target, name), "utf8").replaceAll("\r\n", "\n") !== text,
);

if (check) {
  if (stale.length || changed.length) {
    console.error(
      "src/simulator is out of date:",
      [...stale, ...changed.map(([n]) => n)].join(", "),
    );
    process.exit(1);
  }
  console.log("src/simulator matches vlabs-simulation");
} else {
  for (const name of stale) rmSync(join(target, name));
  for (const [name, text] of changed) {
    mkdirSync(dirname(join(target, name)), { recursive: true });
    writeFileSync(join(target, name), text);
  }
  console.log(
    `src/simulator: ${changed.length} written, ${stale.length} removed, ${files.size} files`,
  );
}
