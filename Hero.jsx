/* global React, t */

/* Hero logo. On modern browsers without reduced-motion, render the WebM video
   (animated tree-grow). On reduced-motion or browsers without WebM support,
   render the static SVG poster instead.

   Why WebM-only: WebM has ~97% browser support (Chrome/Firefox/Edge in full;
   Safari since iOS 14.5 / macOS Big Sur, April 2021). Older Safari falls
   through to the <img> fallback gracefully via the prefers-reduced-motion
   branch or via the video tag's intrinsic fallback behavior. We deliberately
   don't ship an MP4 fallback to keep the bundle small.

   The video has the plate colour (--plate) baked into its background, so it
   sits on the hero "plate" panel without a visible seam. */
function HeroLogo() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    /* Update if the user toggles their OS setting while the page is open. */
    const onChange = (e) => setReduced(e.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  const logoSvg = (window.__resources && window.__resources.logo) || '../../assets/logo.svg';
  const logoVideo = (window.__resources && window.__resources.logoAnimated) || '../../assets/logo-animated.webm';

  if (reduced) {
    return (
      <div className="vh-hero__logo">
        <img src={logoSvg} alt="V’Chai BaHem" />
      </div>
    );
  }

  return (
    <div className="vh-hero__logo">
      <video
        className="vh-hero__logo-video"
        autoPlay
        muted
        playsInline
        poster={logoSvg}
        aria-hidden="true"
      >
        <source src={logoVideo} type="video/webm" />
        {/* Browsers without WebM support fall through to the poster image,
            which is the static SVG of the same logo. */}
      </video>
    </div>
  );
}

/* Split the tagline into its sentences so the headline only ever wraps
   BETWEEN sentences ("We see you." / "We hear you. Here."), never inside one.
   The wording is untouched — the pieces are re-joined with single spaces. */
function vhHeroPhrases(text) {
  const out = [];
  let cur = [];
  String(text || '').split(/\s+/).forEach((word) => {
    if (!word) return;
    cur.push(word);
    if (/[.!?…]$/.test(word)) { out.push(cur.join(' ')); cur = []; }
  });
  if (cur.length) out.push(cur.join(' '));
  return out;
}

function Hero({ locale, onNavigate }) {
  const verseLine = t(locale, 'hero.verseLine');
  const verseEmph = t(locale, 'hero.verseEmph');
  const verseTranslation = t(locale, 'hero.verseTranslation');
  const source = t(locale, 'hero.source');
  const taglineLead = t(locale, 'hero.taglineLead');
  const taglineAccent = t(locale, 'hero.taglineAccent');
  const lede = t(locale, 'hero.lede');
  const canNavigate = typeof onNavigate === 'function';

  return (
    <section className="vh-hero" aria-labelledby="hero-tagline">
      <div className="container">
        <div className="vh-hero__grid">
          <div className="vh-hero__text">
            <div className="vh-hero__epigraph">
              <p className="vh-hero__verse" lang="he" dir="rtl">
                {verseLine}{' '}
                <span className="emph">{verseEmph}</span>
              </p>
              {verseTranslation && (
                <p className="vh-hero__verse-translation">{verseTranslation}</p>
              )}
              <p className="vh-hero__source">{source}</p>
            </div>

            <h1 id="hero-tagline" className="vh-hero__tagline">
              {vhHeroPhrases(taglineLead).map((phrase, i) => (
                <React.Fragment key={i}>
                  <span className="vh-hero__phrase">{phrase}</span>{' '}
                </React.Fragment>
              ))}
              <span className="vh-hero__phrase accent">{taglineAccent}</span>
            </h1>

            <p className="vh-hero__lede">{lede}</p>

            {canNavigate && (
              <div className="vh-hero__actions">
                <button
                  type="button"
                  className="vh-btn vh-btn--primary"
                  onClick={() => onNavigate('conversation')}
                >
                  {t(locale, 'gates.talkCta')}
                  <span className="vh-arrow" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--secondary"
                  onClick={() => onNavigate('library')}
                >
                  {t(locale, 'gates.libCta')}
                  <span className="vh-arrow" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="vh-hero__visual">
            <div className="vh-hero__plate">
              <HeroLogo />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

window.Hero = Hero;
