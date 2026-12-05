/**
 * A margin note beside the bio on wide screens: "my next dream trip", in
 * hand, over a Kamakura travel poster torn into three strips that sit a
 * little apart, like one that came apart in a pocket. Hovering puts it back
 * together.
 */
export function DreamTrip({
  note,
  place,
  className = "",
}: {
  note: string;
  place: string;
  className?: string;
}) {
  return (
    <aside className={`dream ${className}`} aria-label={`${note}: ${place}`}>
      <p className="dream-note">
        {note}
        <svg className="dream-arrow" viewBox="0 0 60 40" aria-hidden>
          <path d="M4 6 C 22 4, 40 12, 46 32" />
          <path d="M38 27 L 46 33 L 50 23" />
        </svg>
      </p>
      <div className="dream-photo" aria-hidden>
        {["a", "b", "c"].map((piece) => (
          <span key={piece} className={`dream-piece dream-piece-${piece}`}>
            <span />
          </span>
        ))}
      </div>
      <p className="dream-place">{place}</p>
    </aside>
  );
}
