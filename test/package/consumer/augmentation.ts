import type { Photo } from "react-photo-album";

declare module "react-photo-album" {
  interface Photo {
    blurDataURL?: string;
  }
}

export const photo: Photo = { src: "photo.jpg", width: 3, height: 2, blurDataURL: "data:" };
