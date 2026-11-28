import type { Block, ListItem } from "@/content/posts";

/**
 * Renders a transcribed post. The inline HTML comes from files in this repo
 * (see content/posts/types.ts), never from visitors, so it is set directly.
 */
export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}

function html(value: string) {
  return { __html: value };
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p dangerouslySetInnerHTML={html(block.html)} />;
    case "lead":
      return <p className="lead" dangerouslySetInnerHTML={html(block.html)} />;
    case "h2":
      return <h2 dangerouslySetInnerHTML={html(block.html)} />;
    case "h3":
      return <h3 dangerouslySetInnerHTML={html(block.html)} />;
    case "quote":
      return <blockquote dangerouslySetInnerHTML={html(block.html)} />;
    case "code":
      return (
        <pre tabIndex={0}>
          <code>{block.code}</code>
        </pre>
      );
    case "img":
      return (
        <figure>
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
        </figure>
      );
    case "ul":
      return (
        <ul>
          {block.items.map((item, i) => (
            <Item key={i} item={item} />
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol>
          {block.items.map((item, i) => (
            <Item key={i} item={item} />
          ))}
        </ol>
      );
  }
}

function Item({ item }: { item: ListItem }) {
  if (typeof item === "string") return <li dangerouslySetInnerHTML={html(item)} />;
  return (
    <li>
      <span dangerouslySetInnerHTML={html(item.html)} />
      <ul>
        {item.items.map((child, i) => (
          <li key={i} dangerouslySetInnerHTML={html(child)} />
        ))}
      </ul>
    </li>
  );
}

export function LangTag({ lang, label }: { lang: string; label: string }) {
  return (
    <span
      title={label}
      className="rounded-[4px] border border-rule px-1.5 py-px font-medium tracking-wide text-ink-soft uppercase"
    >
      {lang}
    </span>
  );
}
