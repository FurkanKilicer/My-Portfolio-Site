const DEPTH = [2.4, 1.8, 1.2, 0.6];

/**
 * A logo as a thick piece of plastic, like the toys: the same shape stacked on itself.
 * `mark` is a symbol in public/tools.svg, `colour` "ink" follows the theme. Nothing is fetched until `drawn`.
 */
export function Mark({ mark, colour, drawn }: { mark: string; colour: string; drawn: boolean }) {
  const href = `/tools.svg#${mark}`;
  return (
    <svg
      aria-hidden
      viewBox="-1 -1 26 28.4"
      className="tool-mark"
      style={{ "--paint": colour === "ink" ? "var(--tool-ink)" : colour } as React.CSSProperties}
    >
      {drawn ? (
        <>
          <g className="tool-side">
            {DEPTH.map((y) => (
              <use key={y} href={href} y={y} width="24" height="24" />
            ))}
          </g>
          <use href={href} width="24" height="24" className="tool-top" />
        </>
      ) : null}
    </svg>
  );
}
