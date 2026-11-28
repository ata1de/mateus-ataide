import { Link, createFileRoute } from "@tanstack/react-router";

import { Page } from "@/components/Chrome";
import { Timeline } from "@/components/Timeline";
import type { Kind } from "@/lib/content";
import { useCopy } from "@/lib/prefs";

const SITE_URL = "https://mateusataide.com/";
const DESCRIPTION =
  "Where Mateus Ataide has worked and studied: Stone, Robbin, Amigo Tech and UFPE.";

export const Route = createFileRoute("/work")({
  component: Work,
  head: () => ({
    meta: [
      { title: "Work — Mateus Ataide" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Work — Mateus Ataide" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE_URL}work` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}work` }],
  }),
});

function Work() {
  const t = useCopy();
  const of = (kind: Kind) => t.entries.filter((entry) => entry.kind === kind);

  return (
    <Page tight>
      <Link to="/" className="text-sm text-muted transition-colors hover:text-ink">
        ← {t.back}
      </Link>

      <header className="blur-in mt-8">
        <h1 className="text-xl font-medium tracking-[-0.02em] text-ink">{t.work.title}</h1>
        <p className="mt-2 max-w-[52ch] text-base text-muted">{t.work.intro}</p>
      </header>

      <ul className="mt-10 space-y-1 -mx-3">
        {t.entries.map((entry, i) => (
          <li key={entry.slug} className="blur-in" style={{ animationDelay: `${0.08 * (i + 1)}s` }}>
            <Link
              to="/$slug"
              params={{ slug: entry.slug }}
              className="group flex gap-4 rounded-[12px] px-3 py-4 transition-colors hover:bg-ink/[0.035]"
            >
              <img
                src={`/logos/${entry.slug}.png`}
                alt=""
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-[9px] border border-rule bg-white object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-base font-medium text-ink">
                    {entry.name}
                    <span className="ml-1.5 inline-block text-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100">
                      →
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted tabular-nums">{entry.years}</span>
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">
                  {entry.roles?.[0]?.title ? `${entry.roles[0].title} · ` : ""}
                  {entry.blurb}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Timeline
        className="blur-in mt-14"
        groups={[
          { label: t.lists.work, entries: of("work") },
          { label: t.lists.school, entries: of("school") },
        ]}
        nowLabel={t.now}
      />
    </Page>
  );
}
