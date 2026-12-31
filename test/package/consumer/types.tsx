import PhotoAlbum, {
  ColumnsPhotoAlbum,
  computeColumnsLayout,
  computeMasonryLayout,
  computeRowsLayout,
  MasonryPhotoAlbum,
  type Photo,
  type RenderPhotoContext,
  RowsPhotoAlbum,
  type RowsPhotoAlbumProps,
  StaticPhotoAlbum,
  type StaticPhotoAlbumProps,
} from "react-photo-album";
import InfiniteScroll, { type InfiniteScrollProps } from "react-photo-album/scroll";
import ServerPhotoAlbum, { type ServerPhotoAlbumProps } from "react-photo-album/server";
import SSR, { type SSRProps } from "react-photo-album/ssr";

/** Unresolved types degrade to `any`, which accepts everything. */
type NotAny<T> = 0 extends 1 & T ? never : true;

export const typesResolved: [
  NotAny<Photo>,
  NotAny<RenderPhotoContext<Photo>>,
  NotAny<RowsPhotoAlbumProps<Photo>>,
  NotAny<StaticPhotoAlbumProps<Photo>>,
  NotAny<InfiniteScrollProps<Photo>>,
  NotAny<ServerPhotoAlbumProps<Photo>>,
  NotAny<SSRProps>,
] = [true, true, true, true, true, true, true];

export const valuesResolved: [
  NotAny<typeof PhotoAlbum>,
  NotAny<typeof RowsPhotoAlbum>,
  NotAny<typeof ColumnsPhotoAlbum>,
  NotAny<typeof MasonryPhotoAlbum>,
  NotAny<typeof StaticPhotoAlbum>,
  NotAny<typeof InfiniteScroll>,
  NotAny<typeof ServerPhotoAlbum>,
  NotAny<typeof SSR>,
  NotAny<typeof computeRowsLayout>,
  NotAny<typeof computeColumnsLayout>,
  NotAny<typeof computeMasonryLayout>,
] = [true, true, true, true, true, true, true, true, true, true, true];

interface CustomPhoto extends Photo {
  id: number;
}

const photos: CustomPhoto[] = [{ src: "photo.jpg", width: 3, height: 2, id: 1 }];

export const valid = [
  <PhotoAlbum key={1} layout="columns" columns={2} photos={photos} />,
  <RowsPhotoAlbum key={2} photos={photos} onClick={({ photo }) => photo.id.toFixed()} />,
  <ServerPhotoAlbum key={3} layout="rows" breakpoints={[300]} photos={photos} />,
  <SSR key={4} breakpoints={[300]}>
    <MasonryPhotoAlbum photos={photos} />
  </SSR>,
];

// @ts-expect-error - unknown layout
export const unknownLayout = <PhotoAlbum layout="grid" photos={photos} />;

// @ts-expect-error - missing photos
export const missingPhotos = <RowsPhotoAlbum />;

// @ts-expect-error - missing breakpoints
export const missingBreakpoints = <ServerPhotoAlbum layout="rows" photos={photos} />;
