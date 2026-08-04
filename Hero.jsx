/* global React, t */
const { useEffect, useState } = React;

/* Hero logo. On modern browsers without reduced-motion, render the WebM video
   (animated tree-grow). On reduced-motion or browsers without WebM support,
   render the static SVG poster instead.

   Why WebM-only: WebM has ~97% browser support (Chrome/Firefox/Edge in full;
   Safari since iOS 14.5 / macOS Big Sur, April 2021). Older Safari falls
   through to the <img> fallback gracefully via the prefers-reduced-motion
   branch or via the video tag's intrinsic fallback behavior. We deliberately
   don't ship an MP4 fallback to keep the bundle small. */
function HeroLogo() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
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
        <div className="vh-hero__logo-frame">
          <img src={logoSvg} alt="V’Chai BaHem" />
        </div>
      </div>
    );
  }

  return (
    <div className="vh-hero__logo">
      <div className="vh-hero__logo-frame">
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
    </div>
  );
}

function Hero({ locale }) {
  const verseLine = t(locale, 'hero.verseLine');
  const verseEmph = t(locale, 'hero.verseEmph');
  const verseTranslation = t(locale, 'hero.verseTranslation');
  const source = t(locale, 'hero.source');
  const taglineLead = t(locale, 'hero.taglineLead');
  const taglineAccent = t(locale, 'hero.taglineAccent');
  const lede = t(locale, 'hero.lede');

  return (
    <section className="vh-hero" aria-labelledby="hero-tagline">
      <div className="container">
        <p className="vh-hero__verse" lang="he" dir="rtl">
          {verseLine}{' '}
          <span className="emph">{verseEmph}</span>
        </p>
        {verseTranslation && (
          <div className="vh-hero__verse-translation">{verseTranslation}</div>
        )}
        <div className="vh-hero__source">{source}</div>

        <HeroLogo />

        <h1 id="hero-tagline" className="vh-hero__tagline">
          {taglineLead} <span className="accent">{taglineAccent}</span>
        </h1>
        <p className="vh-hero__lede">{lede}</p>
      </div>
    </section>
  );
}

window.Hero = Hero;
