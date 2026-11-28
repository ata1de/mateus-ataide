import type { Lang } from "@/lib/content";

/**
 * Inline HTML in `html` fields is authored here, not user input: only
 * <strong>, <em>, <code>, <a> and <br/> appear, so it is rendered as is.
 */
export type ListItem = string | { html: string; items: string[] };

export type Block =
  | { type: "p" | "h2" | "h3" | "quote" | "lead"; html: string }
  | { type: "code"; code: string }
  | { type: "img"; src: string; alt: string }
  | { type: "ul" | "ol"; items: ListItem[] };

export type Post = {
  slug: string;
  /** The language the post was written in. Posts are not translated. */
  lang: Lang;
  title: string;
  summary: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  /** Where it was first published; also the canonical URL. */
  medium: string;
  blocks: Block[];
};
