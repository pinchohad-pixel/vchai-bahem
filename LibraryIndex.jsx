/* global React, t, LIBRARY_ARTICLES */
const { useState, useMemo } = React;

/* Editorial pictograms. 20×20, stroke 1.25, currentColor. Keyed by mediaKey. */
const ICONS_BY_KEY = {
  'text': (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5h10M5 9h10M5 13h7" />
    </svg>
  ),
  'audio': (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4 L6 8 H3 V12 H6 L11 16 Z" />
      <path d="M13.5 7c1 1 1 5 0 6M15.5 5.2c2 1.8 2 7.8 0 9.6" />
    </svg>
  ),
  'video': (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" />
      <path d="M9 8.5 L13 10 L9 11.5 Z" />
    </svg>
  ),
  'slides': (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="14" height="10" />
      <path d="M7 17h6M10 14v3" />
    </svg>
  ),
  'source-page': (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M4 5.5C4 5 4.5 4 6 4h4v12H6c-1 0-2 .3-2 1V5.5z" />
      <path d="M16 5.5C16 5 15.5 4 14 4h-4v12h4c1 0 2 .3 2 1V5.5z" />
    </svg>
  ),
};

function FilterRow({ label, options, value, onChange }) {
  return (
    <div className="vh-filterrow">
      <div className="vh-filterrow__label">{label}</div>
      <div className="vh-filterrow__chips">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            className={'vh-filter' + (value === o.key ? ' is-active' : '')}
            onClick={() => onChange(o.key)}
            aria-pressed={value === o.key}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function LibraryCard({ locale, item, onOpen }) {
  const attrs = t(locale, 'library.attributions') || {};
  const attribution = attrs[item.attrKey] || '';
  const minutesUnit = t(locale, 'library.minutesUnit');
  const isCrossLang = item.langCode && item.langCode !== locale;
  /* Resolve the langLabel in the UI locale so a French article in the Hebrew
     library shows the Hebrew word for "French" — that's how the visitor's
     mental model of language names work. */
  const langLabels = t(locale, 'library.langLabels') || {};
  const crossLangLabel = isCrossLang ? (langLabels[item.langCode] || item.lang) : '';
  return (
    <article
      className={'vh-libcard' + (isCrossLang ? ' vh-libcard--crosslang' : '')}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(item);
        }
      }}
    >
      <div
        className={'vh-libcard__media vh-libcard__media--' + (item.mediaKey || 'text')}
        aria-label={item.media}
      >
        {ICONS_BY_KEY[item.mediaKey] || ICONS_BY_KEY['text']}
        <span className="vh-libcard__media-label">{item.media}</span>
      </div>
      {isCrossLang && (
        <span
          className="vh-libcard__langchip"
          lang={item.langCode}
          aria-label={crossLangLabel}
        >
          {crossLangLabel}
        </span>
      )}
      <div className="vh-libcard__topic">{item.topic}</div>
      <h3 className="vh-libcard__title">{item.title}</h3>
      <p className="vh-libcard__desc">{item.desc}</p>
      <div className="vh-libcard__foot">
        <span className={'vh-libcard__attr vh-libcard__attr--' + (item.attrKey || 'team')}>{attribution}</span>
        <span className="vh-libcard__meta">
          {item.minutes} {minutesUnit} · {item.lang}
        </span>
      </div>
    </article>
  );
}

