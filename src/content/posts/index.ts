import {
  awsStagingMoneyLeaks,
  importanciaDoSwagger,
  reactNativeNativewindRebuilding,
} from "./articles";
import type { Post } from "./types";

export type { Block, ListItem, Post } from "./types";

/** Newest first. Transcribed from Medium; add new posts to articles.ts. */
export const posts: Post[] = [
  awsStagingMoneyLeaks,
  importanciaDoSwagger,
  reactNativeNativewindRebuilding,
];

export function readingMinutes(post: Post) {
  const words = post.blocks
    .map((block) =>
      "html" in block
        ? block.html
        : "code" in block
          ? block.code
          : "items" in block
            ? JSON.stringify(block.items)
            : "",
    )
    .join(" ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
