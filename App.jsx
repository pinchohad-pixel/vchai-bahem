/* global React, Header, Hero, Gates, LibraryIndex, Article, Conversation, Submitted, About, Family, Professionals, Privacy, Landing, EmergencyFooter, Footer, parseRoute, buildRoute, swapLocale, LOCALE_META, t */
const { useState, useEffect } = React;

function App() {
  const [route, setRoute] = useState('home');
  const [article, setArticle] = useState(null);
  const [libraryInitialTopic, setLibraryInitialTopic] = useState(null);
  const [talkPrefill, setTalkPrefill] = useState('');

  const { locale, page } = parseRoute(route);
  const meta = LOCALE_META[locale];
  const dir = meta.dir;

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

  const navigate = (newRoute) => {
    setRoute(newRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  /* navigateInLocale: keep the locale of the current route. */
  const navigatePage = (newPage) => {
    if (newPage === 'library') setLibraryInitialTopic(null);
    if (newPage === 'conversation') setTalkPrefill('');
    navigate(buildRoute(locale, newPage));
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

  /* Body per (locale, page). YI route uses the landing-only Landing.jsx. */
  let body = null;
  if (locale === 'yi') {
    body = (
      <React.Fragment>
        <Hero locale="yi" />
        <Ticker
          locale="yi"
          onOpenArticle={(a) => {
            setArticle(a);
            navigate(buildRoute('he', 'article'));
          }}
        />
        <Gates locale="yi" onNavigate={(p) => navigate(buildRoute('he', p))} />
      </React.Fragment>
    );
  } else if (page === 'home') {
    body = (
      <React.Fragment>
        <Hero locale={locale} />
        <Ticker
          locale={locale}
          onOpenArticle={(a) => {
            setArticle(a);
            navigate(buildRoute(locale, 'article'));
          }}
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
        onOpenArticle={(a) => {
          setArticle(a);
          navigate(buildRoute(locale, 'article'));
        }}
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
      <Header
        currentPage={page}
        onNavigate={navigatePage}
        locale={locale}
        onLangChange={onLangChange}
      />
      <main>{body}</main>
      <EmergencyFooter locale={locale} />
      <Footer locale={locale} onNavigate={navigatePage} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('app'));
root.render(<App />);
