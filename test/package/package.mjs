// Packs the library, installs the tarball into a temporary project, and checks it as a consumer would.
// Requires `npm run build`.

import { exec, execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = fileURLToPath(new URL("../..", import.meta.url));
const tsc = path.join(root, "node_modules/typescript/bin/tsc");

/** @type {string} */
let consumer;

async function runNode(...args) {
  try {
    await promisify(execFile)(process.execPath, args, { cwd: consumer });
  } catch (error) {
    // tsc reports errors to stdout, which is not a part of the error message
    throw new Error(`node ${args.join(" ")}\n${error.stdout}${error.stderr}`, { cause: error });
  }
}

async function installPackage() {
  const target = path.join(consumer, "node_modules/react-photo-album");
  await mkdir(target, { recursive: true });
  await promisify(exec)(`npm pack --ignore-scripts --pack-destination "${consumer}"`, { cwd: root });
  const tarball = (await readdir(consumer)).find((file) => file.endsWith(".tgz"));
  await promisify(execFile)("tar", ["-xzf", `../../${tarball}`, "--strip-components=1"], { cwd: target });
}

async function linkDependencies() {
  await mkdir(path.join(consumer, "node_modules/@types"), { recursive: true });
  await Promise.all(
    ["react", "react-dom", "@types/react"].map((name) =>
      symlink(path.join(root, "node_modules", name), path.join(consumer, "node_modules", name), "junction"),
    ),
  );
}

before(async () => {
  consumer = await realpath(await mkdtemp(path.join(tmpdir(), "react-photo-album-")));
  await cp(new URL("consumer", import.meta.url), consumer, { recursive: true });
  await writeFile(path.join(consumer, "package.json"), JSON.stringify({ private: true, type: "module" }));
  await Promise.all([installPackage(), linkDependencies()]);
});

after(async () => {
  if (consumer) await rm(consumer, { recursive: true, force: true });
});

describe("package", { concurrency: true }, () => {
  test("types: bundler resolution", () => runNode(tsc, "-p", "."));

  test("types: nodenext resolution", () =>
    runNode(tsc, "-p", ".", "--module", "nodenext", "--moduleResolution", "nodenext"));

  test("runtime: exports and SSR", () => runNode("runtime.mjs"));

  test("runtime: client boundaries", () => runNode("--conditions=react-server", "react-server.mjs"));
});
