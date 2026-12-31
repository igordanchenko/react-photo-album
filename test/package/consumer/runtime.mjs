import assert from "node:assert/strict";
import { existsSync } from "node:fs";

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

for (const name of ["rows", "columns", "masonry", "styles"]) {
  const entry = `react-photo-album/${name}.css`;
  assert.ok(existsSync(new URL(import.meta.resolve(entry))), `${entry} does not exist`);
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
