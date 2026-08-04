/* global React, t */

/* Render a single body paragraph. Lines prefixed with "## " are rendered
   as a section heading (h3). Otherwise plain <p>. Keeps the i18n payload
   as a flat `paras` array; the body's structure is encoded inside the
   strings, not in the React tree. */
function ArticlePara({ text, idx }) {
  if (typeof text !== 'string') return null;
  if (text.indexOf('## ') === 0) {
    return <h3 className="vh-article__h3" key={'h' + idx}>{text.slice(3)}</h3>;
  }
  return <p key={'p' + idx}>{text}</p>;
}

/* YouTube Lite: privacy-first embed.
   Renders a static thumbnail with a play button until the user clicks. Only
   then is an iframe to youtube-nocookie.com inserted — no requests to
   youtube.com are made on article load. Crucial for the V'Chai BaHem
   audience: Haredi LGBT readers must be able to read about a video without
   the very act of reading leaking identifying tracking data. */
function YouTubeLite({ url, title, playLabel }) {
  const [activated, setActivated] = React.useState(false);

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
      className="vh-yt-embed vh-yt-embed--placeholder"
      onClick={() => setActivated(true)}
      aria-label={(title ? title + ' — ' : '') + (playLabel || 'Play video')}
    >
      <img src={thumbUrl} alt="" className="vh-yt-embed__thumb" loading="lazy" />
      <span className="vh-yt-embed__playicon" aria-hidden="true">▶</span>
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

  return (
    <section className="vh-article">
      <div className="container narrow">
        <button type="button" className="vh-article__back" onClick={onBack}>
          {t(locale, 'article.back')}
        </button>
        <div className="vh-article__eyebrow">
          {article.topic} · {article.minutes} {minutesUnit}
        </div>
        <h1 className="vh-article__title">{article.title}</h1>
        {article.author && (
          <div className="vh-article__byline">{article.author}</div>
        )}
        <div className="vh-article__meta">{t(locale, 'article.publishedMeta')}</div>

        <blockquote className="vh-article__epigraph">
          <p lang="he" dir="rtl">
            {t(locale, 'hero.verseLine')}{' '}
            <strong style={{ color: 'var(--ink-body)', fontWeight: 700 }}>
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
            dir={bodyLocale === 'he' || bodyLocale === 'yi' ? 'rtl' : 'ltr'}
          >
            {paras.map((p, i) => <ArticlePara key={'p' + i} text={p} idx={i} />)}
            {sub1 && <h3 className="vh-article__h3">{sub1}</h3>}
            {sub1Paras.map((p, i) => <p key={'s1' + i}>{p}</p>)}
            {sub2 && <h3 className="vh-article__h3">{sub2}</h3>}
            {sub2Paras.map((p, i) => <p key={'s2' + i}>{p}</p>)}
            {footnotes.length > 0 && (
              <React.Fragment>
                <h3 className="vh-article__h3 vh-article__h3--footnotes">
                  {footnotesHeading || ''}
                </h3>
                <ol className="vh-article__footnotes">
                  {footnotes.map((f, i) => <li key={'fn' + i}>{f}</li>)}
                </ol>
              </React.Fragment>
            )}
          </div>
        ) : (
          <div className="vh-article__body">
            <p>{article.desc}</p>
            <p className="vh-article__placeholder" style={{ fontStyle: 'italic', color: 'var(--ink-soft)' }}>
              {placeholderLine}
            </p>
          </div>
        )}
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
