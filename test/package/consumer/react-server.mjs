// Loads the package the way a React Server Components bundler does: modules marked with "use client" are replaced with
// client references, and everything else has to work with the `react-server` build of React.

import assert from "node:assert/strict";
import { registerHooks } from "node:module";

/** Client modules loaded so far. */
const clientModules = [];

function toClientReferences(source) {
  const names = [...source.matchAll(/^export \{([^}]*)\}/gm)]
    .flatMap((match) => match[1].split(","))
    .map((specifier) => specifier.trim().split(" as ").at(-1));
  assert.ok(names.length > 0, "No exports found in a client module");
  return names.map((name, i) => `const ref${i} = { client: true }; export { ref${i} as ${name} };`).join("\n");
}

registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (!url.includes("/react-photo-album/dist/")) return result;
    const source = String(result.source);
    if (!/^\s*["']use client["']/.test(source)) return result;
    clientModules.push(url);
    return { ...result, source: toClientReferences(source) };
  },
});

async function clientExports(entry) {
  const exports = await import(entry);
  return Object.keys(exports)
    .filter((name) => exports[name].client === true)
    .sort();
}

// has to be the first import, because the other entries load client modules
const { default: ServerPhotoAlbum } = await import("react-photo-album/server");
assert.equal(typeof ServerPhotoAlbum, "function");
assert.deepEqual(clientModules, [], "The server entry depends on client modules");

assert.deepEqual(await clientExports("react-photo-album"), [
  "ColumnsPhotoAlbum",
  "MasonryPhotoAlbum",
  "RowsPhotoAlbum",
  "default",
]);
assert.deepEqual(await clientExports("react-photo-album/scroll"), ["default"]);
assert.deepEqual(await clientExports("react-photo-album/ssr"), ["default"]);