function LibraryIndex({ locale, onOpenArticle, initialTopic }) {
  const ALL = 'all';

  /* Pool all articles across locales. Each carries its own topicKey, mediaKey,
     langCode so we can filter on canonical identifiers and show every article
     in every locale's library, with the current UI locale's filter preset. */
  const pool = useMemo(() => {
    const out = [];
    for (const loc of ['he', 'en', 'fr', 'es', 'yi']) {
      const arr = (LIBRARY_ARTICLES && LIBRARY_ARTICLES[loc]) || [];
      for (const a of arr) out.push(a);
    }
    return out;
  }, []);

  /* Filter options for each axis: build from the i18n label maps.
     The "All" option goes first; canonical key 'all' lives in our filter state. */
  const allLabel = t(locale, 'library.optionAll');
  const topicLabels = t(locale, 'library.topicLabels') || {};
  const mediaLabels = t(locale, 'library.mediaLabels') || {};
  const langLabels  = t(locale, 'library.langLabels')  || {};

  const topicOptions = [{ key: ALL, label: allLabel },
    ...Object.entries(topicLabels).map(([key, label]) => ({ key, label }))];
  const mediaOptions = [{ key: ALL, label: allLabel },
    ...Object.entries(mediaLabels).map(([key, label]) => ({ key, label }))];
  const langOptions = [{ key: ALL, label: allLabel },
    ...Object.entries(langLabels).map(([key, label]) => ({ key, label }))];

  /* initialTopic from caller is a localized label (Family/משפחה/etc).
     Resolve back to a canonical key for our state. */
  const initialTopicKey = useMemo(() => {
    if (!initialTopic || initialTopic === allLabel) return ALL;
    for (const [k, v] of Object.entries(topicLabels)) {
      if (v === initialTopic) return k;
    }
    return ALL;
  }, [initialTopic, allLabel, topicLabels]);

  const [topic, setTopic] = useState(initialTopicKey);
  const [media, setMedia] = useState(ALL);
  /* Default: language filter preset to the visitor's UI locale.
     Clicking "All" on the language axis reveals every article in every language. */
  const [lang, setLang] = useState(locale);

  const filtered = useMemo(() => {
    return pool.filter((a) =>
      (topic === ALL || a.topicKey === topic) &&
      (media === ALL || a.mediaKey === media) &&
      (lang === ALL || a.langCode === lang)
    );
  }, [topic, media, lang, pool]);

  const onClear = () => { setTopic(ALL); setMedia(ALL); setLang(locale); };
  const filtersActive = topic !== ALL || media !== ALL || lang !== locale;

  const countAll = t(locale, 'library.countAll');
  const countSome = t(locale, 'library.countSome');

  return (
    <section className="vh-library">
      <div className="container">
        <div className="vh-section-head">
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'library.title')}</h2>
        </div>

        <p className="vh-library__lede">{t(locale, 'library.lede')}</p>

        <div className="vh-divider" aria-hidden="true">
          <div className="vh-divider__rule" />
          <div className="vh-divider__diamond" />
          <div className="vh-divider__rule" />
        </div>

        <div className="vh-filterbar" role="group" aria-label={t(locale, 'library.filterAria')}>
          <FilterRow label={t(locale, 'library.filters.topic')} options={topicOptions} value={topic} onChange={setTopic} />
          <FilterRow label={t(locale, 'library.filters.media')} options={mediaOptions} value={media} onChange={setMedia} />
          <FilterRow label={t(locale, 'library.filters.lang')}  options={langOptions}  value={lang}  onChange={setLang} />

          <div className="vh-filterbar__foot">
            <span className="vh-filterbar__count">
              {filtered.length === pool.length
                ? (typeof countAll === 'function' ? countAll(pool.length) : '')
                : (typeof countSome === 'function' ? countSome(filtered.length, pool.length) : '')}
            </span>
            {filtersActive && (
              <button type="button" className="vh-filterbar__clear" onClick={onClear}>
                {t(locale, 'library.clear')}
              </button>
            )}
          </div>
        </div>

        <ul className="vh-libgrid">
          {filtered.map((it) => (
            <li key={it.id}>
              <LibraryCard locale={locale} item={it} onOpen={onOpenArticle} />
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <div className="vh-libempty">
            <p>{t(locale, 'library.empty')}</p>
          </div>
        )}
      </div>
    </section>
  );
}

window.LibraryIndex = LibraryIndex;
