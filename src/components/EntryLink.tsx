import { Link } from "@tanstack/react-router";

import { usePeek } from "@/components/Peek";
import type { Entry } from "@/lib/content";

/**
 * A company or school named in running text (on the home page): its logo,
 * then its name, linking to its page. Hovering peeks at a picture of it.
 */
export function EntryLink({ entry }: { entry: Pick<Entry, "slug" | "name" | "image" | "blurb"> }) {
  const peek = usePeek();
  const image = entry.image;

  return (
    <>
      <Link
        to="/$slug"
        params={{ slug: entry.slug }}
        search={{ from: "home" }}
        className={`hl whitespace-nowrap text-ink ${peek.raised}`}
        {...peek.handlers}
      >
        <img
          src={`/logos/${entry.slug}.png`}
          alt=""
          width={16}
          height={16}
          className="mr-1.5 mb-[0.16em] inline-block size-4 rounded-[4px] border border-rule bg-white object-cover align-middle"
        />
        {entry.name}
      </Link>
      {peek.layer(
        image ? (
          <img
            src={image.src}
            alt=""
            className={
              image.fit === "cover" ? "size-full object-cover" : "size-full object-contain p-[9%]"
            }
          />
        ) : (
          <img
            src={`/logos/${entry.slug}.png`}
            alt=""
            className="absolute top-1/2 left-1/2 size-16 -translate-1/2 rounded-[14px]"
          />
        ),
        entry.blurb,
        image?.backdrop,
      )}
    </>
  );
}
