/* global React, LanguageSwitcher, t */

/* ─── Site header ───
   One sticky row: brand · navigation · language (· menu button below 1024px).
   The six links live in a single <nav> that is an inline row on desktop and a
   panel under the header on small screens — so every `a[href="#id"]` is always
   in the DOM, whether the menu is open or not. */

function VhMenuIcon({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7.5h16M4 12h16M4 16.5h16" />}
    </svg>
  );
}

function Header({ currentPage, onNavigate, locale, onLangChange }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const navRef = React.useRef(null);
  const menuBtnRef = React.useRef(null);

  const nav = [
    { id: 'home', label: t(locale, 'header.nav.home') },
    { id: 'library', label: t(locale, 'header.nav.library') },
    { id: 'conversation', label: t(locale, 'header.nav.conversation') },
    { id: 'family', label: t(locale, 'header.nav.family') },
    { id: 'professionals', label: t(locale, 'header.nav.professionals') },
    { id: 'about', label: t(locale, 'header.nav.about') },
  ];

  /* Yiddish is landing-only: no page links, so no navigation and no menu. */
  const hasNav = locale !== 'yi';

  /* Any navigation or language change closes the menu. */
  React.useEffect(() => { setMenuOpen(false); }, [currentPage, locale]);

  /* While open: step into the panel (its links precede the menu button in
     the document, so focus is moved there rather than left behind), close on
     Escape and on a press outside the panel. */
  React.useEffect(() => {
    if (!menuOpen) return undefined;
    const first = navRef.current && navRef.current.querySelector('a');
    if (first) {
      try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
    }
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        setMenuOpen(false);
        if (menuBtnRef.current) menuBtnRef.current.focus();
      }
    };
    const onPress = (e) => {
      const inPanel = navRef.current && navRef.current.contains(e.target);
      const inButton = menuBtnRef.current && menuBtnRef.current.contains(e.target);
      if (!inPanel && !inButton) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPress);
    document.addEventListener('touchstart', onPress, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPress);
      document.removeEventListener('touchstart', onPress, { passive: true });
    };
  }, [menuOpen]);

  /* Growing the window to the desktop layout dismisses a menu left open. */
  React.useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => { if (e.matches) setMenuOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else if (mq.removeListener) mq.removeListener(onChange);
    };
  }, []);

  const go = (id) => (e) => {
    e.preventDefault();
    if (menuOpen) {
      setMenuOpen(false);
      /* The link is about to be hidden with its panel: park focus on the menu
         button (the app then moves it to the new page's content). */
      const btn = menuBtnRef.current;
      if (btn) {
        try { btn.focus({ preventScroll: true }); } catch (err) { btn.focus(); }
      }
    }
    onNavigate(id);
  };

  // On Yiddish (landing-only) the brand wordmark still navigates home logically.
  return (
    <header className={'vh-header' + (menuOpen ? ' is-menu-open' : '')}>
      <div className="container">
        <div className="vh-header__inner">
          <button
            type="button"
            className="vh-header__logo"
            onClick={() => { setMenuOpen(false); onNavigate('home'); }}
            aria-label={t(locale, 'header.logoAria')}
          >
            <img
              src={(window.__resources && window.__resources.logo) || "../../assets/logo.svg"}
              alt=""
              aria-hidden="true"
              width="42"
              height="40"
            />
            <span className="vh-header__logo-text" lang="he" dir="rtl">וחי בהם</span>
          </button>

          {hasNav && (
            <nav
              id="vh-nav"
              ref={navRef}
              className={'vh-nav' + (menuOpen ? ' is-open' : '')}
              aria-label={t(locale, 'ui.mainNav')}
            >
              <ul className="vh-nav__list">
                {nav.map((n) => {
                  const isActive = currentPage === n.id;
                  return (
                    <li key={n.id} className="vh-nav__item">
                      <a
                        href={`#${n.id}`}
                        onClick={go(n.id)}
                        className={'vh-nav__link' + (isActive ? ' is-active' : '')}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className="vh-nav__label" data-label={n.label}>{n.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          <div className="vh-header__tools">
            <LanguageSwitcher current={locale} onChange={onLangChange} />
            {hasNav && (
              <button
                type="button"
                className="vh-menubtn"
                ref={menuBtnRef}
                aria-expanded={menuOpen}
                aria-controls="vh-nav"
                aria-label={t(locale, menuOpen ? 'ui.menuClose' : 'ui.menuOpen')}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <VhMenuIcon open={menuOpen} />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

window.Header = Header;
