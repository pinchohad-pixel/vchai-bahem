/* global React, t */

/* Render a single body paragraph. Lines prefixed with "## " are rendered
   as a section heading. Otherwise plain <p>. Keeps the i18n payload
   as a flat `paras` array; the body's structure is encoded inside the
   strings, not in the React tree. */
function ArticlePara({ text, idx }) {
  if (typeof text !== 'string') return null;
  if (text.indexOf('## ') === 0) {
    return <h2 className="vh-article__h3" key={'h' + idx}>{text.slice(3)}</h2>;
  }
  /* A footnote marker written [^3] in the text is shown as a small raised number. */
  if (text.indexOf('[^') !== -1) {
    const parts = text.split(/\[\^(\d+)\]/);
    return (
      <p key={'p' + idx}>
        {parts.map((part, i) => (i % 2 === 1)
          ? <sup className="vh-article__fnref" key={'r' + i}>{part}</sup>
          : part)}
      </p>
    );
  }
  return <p key={'p' + idx}>{text}</p>;
}

/* Reading progress: a thin bar pinned to the top edge of the viewport.
   It measures progress through the ARTICLE (its parent section), not the whole
   document, so it is full when the end of the article reaches the bottom of
   the screen. Decorative only (aria-hidden); scroll-driven, so there is
   nothing to animate for people who prefer reduced motion. */
function ArticleProgress() {
  const barRef = React.useRef(null);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;
      const track = bar.parentNode;
      const article = track && track.parentNode;
      if (!article || !article.getBoundingClientRect) return;
      const scrolled = window.pageYOffset || document.documentElement.scrollTop || 0;
      const end = article.getBoundingClientRect().bottom + scrolled - window.innerHeight;
      const ratio = end > 0 ? Math.min(1, Math.max(0, scrolled / end)) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="vh-progress" aria-hidden="true">
      <div className="vh-progress__bar" ref={barRef} />
    </div>
  );
}

/* YouTube Lite: privacy-first embed.
   Renders a static thumbnail with a play button until the user clicks. Only
   then is an iframe to youtube-nocookie.com inserted — no requests to
   youtube.com are made on article load. Crucial for the V'Chai BaHem
   audience: Haredi LGBT readers must be able to read about a video without
   the very act of reading leaking identifying tracking data. */
