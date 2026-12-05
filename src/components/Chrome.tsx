import { Link } from "@tanstack/react-router";
import { MousePointerClick } from "lucide-react";
import { useState } from "react";

import { Mountains } from "@/components/Mountains";
import { type Lang } from "@/lib/content";
import { useCopy, usePrefs } from "@/lib/prefs";

const LANGS: Lang[] = ["en", "pt"];

/** The reading column every page shares. */
export const COLUMN = "mx-auto w-full max-w-[600px] px-6 sm:px-8";

/** Shared page frame: a narrow left-aligned column with the bar on top, the landscape below. */
export function Page({
  children,
  tight = false,
}: {
  children: React.ReactNode;
  /** Inner pages sit closer to the bar; the home page keeps the airy opening. */
  tight?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className={`${COLUMN} flex flex-1 flex-col`}>
        <TopBar />
        <main
          className={
            tight
              ? "pt-10 pb-20 sm:pt-14"
              : "flex flex-1 flex-col pt-[clamp(8px,3vh,72px)] pb-[clamp(8px,3.5vh,96px)] sm:pt-[clamp(8px,5vh,72px)] sm:pb-[clamp(8px,6vh,96px)] [@media(max-height:640px)]:pt-[3vh] [@media(max-height:640px)]:pb-[3vh]"
          }
        >
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}

function TopBar() {
  const { lang, setLang, theme, toggleTheme } = usePrefs();
  const t = useCopy();

  return (
    <header className="flex items-center justify-between pt-7 text-sm text-muted [@media(max-height:640px)]:pt-4">
      <Link to="/" className="text-ink transition-opacity hover:opacity-70">
        Mateus Ataide
      </Link>

      <div className="flex items-center gap-4">
        <div className="flex gap-2" role="group" aria-label="Language">
          {LANGS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setLang(option)}
              aria-pressed={lang === option}
              className={lang === option ? "text-ink" : "transition-colors hover:text-ink"}
            >
              {option === "en" ? "En" : "Pt"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t.theme.light : t.theme.dark}
          title={theme === "dark" ? t.theme.light : t.theme.dark}
          className="grid size-6 place-items-center transition-colors hover:text-ink"
        >
          {/* A half-filled disc: the filled side is the theme you'd switch to. */}
          <svg viewBox="0 0 16 16" className="size-[15px]" aria-hidden>
            <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}

const ICONS = {
  x: "M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.4l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z",
  github:
    "M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z",
  linkedin:
    "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z",
  medium:
    "M13.5 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm7.1 0c0 3.4-1.45 6.2-3.25 6.2S14.1 15.4 14.1 12s1.46-6.2 3.25-6.2 3.25 2.8 3.25 6.2ZM24 12c0 3.05-.51 5.52-1.14 5.52-.63 0-1.14-2.47-1.14-5.52s.51-5.52 1.14-5.52C23.49 6.48 24 8.95 24 12Z",
};

export function BrandIcon({
  name,
  className = "size-4",
}: {
  name: keyof typeof ICONS;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

const SCENE_HEIGHT =
  "h-[140px] w-full sm:h-[clamp(120px,min(22vw,21vh),320px)] [@media(min-height:700px)]:sm:h-[clamp(150px,min(22vw,30vh),440px)] [@media(min-height:880px)]:sm:h-[clamp(150px,min(22vw,34vh),440px)]";

/**
 * The landscape, captioned with where the painting's view was taken, and a
 * "click here" pinned on the main mountain until the visitor's first click.
 */
function Footer() {
  const t = useCopy();
  const [hint, setHint] = useState(true);

  return (
    <footer className="relative mt-2 text-sm">
      <Mountains className={SCENE_HEIGHT} onPlay={() => setHint(false)}>
        {/* Clicks fall through it to the mountain, so clicking "here" adds a climber. */}
        <p className="play-hint" data-show={hint || undefined} aria-hidden>
          <MousePointerClick className="size-3.5" strokeWidth={2} />
          <span className="pointer-fine">{t.play.click}</span>
          <span className="pointer-coarse">{t.play.tap}</span>
        </p>
      </Mountains>
      <p className="sand-writing pointer-events-none absolute right-4 bottom-3 font-medium sm:right-6 sm:bottom-4">
        Chile — Laguna del Inca
      </p>
    </footer>
  );
}
