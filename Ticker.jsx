/* global React, t */

/* ─── Content ticker ───
   A slow, continuously-scrolling strip of Beit Midrash items, shown on the
   home page between the hero and the gates. Each item opens its article
   directly (same flow as the library cards).

   Accessibility / motion:
   - Pauses on hover and on keyboard focus (focus-within).
   - Under prefers-reduced-motion the animation is disabled and the strip
     becomes a normal horizontally-scrollable list (no duplicated items).
   - The duplicated loop copy is aria-hidden and removed from tab order.
   - Direction-aware: RTL locales (he/yi) scroll rightward, LTR leftward.
*/

function usePrefersReducedMotionT() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(!!mq.matches);
    onChange();
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else if (mq.removeListener) mq.removeListener(onChange);
    };
  }, []);
  return reduced;
}

function Ticker({ locale, onOpenArticle }) {
  const items = (window.LIBRARY_ARTICLES && window.LIBRARY_ARTICLES[locale]) || [];
  const reduced = usePrefersReducedMotionT();
  if (!items.length || typeof onOpenArticle !== 'function') return null;

  const title = t(locale, 'ticker.title');
  const aria = t(locale, 'ticker.ariaLabel') || title;

  /* Seamless loop needs two identical halves; skip the copy when static. */
  const loop = !reduced;
  const track = loop ? items.concat(items) : items;

  /* ~5s of travel per item, minimum 40s — slow and calm by design. */
  const duration = Math.max(40, items.length * 5);

  return (
    <section className="vh-ticker" aria-label={aria}>
      <div className="container">
        <h2 className="vh-ticker__title">
          <span className="vh-ticker__mark" aria-hidden="true" />
          {title}
        </h2>
      </div>
      <div className={'vh-ticker__viewport' + (loop ? '' : ' vh-ticker__viewport--static')}>
        <ul
          className={'vh-ticker__track' + (loop ? ' vh-ticker__track--anim' : '')}
          style={loop ? { animationDuration: duration + 's' } : undefined}
        >
          {track.map((it, i) => {
            const isCopy = loop && i >= items.length;
            return (
              <li
                key={it.id + ':' + i}
                className="vh-ticker__cell"
                aria-hidden={isCopy ? 'true' : undefined}
              >
                <button
                  type="button"
                  className="vh-ticker__item"
                  tabIndex={isCopy ? -1 : 0}
                  onClick={() => onOpenArticle(it)}
                >
                  <span className="vh-ticker__topic vh-tag vh-tag--sage">{it.topic}</span>
                  <span className="vh-ticker__name">{it.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

window.Ticker = Ticker;