function YouTubeLite({ url, title, playLabel }) {
  const [activated, setActivated] = React.useState(false);
  const [thumbFailed, setThumbFailed] = React.useState(false);

  const videoId = React.useMemo(() => {
    const s = url || '';
    const m = s.match(/[?&]v=([^&]+)/) || s.match(/youtu\.be\/([^?]+)/);
    return m ? m[1] : null;
  }, [url]);

  if (!videoId) return null;

  const thumbUrl = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
  const embedUrl = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&rel=0';

  if (activated) {
    return (
      <div className="vh-yt-embed vh-yt-embed--active">
        <iframe
          src={embedUrl}
          title={title || 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      className={'vh-yt-embed vh-yt-embed--placeholder' + (thumbFailed ? ' vh-yt-embed--nothumb' : '')}
      onClick={() => setActivated(true)}
      aria-label={(title ? title + ' — ' : '') + (playLabel || 'Play video')}
    >
      {!thumbFailed && (
        <img
          src={thumbUrl}
          alt=""
          className="vh-yt-embed__thumb"
          loading="lazy"
          onError={() => setThumbFailed(true)}
        />
      )}
      <span className="vh-yt-embed__playicon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
          <path d="M8.5 5.6v12.8a.6.6 0 0 0 .92.5l9.9-6.4a.6.6 0 0 0 0-1L9.42 5.1a.6.6 0 0 0-.92.5z" fill="currentColor" />
        </svg>
      </span>
    </button>
  );
}

function Article({ locale, article, onBack }) {
  if (!article) return null;

  const minutesUnit = t(locale, 'library.minutesReadSuffix');

  /* Cross-locale body resolution. The library pools articles from every
     locale, so a French article can be opened from the Hebrew library. The
     body must come from the article's OWN locale (so French stays French);
     the page chrome stays in the UI locale. */
  const bodyLocale = article.langCode || locale;
  const isCrossLang = bodyLocale !== locale;

  /* Everything that belongs to the article itself (topic, title, author,
     body) is set in the article's direction; interface text keeps the
     direction of the UI locale, isolated where the two meet. */
  const uiDir = (locale === 'he' || locale === 'yi') ? 'rtl' : 'ltr';
  const bodyDir = (bodyLocale === 'he' || bodyLocale === 'yi') ? 'rtl' : 'ltr';

  const bodyKey = article.bodyKey;
  const body = bodyKey ? t(bodyLocale, 'article.' + bodyKey) : null;
  const hasBody = body && typeof body === 'object' && Array.isArray(body.paras);

  const paras = hasBody ? body.paras : [];
  const footnotes = (hasBody && Array.isArray(body.footnotes)) ? body.footnotes : [];

  /* Legacy: the original flagship body used sub1/sub1Paras/sub2/sub2Paras.
     We still honor that shape so the existing Hebrew flagship keeps working
     without rewriting. New articles use the flat `paras` form. */
  const sub1 = hasBody ? body.sub1 : null;
  const sub1Paras = (hasBody && Array.isArray(body.sub1Paras)) ? body.sub1Paras : [];
  const sub2 = hasBody ? body.sub2 : null;
  const sub2Paras = (hasBody && Array.isArray(body.sub2Paras)) ? body.sub2Paras : [];

  const footnotesHeading = t(locale, 'article.footnotesHeading');
  const placeholderLine = t(locale, 'article.placeholder');

  /* Cross-language note text. Translated per UI locale. */
  const langLabels = t(locale, 'library.langLabels') || {};
  const articleLangName = langLabels[bodyLocale] || bodyLocale;
  const crossLangNote = isCrossLang ? buildCrossLangNote(locale, articleLangName) : '';

  const playLabel = (locale === 'he') ? 'לחץ לנגן'
    : (locale === 'fr') ? 'Lire la vidéo'
    : (locale === 'es') ? 'Reproducir el video'
    : (locale === 'yi') ? 'שפּילן דעם ווידעא'
    : 'Play video';

  const backLabel = t(locale, 'article.back');

  return (
    <section className="vh-article" aria-labelledby="vh-article-title">
      <ArticleProgress />
      <div className="container narrow">
        <button type="button" className="vh-btn vh-btn--ghost vh-btn--sm vh-article__back" onClick={onBack}>
          <span className="vh-arrow vh-arrow--back" aria-hidden="true" />
          {backLabel}
        </button>

        <div className="vh-article__head" lang={bodyLocale} dir={bodyDir}>
          <div className="vh-article__kicker">
            <span className="vh-tag vh-tag--sage">{article.topic}</span>
            <span className="vh-eyebrow" lang={locale} dir={uiDir}>
              {article.minutes} {minutesUnit}
            </span>
          </div>
          <h1 className="vh-article__title" id="vh-article-title">{article.title}</h1>
          {article.author && (
            <div className="vh-article__byline">{article.author}</div>
          )}
          <div className="vh-article__meta">
            <span lang={locale} dir={uiDir}>{t(locale, 'article.publishedMeta')}</span>
          </div>
        </div>

        <hr className="vh-rule vh-article__rule" />

        <blockquote className="vh-article__epigraph">
          <p lang="he" dir="rtl">
            {t(locale, 'hero.verseLine')}{' '}
            <strong className="vh-article__epigraph-emph">
              {t(locale, 'hero.verseEmph')}
            </strong>
          </p>
          <cite>{t(locale, 'hero.source')}</cite>
        </blockquote>

        {article.youtubeUrl && (
          <YouTubeLite url={article.youtubeUrl} title={article.title} playLabel={playLabel} />
        )}

        {isCrossLang && (
          <p className="vh-article__crosslang" lang={locale}>
            {crossLangNote}
          </p>
        )}

        {hasBody ? (
          <div
            className="vh-article__body"
            lang={bodyLocale}
            dir={bodyDir}
          >
            {paras.map((p, i) => <ArticlePara key={'p' + i} text={p} idx={i} />)}
            {sub1 && <h2 className="vh-article__h3">{sub1}</h2>}
            {sub1Paras.map((p, i) => <p key={'s1' + i}>{p}</p>)}
            {sub2 && <h2 className="vh-article__h3">{sub2}</h2>}
            {sub2Paras.map((p, i) => <p key={'s2' + i}>{p}</p>)}
            {footnotes.length > 0 && (
              <React.Fragment>
                <h2 className="vh-article__h3 vh-article__h3--footnotes">
                  {footnotesHeading || ''}
                </h2>
                {/* footnotesNumbered: each note already opens with the number it
                    has in the source, so the list adds no numbering of its own. */}
                <ol className={'vh-article__footnotes' + (body.footnotesNumbered ? ' vh-article__footnotes--plain' : '')}>
                  {footnotes.map((f, i) => <li key={'fn' + i}>{f}</li>)}
                </ol>
              </React.Fragment>
            )}
          </div>
        ) : (
          <div className="vh-article__body vh-article__body--pending">
            <p lang={bodyLocale} dir={bodyDir}>{article.desc}</p>
            <p className="vh-article__placeholder">
              {placeholderLine}
            </p>
          </div>
        )}

        {/* An item that summarises a text published elsewhere: the link to the source.
            rel="noreferrer" keeps the other site from learning which page the reader came from. */}
        {article.sourceUrl && (
          <aside className="vh-article__source" lang={locale} dir={uiDir}>
            <p className="vh-article__source-line">
              {t(locale, 'article.sourceLead')}{' '}
              <a
                className="vh-article__source-link"
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                lang={article.sourceLang || undefined}
              >
                <bdi>{article.sourceName || article.sourceUrl}</bdi>
              </a>
              {article.sourceLang && langLabels[article.sourceLang] && (
                <span className="vh-article__source-lang" lang={article.sourceLang}>
                  {' · '}{langLabels[article.sourceLang]}
                </span>
              )}
            </p>
            <p className="vh-article__source-note">{t(locale, 'article.sourceNote')}</p>
          </aside>
        )}

        <hr className="vh-rule vh-article__endrule" />
        <div className="vh-article__end">
          <button type="button" className="vh-btn vh-btn--secondary vh-article__endback" onClick={onBack}>
            <span className="vh-arrow vh-arrow--back" aria-hidden="true" />
            {backLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

/* Subtle inline note explaining the article body is in a different language
   than the page chrome. Phrased in the UI locale's own register. */
function buildCrossLangNote(uiLocale, articleLangName) {
  switch (uiLocale) {
    case 'he': return 'מאמר זה בשפת ' + articleLangName + '. החזרה לספרייה למעלה.';
    case 'en': return 'This article is in ' + articleLangName + '. Use the back link above to return to the library.';
    case 'fr': return 'Cet article est en ' + articleLangName + '. Utilisez le lien retour ci-dessus pour revenir à la bibliothèque.';
    case 'es': return 'Este artículo está en ' + articleLangName + '. Usa el enlace de regreso arriba para volver a la biblioteca.';
    case 'yi': return 'דער דאָזיקער אַרטיקל איז אויף ' + articleLangName + '. ניצט דעם צוריק־לינק אויבן צו זיך אומקערן צו דער ביבליאָטעק.';
    default:   return 'This article is in ' + articleLangName + '.';
  }
}

window.Article = Article;
