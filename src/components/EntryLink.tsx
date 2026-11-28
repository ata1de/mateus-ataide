import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { Entry } from "@/lib/content";

const CARD_W = 248;
const CARD_H = 155;

/**
 * A company or school named in running text (on the home page): its logo, then its name,
 * linking to its page.
 *
 * On hover (fine pointers only) the rest of the page blurs away and a card
 * with a picture of the place follows the pointer, leaning into the motion,
 * so you can peek before you click.
 */
export function EntryLink({ entry }: { entry: Pick<Entry, "slug" | "name" | "image" | "blurb"> }) {
  const [open, setOpen] = useState(false);
  // The veil and card live in <body>; render them only after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const card = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = pointer.current.x;
    let y = pointer.current.y;
    let tilt = 0;
    let raf = 0;

    const tick = () => {
      const target = pointer.current;
      const ease = still ? 1 : 0.2;
      const dx = (target.x - x) * ease;
      x += dx;
      y += (target.y - y) * ease;
      tilt += (Math.max(-9, Math.min(9, dx * 0.9)) - tilt) * 0.18;
      const node = card.current;
      if (node) {
        // Above and to the right of the pointer, kept on screen.
        const left = Math.min(innerWidth - CARD_W - 12, Math.max(12, x + 18));
        const top = Math.max(12, y - node.offsetHeight - 18);
        node.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${still ? 0 : tilt}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const hoverable = () =>
    typeof window !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;

  const image = entry.image;

  return (
    <>
      <Link
        to="/$slug"
        params={{ slug: entry.slug }}
        search={{ from: "home" }}
        className={`hl relative whitespace-nowrap text-ink ${open ? "z-50" : ""}`}
        onPointerEnter={(event) => {
          if (!hoverable()) return;
          pointer.current = { x: event.clientX, y: event.clientY };
          setOpen(true);
        }}
        onPointerMove={(event) => {
          pointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(false)}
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
      {mounted &&
        createPortal(
          <>
            <div aria-hidden className="peek-veil" data-open={open || undefined} />
            <div
              ref={card}
              aria-hidden
              className="peek-card"
              data-open={open || undefined}
              style={{ width: CARD_W }}
            >
              <div
                className="peek-frame"
                style={{ height: CARD_H, backgroundColor: image?.backdrop ?? "#f1efe9" }}
              >
                {image ? (
                  <img
                    src={image.src}
                    alt=""
                    className={
                      image.fit === "cover"
                        ? "size-full object-cover"
                        : "size-full object-contain p-[9%]"
                    }
                  />
                ) : (
                  <img
                    src={`/logos/${entry.slug}.png`}
                    alt=""
                    className="absolute top-1/2 left-1/2 size-16 -translate-1/2 rounded-[14px]"
                  />
                )}
              </div>
              <p className="mt-2 px-1 text-xs leading-snug text-muted">{entry.blurb}</p>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
