import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import * as main from "react-photo-album";
import * as scroll from "react-photo-album/scroll";
import * as server from "react-photo-album/server";
import * as ssr from "react-photo-album/ssr";

assert.deepEqual(Object.keys(main).sort(), [
  "ColumnsPhotoAlbum",
  "MasonryPhotoAlbum",
  "RowsPhotoAlbum",
  "StaticPhotoAlbum",
  "computeColumnsLayout",
  "computeMasonryLayout",
  "computeRowsLayout",
  "default",
]);
assert.deepEqual(Object.keys(scroll), ["default"]);
assert.deepEqual(Object.keys(server), ["default"]);
assert.deepEqual(Object.keys(ssr), ["default"]);

// read by path, because the package does not export its package.json
const manifest = new URL("node_modules/react-photo-album/package.json", import.meta.url);
const entries = Object.keys(JSON.parse(readFileSync(manifest, "utf8")).exports);

assert.deepEqual(entries.sort(), [
  ".",
  "./columns.css",
  "./masonry.css",
  "./rows.css",
  "./scroll",
  "./server",
  "./ssr",
  "./styles.css",
]);
for (const entry of entries) {
  const url = new URL(import.meta.resolve(`react-photo-album${entry.slice(1)}`));
  assert.ok(existsSync(url), `${entry} does not exist`);
}

const photos = [{ src: "photo.jpg", width: 3, height: 2 }];
const album = createElement(main.RowsPhotoAlbum, { photos, defaultContainerWidth: 600 });

for (const element of [
  album,
  createElement(main.default, { layout: "masonry", photos, defaultContainerWidth: 600 }),
  createElement(ssr.default, { breakpoints: [300, 600] }, album),
  createElement(server.default, { layout: "columns", photos, breakpoints: [300, 600] }),
  createElement(scroll.default, { photos, fetch: async () => null }, album),
]) {
  assert.match(renderToString(element), /photo\.jpg/);
}
