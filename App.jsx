/* global React, Header, Hero, Gates, Ticker, LibraryIndex, Article, Conversation, Submitted, About, Family, Professionals, Privacy, EmergencyFooter, Footer, parseRoute, buildRoute, swapLocale, LOCALE_META, t */
const { useState, useEffect } = React;

/* Find an article by id across every locale's library — used to bring an
   article back when the visitor presses the browser's Back / Forward. */
function vhFindArticleById(id) {
  if (!id || !window.LIBRARY_ARTICLES) return null;
  const locales = ['he', 'en', 'fr', 'es', 'yi'];
  for (let i = 0; i < locales.length; i++) {
    const list = window.LIBRARY_ARTICLES[locales[i]] || [];
    for (let j = 0; j < list.length; j++) {
      if (list[j] && list[j].id === id) return list[j];
    }
  }
  return null;
}

function App() {
  const [route, setRoute] = useState('home');
  const [article, setArticle] = useState(null);
  const [libraryInitialTopic, setLibraryInitialTopic] = useState(null);
  const [talkPrefill, setTalkPrefill] = useState('');

  const mainRef = React.useRef(null);
  /* The article being opened, readable at once (state lands a render later). */
  const articleRef = React.useRef(null);
  /* What the current browser-history entry stands for. */
  const historyRef = React.useRef({ route: 'home', articleId: null });
  const hasMountedRef = React.useRef(false);

  const { locale, page } = parseRoute(route);
  const meta = LOCALE_META[locale];
  const dir = meta.dir;
  const articleId = article ? article.id : null;

  /* Mirror page direction + lang to the document, so RTL/LTR cascades
     through every component (including ones we don't explicitly wrap). */
  useEffect(() => {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', locale);
    const title = t(locale, 'meta.documentTitle');
    if (title) document.title = title;
  }, [dir, locale]);

  /* Privacy-first visit counting (see analytics.js — dormant until a
     GoatCounter site code is configured; sends the route path only). */
  useEffect(() => {
    if (window.VH_ANALYTICS) window.VH_ANALYTICS.pageview('/' + route);
  }, [route]);

  /* History entry for a route. The address itself is never touched: the page
     a visitor is on lives only in the entry's state object, so no per-page
     URL is ever written to the address bar or the browser history. */
  const historyStateFor = (r) => {
    const a = articleRef.current;
    const isArticle = parseRoute(r).page === 'article';
    return { vh: true, route: r, articleId: (isArticle && a && a.id) ? a.id : null };
  };

  /* Back / Forward support. First load labels the entry we are on; every
     in-app navigation adds one (see navigate); popstate puts the page back
     without adding anything. Failures are swallowed — the site works
     without history, only the Back button then leaves it. */
  useEffect(() => {
    try {
      if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
      window.history.replaceState(historyStateFor(route), '');
    } catch (e) { /* history unavailable */ }

    const onPopState = (e) => {
      try {
        const st = e.state;
        if (!st || st.vh !== true || typeof st.route !== 'string') return;
        let nextRoute = st.route;
        const target = parseRoute(nextRoute);
        if (!LOCALE_META[target.locale]) return;
        let nextArticleId = null;
        if (target.page === 'article') {
          const found = vhFindArticleById(st.articleId);
          if (found) {
            articleRef.current = found;
            setArticle(found);
            nextArticleId = found.id;
          } else {
            /* The article is gone: show that locale's library instead. */
            nextRoute = buildRoute(target.locale, 'library');
          }
        }
        historyRef.current = { route: nextRoute, articleId: nextArticleId };
        setRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (err) { /* never let a history hiccup break the page */ }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  /* After every navigation (not on first load) hand focus to the new page's
     content, so keyboard and screen-reader users continue from there. */
  useEffect(() => {
    if (!hasMountedRef.current) { hasMountedRef.current = true; return; }
    const el = mainRef.current;
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) {
      try { el.focus(); } catch (e2) { /* focus is a courtesy, not a requirement */ }
    }
  }, [route, articleId]);

  const navigate = (newRoute) => {
    try {
      const next = historyStateFor(newRoute);
      const cur = historyRef.current;
      if (next.route !== cur.route || next.articleId !== cur.articleId) {
        historyRef.current = { route: next.route, articleId: next.articleId };
        window.history.pushState(next, '');
      }
    } catch (e) { /* history unavailable — navigation itself still works */ }
    setRoute(newRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  /* navigateInLocale: keep the locale of the current route. */
  const navigatePage = (newPage) => {
    if (newPage === 'library') setLibraryInitialTopic(null);
    if (newPage === 'conversation') setTalkPrefill('');
    navigate(buildRoute(locale, newPage));
  };

  /* Open an article. The ref is set before navigate() so the history entry
     it adds carries the NEW article's id (setArticle lands a render later). */
  const openArticle = (a, inLocale) => {
    articleRef.current = a;
    setArticle(a);
    navigate(buildRoute(inLocale, 'article'));
  };

  const onLangChange = (newLocale) => {
    // Switching to YI always lands on the YI landing.
    if (newLocale === 'yi') { navigate('yi'); return; }
    // Coming back from YI to anything else: land on home in that locale.
    if (locale === 'yi') { navigate(buildRoute(newLocale, 'home')); return; }
    // Otherwise keep the current page in the new locale.
    navigate(swapLocale(route, newLocale));
  };

  const onOpenLibraryTopic = (topic) => {
    setLibraryInitialTopic(topic);
    navigate(buildRoute(locale, 'library'));
  };

  const onOpenTalkPrefill = (pseudo) => {
    setTalkPrefill(pseudo || '');
    navigate(buildRoute(locale, 'conversation'));
  };

  /* Skip link: move to the content without writing "#main" into the address
     (and without adding a history entry). */
  const onSkipToContent = (e) => {
    const el = mainRef.current;
    if (!el) return; // let the plain anchor do its job
    e.preventDefault();
    try { el.focus({ preventScroll: true }); } catch (err) {
      try { el.focus(); } catch (err2) { /* ignore */ }
    }
    if (el.scrollIntoView) el.scrollIntoView();
  };

  /* Body per (locale, page). YI route uses the landing-only Landing.jsx. */
  let body = null;
  if (locale === 'yi') {
    body = (
      <React.Fragment>
        <Hero locale="yi" onNavigate={(p) => navigate(buildRoute('he', p))} />
        <Ticker
          locale="yi"
          onOpenArticle={(a) => openArticle(a, 'he')}
        />
        <Gates locale="yi" onNavigate={(p) => navigate(buildRoute('he', p))} />
      </React.Fragment>
    );
  } else if (page === 'home') {
    body = (
      <React.Fragment>
        <Hero locale={locale} onNavigate={navigatePage} />
        <Ticker
          locale={locale}
          onOpenArticle={(a) => openArticle(a, locale)}
        />
        <Gates locale={locale} onNavigate={navigatePage} />
      </React.Fragment>
    );
  } else if (page === 'library') {
    const allLabel = t(locale, 'library.optionAll');
    body = (
      <LibraryIndex
        locale={locale}
        key={(libraryInitialTopic || 'all') + ':' + locale}
        initialTopic={libraryInitialTopic || allLabel}
        onOpenArticle={(a) => openArticle(a, locale)}
      />
    );
  } else if (page === 'article') {
    body = <Article locale={locale} article={article} onBack={() => navigate(buildRoute(locale, 'library'))} />;
  } else if (page === 'conversation') {
    body = (
      <Conversation
        locale={locale}
        prefillPseudo={talkPrefill}
        onBack={() => navigate(buildRoute(locale, 'home'))}
        onSubmit={() => navigate(buildRoute(locale, 'submitted'))}
      />
    );
  } else if (page === 'submitted') {
    body = <Submitted locale={locale} onBack={() => navigate(buildRoute(locale, 'home'))} />;
  } else if (page === 'about') {
    body = <About locale={locale} />;
  } else if (page === 'family') {
    body = (
      <Family
        locale={locale}
        onOpenTalkPrefill={onOpenTalkPrefill}
        onOpenLibraryTopic={onOpenLibraryTopic}
      />
    );
  } else if (page === 'professionals') {
    body = <Professionals locale={locale} />;
  } else if (page === 'privacy') {
    body = <Privacy locale={locale} />;
  }

  return (
    <div className="page">
      <a className="vh-skip" href="#main" onClick={onSkipToContent}>{t(locale, 'ui.skipToContent')}</a>
      <Header
        currentPage={page}
        onNavigate={navigatePage}
        locale={locale}
        onLangChange={onLangChange}
      />
      <main id="main" tabIndex={-1} ref={mainRef}>{body}</main>
      <EmergencyFooter locale={locale} />
      <Footer locale={locale} onNavigate={navigatePage} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('app'));
root.render(<App />);
