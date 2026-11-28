import { Link, createFileRoute } from "@tanstack/react-router";

import { Page } from "@/components/Chrome";
import { LangTag } from "@/components/Prose";
import { posts, readingMinutes } from "@/content/posts";
import { formatDate } from "@/lib/utils";
import { useCopy, usePrefs } from "@/lib/prefs";

const SITE_URL = "https://mateusataide.com/";
const DESCRIPTION = "Articles by Mateus Ataide on cloud costs, APIs and mobile development.";

export const Route = createFileRoute("/writing/")({
  component: Writing,
  head: () => ({
    meta: [
      { title: "Articles — Mateus Ataide" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Articles — Mateus Ataide" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE_URL}writing` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}writing` }],
  }),
});

function Writing() {
  const t = useCopy();
  const { lang } = usePrefs();

  return (
    <Page tight>
      <Link to="/" className="text-sm text-muted transition-colors hover:text-ink">
        ← {t.back}
      </Link>

      <header className="blur-in mt-8">
        <h1 className="text-xl font-medium tracking-[-0.02em] text-ink">{t.writing.title}</h1>
        <p className="mt-2 max-w-[52ch] text-base text-muted">{t.writing.intro}</p>
      </header>

      <ul className="mt-10 divide-y divide-rule border-y border-rule">
        {posts.map((post, i) => (
          <li key={post.slug} className="blur-in" style={{ animationDelay: `${0.08 * (i + 1)}s` }}>
            <Link
              to="/writing/$slug"
              params={{ slug: post.slug }}
              className="group -mx-3 block rounded-[10px] px-3 py-5 transition-colors hover:bg-ink/[0.03]"
            >
              <span className="flex items-baseline justify-between gap-6">
                <span className="text-base leading-snug font-medium text-ink">{post.title}</span>
                <span className="shrink-0 text-sm text-muted tabular-nums">
                  {formatDate(post.date, lang)}
                </span>
              </span>
              <span className="mt-1.5 block max-w-[58ch] text-sm leading-relaxed text-muted">
                {post.summary}
              </span>
              <span className="mt-2.5 flex items-center gap-2 text-xs text-muted">
                <LangTag lang={post.lang} label={t.writing.langName[post.lang]} />
                <span>{t.writing.minRead(readingMinutes(post))}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
