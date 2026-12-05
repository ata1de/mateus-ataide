import { MapPin } from "lucide-react";

import { CARD_W, usePeek } from "@/components/Peek";

/*
 * Wikipedia's locator map of Pernambuco in Brazil: "Pernambuco in
 * Brazil.svg" by TUBS, CC BY-SA 3.0, via Wikimedia Commons, rendered to a
 * 600px WebP. The licence asks for credit, which the card's caption gives.
 */
const MAP = "/images/pernambuco-map.webp";
const CREDIT = "https://commons.wikimedia.org/wiki/File:Pernambuco_in_Brazil.svg";

/** Where Recife sits on that map, as a share of its width and height. */
const RECIFE = { x: 94.3, y: 35.1 };

/** "PE, Brazil" beside the role; hovering it peeks at where that is. */
export function Location({ label, caption }: { label: string; caption: string }) {
  const peek = usePeek();

  return (
    <>
      <span
        className={`inline-flex cursor-default items-center gap-1 text-muted underline decoration-rule decoration-dotted underline-offset-[0.22em] ${peek.raised}`}
        {...peek.handlers}
      >
        <MapPin className="size-3" strokeWidth={2} aria-hidden />
        {label}
      </span>
      {peek.layer(
        <>
          <img src={MAP} alt="" className="size-full object-cover" />
          <span
            className="map-pin"
            style={{ left: `${RECIFE.x}%`, top: `${RECIFE.y}%` }}
            aria-hidden
          />
        </>,
        <span className="flex flex-col gap-0.5">
          {caption}
          <a href={CREDIT} className="text-[0.625rem] opacity-60" tabIndex={-1}>
            Map: TUBS, CC BY-SA 3.0
          </a>
        </span>,
        "#c5e9fb",
        CARD_W - 12,
      )}
    </>
  );
}
