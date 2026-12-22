/* global React, t, LIBRARY_ARTICLES */
const { useState, useMemo } = React;

/* Editorial pictograms. 20×20 grid, stroke 1.5, currentColor. Keyed by mediaKey. */
const ICONS_BY_KEY = {
  'text': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5h10M5 9h10M5 13h7" />
    </svg>
  ),
  'audio': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4 L6 8 H3 V12 H6 L11 16 Z" />
      <path d="M13.5 7c1 1 1 5 0 6M15.5 5.2c2 1.8 2 7.8 0 9.6" />
    </svg>
  ),
  'video': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" rx="1.5" />
      <path d="M9 8.5 L13 10 L9 11.5 Z" />
    </svg>
  ),
  'slides': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="4" width="14" height="10" rx="1.5" />
      <path d="M7 17h6M10 14v3" />
    </svg>
  ),
  'link': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M8.5 5H5v10h10v-3.5M11.5 4.5h4v4M15.5 4.5 9 11" />
    </svg>
  ),
  'source-page': (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M4 5.5C4 5 4.5 4 6 4h4v12H6c-1 0-2 .3-2 1V5.5z" />
      <path d="M16 5.5C16 5 15.5 4 14 4h-4v12h4c1 0 2 .3 2 1V5.5z" />
    </svg>
  ),
};

/* Media type → shared tag tint (see css/tokens.css). The colour only repeats
   what the icon and the label already say. */
const VH_LIB_MEDIA_TINT = {
  'text': '',
  'slides': '',
  'link': '',
  'source-page': ' vh-tag--sage',
  'audio': ' vh-tag--lavender',
  'video': ' vh-tag--sky',
};

function FilterRow({ name, label, options, value, onChange, optionLang }) {
  const labelId = 'vh-filter-' + name;
  const chipsRef = React.useRef(null);

  /* On narrow screens the options sit in ONE horizontally scrollable row.
     Keep the selected option in view (the language preset, or a topic handed
     over from another page). Only the row itself is scrolled, never the page. */
  React.useEffect(() => {
    const row = chipsRef.current;
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    const chip = row.querySelector('[aria-pressed="true"]');
    if (!chip) return;
    const r = row.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const edge = 24;
    if (c.left < r.left + edge || c.right > r.right - edge) {
      row.scrollLeft += (c.left + c.width / 2) - (r.left + r.width / 2);
    }
  }, [value]);

  return (
    <div className="vh-filterrow" role="group" aria-labelledby={labelId}>
      <div className="vh-filterrow__label vh-eyebrow" id={labelId}>{label}</div>
      <div className="vh-filterrow__chips" ref={chipsRef}>
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            className={'vh-chip vh-filter' + (value === o.key ? ' is-active' : '')}
            onClick={() => onChange(o.key)}
            aria-pressed={value === o.key}
            lang={optionLang && o.key !== 'all' ? o.key : undefined}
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
  const mediaKey = item.mediaKey || 'text';
  /* Topic, title and description are written in the article's own language,
     so that part of the card is set in the article's direction; the footer
     (attribution, reading time) stays in the direction of the interface. */
  const itemDir = item.langCode
    ? ((item.langCode === 'he' || item.langCode === 'yi') ? 'rtl' : 'ltr')
    : undefined;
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
      <div className="vh-libcard__main" lang={item.langCode || undefined} dir={itemDir}>
        <div className="vh-libcard__top">
          <span className={'vh-tag' + (VH_LIB_MEDIA_TINT[mediaKey] || '') + ' vh-libcard__media vh-libcard__media--' + mediaKey}>
            {ICONS_BY_KEY[mediaKey] || ICONS_BY_KEY['text']}
            <span className="vh-libcard__media-label">{item.media}</span>
          </span>
          {isCrossLang && (
            <span
              className="vh-libcard__langchip"
              lang={item.langCode}
              aria-label={crossLangLabel}
            >
              {crossLangLabel}
            </span>
          )}
        </div>
        <div className="vh-libcard__topic vh-eyebrow">{item.topic}</div>
        <h2 className="vh-libcard__title">{item.title}</h2>
        <p className="vh-libcard__desc">{item.desc}</p>
      </div>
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
    <section className="vh-library" aria-labelledby="vh-library-title">
      <div className="container">
        <div className="vh-pagehead">
          <h1 className="vh-pagehead__title" id="vh-library-title">{t(locale, 'library.title')}</h1>
          <p className="vh-pagehead__lede">{t(locale, 'library.lede')}</p>
        </div>

        <div className="vh-filterbar" role="group" aria-label={t(locale, 'library.filterAria')}>
          <FilterRow name="topic" label={t(locale, 'library.filters.topic')} options={topicOptions} value={topic} onChange={setTopic} />
          <FilterRow name="media" label={t(locale, 'library.filters.media')} options={mediaOptions} value={media} onChange={setMedia} />
          <FilterRow name="lang"  label={t(locale, 'library.filters.lang')}  options={langOptions}  value={lang}  onChange={setLang} optionLang />

          <div className="vh-filterbar__foot">
            <span className="vh-filterbar__count" role="status">
              {filtered.length === pool.length
                ? (typeof countAll === 'function' ? countAll(pool.length) : '')
                : (typeof countSome === 'function' ? countSome(filtered.length, pool.length) : '')}
            </span>
            {filtersActive && (
              <button type="button" className="vh-btn vh-btn--ghost vh-btn--sm vh-filterbar__clear" onClick={onClear}>
                {t(locale, 'library.clear')}
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 && (
          <ul className="vh-libgrid">
            {filtered.map((it) => (
              <li key={it.id}>
                <LibraryCard locale={locale} item={it} onOpen={onOpenArticle} />
              </li>
            ))}
          </ul>
        )}

        {filtered.length === 0 && (
          <div className="vh-libempty">
            <p>{t(locale, 'library.empty')}</p>
            <button type="button" className="vh-btn vh-btn--secondary vh-btn--sm" onClick={onClear}>
              {t(locale, 'library.clear')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

window.LibraryIndex = LibraryIndex;
