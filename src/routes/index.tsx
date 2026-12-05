import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";

import avatar from "@/assets/avatar.jpg";
import { BrandIcon, Page } from "@/components/Chrome";
import { EntryLink } from "@/components/EntryLink";
import { Location } from "@/components/Location";
import { DreamTrip } from "@/components/Kamakura";
import { posts } from "@/content/posts";
import { contact } from "@/lib/content";
import { useCopy } from "@/lib/prefs";

const SITE_URL = "https://mateusataide.com/";

const DESCRIPTION =
  "Software engineer at Stone, from Recife, Brazil. Payments, distributed systems and the odd painted mountain.";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Mateus Ataide — Software Engineer" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Mateus Ataide — Software Engineer" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: SITE_URL },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
  }),
});

/** Staggers the blur-in of each block on the page. */
const step = (i: number) => ({ animationDelay: `${0.09 * i}s` }) as CSSProperties;

/**
 * Flexible room between blocks: it grows to spread the page down to the
 * landscape on tall screens and shrinks to `min` on short ones, so the home
 * page always fits without scrolling.
 */
function Gap({ min = 12, max = 48 }: { min?: number; max?: number }) {
  // On short screens the minimum shrinks too (min/8 vh is min px at 800px tall).
  return (
    <div
      aria-hidden
      className="flex-1"
      style={{ minHeight: `min(${min}px, ${min / 8}vh)`, maxHeight: max }}
    />
  );
}

// 14px on phones and on laptops shorter than 820px; 15px where there's room.
const PROSE =
  "text-sm leading-[1.6] text-pretty [@media(max-height:700px)]:leading-[1.5] text-ink-soft [@media(min-height:820px)]:sm:text-[0.9375rem] [@media(min-height:820px)]:sm:leading-[1.65]";

function Home() {
  const t = useCopy();

  return (
    <Page>
      <header className="blur-in flex items-center gap-3.5" style={step(0)}>
        <img
          src={avatar}
          alt="Mateus Ataide"
          width={44}
          height={44}
          className="size-11 rounded-full object-cover ring-1 ring-rule"
        />
        <div>
          <h1 className="text-base leading-tight font-medium text-ink">Mateus Ataide</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
            {t.role}
            <span aria-hidden>·</span>
            <Location label={t.home.label} caption={t.home.caption} />
          </p>
        </div>
      </header>

      <Gap min={16} max={56} />
      {t.intro.map((paragraph, p) => (
        // The first paragraph carries the dream-trip note in the left margin.
        <div key={p} className={p === 0 ? "relative" : "contents"}>
          {p > 0 && <Gap min={10} max={28} />}
          {p === 0 && (
            <DreamTrip note={t.dream.note} place={t.dream.place} className="hidden xl:block" />
          )}
          <p className={`blur-in ${PROSE}`} style={step(2 + p)}>
            {paragraph.map((part, i) => {
              if (typeof part === "string") return part;
              if ("b" in part)
                return (
                  <strong key={i} className="font-medium text-ink">
                    {part.b}
                  </strong>
                );
              if ("post" in part)
                return (
                  <Link
                    key={i}
                    to="/writing/$slug"
                    params={{ slug: part.post }}
                    className="hl text-ink"
                  >
                    {part.text}
                  </Link>
                );
              const entry = t.entries.find((item) => item.slug === part.slug);
              return entry ? <EntryLink key={i} entry={entry} /> : null;
            })}
          </p>
        </div>
      ))}
      <Gap min={10} max={28} />
      <FindMe className={`blur-in ${PROSE}`} style={step(2 + t.intro.length)} />

      <Gap min={16} max={56} />
      <nav
        aria-label={t.onSite.title}
        className="blur-in flex flex-wrap gap-x-5 gap-y-2"
        style={step(3 + t.intro.length)}
      >
        {t.onSite.items.map((item) => (
          <Link
            key={item.to}
            {...(item.to === "/ufpe"
              ? {
                  to: "/$slug" as const,
                  params: { slug: "ufpe" },
                  search: { from: "home" as const },
                }
              : { to: item.to })}
            title={item.desc}
            className="group flex items-center gap-2 text-base text-ink"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-[6px] border border-rule bg-paper text-xs font-medium text-ink-soft transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
              {item.letter}
            </span>
            <span className="hl">{item.label}</span>
            {item.to === "/writing" && (
              <span className="text-sm text-muted tabular-nums">{posts.length}</span>
            )}
          </Link>
        ))}
      </nav>
    </Page>
  );
}

function FindMe({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const t = useCopy();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
    } catch {
      // No clipboard (insecure context, denied): fall back to the mail client.
      location.href = `mailto:${contact.email}`;
    }
  };

  const social = "hl inline-flex items-center gap-1 text-ink";

  return (
    <p className={className} style={style}>
      {t.findMe.on}{" "}
      <a href={contact.x} target="_blank" rel="noreferrer" className={social}>
        <BrandIcon name="x" className="size-3.5" /> X
      </a>
      ,{" "}
      <a href={contact.github} target="_blank" rel="noreferrer" className={social}>
        <BrandIcon name="github" className="size-3.5" /> GitHub
      </a>
      ,{" "}
      <a href={contact.linkedin} target="_blank" rel="noreferrer" className={social}>
        <BrandIcon name="linkedin" className="size-3.5" /> LinkedIn
      </a>{" "}
      {t.findMe.or}{" "}
      <span className="relative inline-block">
        <button type="button" onClick={copy} title={t.findMe.copy} className="hl text-ink">
          {contact.email}
        </button>
        {copied && (
          <span
            role="status"
            className="toast absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-paper"
          >
            {t.findMe.copied}
          </span>
        )}
      </span>
      .
    </p>
  );
}
