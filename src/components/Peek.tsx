import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const CARD_W = 248;
export const CARD_H = 155;

/**
 * Hover-to-peek, shared by the company links and the Kamakura mention: on
 * hover (fine pointers only) the page blurs behind a veil and a card follows
 * the pointer, leaning into the motion. Spread `handlers` on the trigger, give
 * it `raised` as a class so it stays sharp above the veil, and render `layer`.
 */
export function usePeek() {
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
        // Above and to the right of the pointer, kept on screen; below it
        // when there's no room above, so it never covers what you hover.
        const left = Math.min(innerWidth - CARD_W - 12, Math.max(12, x + 18));
        const above = y - node.offsetHeight - 18;
        const top = above >= 12 ? above : y + 24;
        node.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${still ? 0 : tilt}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const handlers = {
    onPointerEnter: (event: PointerEvent) => {
      if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      pointer.current = { x: event.clientX, y: event.clientY };
      setOpen(true);
    },
    onPointerMove: (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    },
    onPointerLeave: () => setOpen(false),
    onFocus: () => setOpen(false),
  };

  const layer = (frame: ReactNode, caption: ReactNode, backdrop = "#f1efe9", height = CARD_H) =>
    mounted &&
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
          <div className="peek-frame" style={{ height, backgroundColor: backdrop }}>
            {frame}
          </div>
          <p className="mt-2 px-1 text-xs leading-snug text-muted">{caption}</p>
        </div>
      </>,
      document.body,
    );

  return { open, handlers, raised: open ? "relative z-50" : "relative", layer };
}
