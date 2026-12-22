/* global React, LOCALE_META, t */

/* ─── Language switcher ───
   One compact control (globe · current language · chevron) that opens a small
   popover listing every language in its own script.

   The five `.vh-lang__btn` buttons are ALWAYS in the DOM — the popover is only
   hidden with the `hidden` attribute — so they stay addressable when closed.

   Keyboard: Enter / Space / ArrowDown open the list and move focus into it;
   arrows, Home and End move between languages; Escape closes and returns
   focus to the control; tabbing away closes it. */

function VhLangIcon({ name, size }) {
  const paths = {
    globe: (
      <React.Fragment>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </React.Fragment>
    ),
    chevron: <path d="M6 9.5l6 6 6-6" />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  };
  return (
    <svg
      className={'vh-lang__icon vh-lang__icon--' + name}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

function LanguageSwitcher({ current, onChange }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef(null);
  const toggleRef = React.useRef(null);
  const listRef = React.useRef(null);

  const locales = Object.values(LOCALE_META);
  const currentMeta = LOCALE_META[current] || LOCALE_META.he;

  const focusToggle = () => {
    const el = toggleRef.current;
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  };

  /* Any language change (from here or elsewhere) closes the list. */
  React.useEffect(() => { setOpen(false); }, [current]);

  /* While open: move focus onto the current language, close on Escape and on
     a press anywhere outside the control. */
  React.useEffect(() => {
    if (!open) return undefined;

    const list = listRef.current;
    if (list) {
      const target = list.querySelector('[aria-current="true"]') || list.querySelector('.vh-lang__btn');
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      }
    }

    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        setOpen(false);
        focusToggle();
      }
    };
    const onPress = (e) => {
      const root = rootRef.current;
      if (root && !root.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPress);
    document.addEventListener('touchstart', onPress, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPress);
      document.removeEventListener('touchstart', onPress, { passive: true });
    };
  }, [open]);

  const select = (code) => {
    const wasOpen = open;
    setOpen(false);
    /* Hand focus back to the control before the list is hidden, so it is
       never left on an element that no longer shows. */
    if (wasOpen) focusToggle();
    if (onChange) onChange(code);
  };

  const onToggleKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKeyDown = (e) => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.prototype.slice.call(list.querySelectorAll('.vh-lang__btn'));
    if (!items.length) return;
    const at = items.indexOf(document.activeElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = (at + 1) % items.length;
    else if (e.key === 'ArrowUp') next = (at - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  };

  /* Tabbing (or otherwise moving focus) out of the control closes the list. */
  const onBlur = (e) => {
    const root = rootRef.current;
    if (open && root && e.relatedTarget && !root.contains(e.relatedTarget)) setOpen(false);
  };

  return (
    <div className={'vh-lang' + (open ? ' is-open' : '')} ref={rootRef} onBlur={onBlur}>
      <button
        type="button"
        className="vh-lang__toggle"
        ref={toggleRef}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="vh-lang-list"
        aria-label={t(current, 'ui.language') + ': ' + currentMeta.name}
        onClick={() => setOpen(!open)}
        onKeyDown={onToggleKeyDown}
      >
        <VhLangIcon name="globe" size={18} />
        <span className="vh-lang__current">{currentMeta.name}</span>
        <VhLangIcon name="chevron" size={14} />
      </button>

      <ul
        className="vh-lang__list"
        id="vh-lang-list"
        ref={listRef}
        role="menu"
        aria-label={t(current, 'header.langGroupAria')}
        hidden={!open}
        onKeyDown={onListKeyDown}
      >
        {locales.map((l) => {
          const isCurrent = current === l.code;
          return (
            <li key={l.code} role="none">
              <button
                type="button"
                role="menuitem"
                className={'vh-lang__btn' + (isCurrent ? ' is-active' : '')}
                lang={l.code}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => select(l.code)}
              >
                <span className="vh-lang__name">{l.name}</span>
                {isCurrent && <VhLangIcon name="check" size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

window.LanguageSwitcher = LanguageSwitcher;
