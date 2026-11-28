import { Link, createFileRoute, notFound } from "@tanstack/react-router";

import { Page } from "@/components/Chrome";
import { LangTag, Prose } from "@/components/Prose";
import { posts, readingMinutes } from "@/content/posts";
import { useCopy, usePrefs } from "@/lib/prefs";
import { formatDate } from "@/lib/utils";

const SITE_URL = "https://mateusataide.com/";

export const Route = createFileRoute("/writing/$slug")({
  component: Article,
  loader: ({ params }) => {
    const post = posts.find((item) => item.slug === params.slug);
    if (!post) throw notFound();
    return {
      title: post.title,
      summary: post.summary,
      medium: post.medium,
      cover: post.blocks.find((b) => b.type === "img"),
    };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};
    const title = `${loaderData.title} — Mateus Ataide`;
    const cover =
      loaderData.cover?.type === "img" ? `${SITE_URL}${loaderData.cover.src.slice(1)}` : undefined;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.summary },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `${SITE_URL}writing/${params.slug}` },
        ...(cover ? [{ property: "og:image", content: cover }] : []),
      ],
      // Medium had it first, so search engines are pointed there.
      links: [{ rel: "canonical", href: loaderData.medium }],
    };
  },
});

function Article() {
  const { slug } = Route.useParams();
  const t = useCopy();
  const { lang } = usePrefs();

  const index = posts.findIndex((item) => item.slug === slug);
  const post = posts[index];
  const next = posts[(index + 1) % posts.length];

  return (
    <Page tight>
      <Link to="/writing" className="text-sm text-muted transition-colors hover:text-ink">
        ← {t.backWriting}
      </Link>

      <article key={slug} lang={post.lang === "pt" ? "pt-BR" : "en"} className="mt-8">
        <header className="blur-in">
          <h1 className="text-[2rem] leading-[1.12] font-medium tracking-[-0.03em] text-balance text-ink sm:text-[2.375rem]">
            {post.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            <time dateTime={post.date} className="tabular-nums">
              {formatDate(post.date, lang, true)}
            </time>
            <span aria-hidden>·</span>
            <span>{t.writing.minRead(readingMinutes(post))}</span>
            <span aria-hidden>·</span>
            <LangTag lang={post.lang} label={t.writing.langName[post.lang]} />
          </p>
        </header>

        <div className="blur-in mt-10" style={{ animationDelay: "0.12s" }}>
          <Prose blocks={post.blocks} />
        </div>

        <footer className="mt-14 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-rule pt-6 text-sm text-muted">
          <a href={post.medium} target="_blank" rel="noreferrer" className="hl text-ink">
            {t.writing.original} ↗
          </a>
          <span className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-rule px-2 py-0.5 text-xs">
                {tag}
              </span>
            ))}
          </span>
        </footer>
      </article>

      {posts.length > 1 && (
        <nav className="mt-16 text-base">
          <span className="text-muted">{t.next}: </span>
          <Link to="/writing/$slug" params={{ slug: next.slug }} className="hl text-ink">
            {next.title}
          </Link>
        </nav>
      )}
    </Page>
  );
}
