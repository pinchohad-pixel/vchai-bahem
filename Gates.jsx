/* global React, t */

/* Line icons for the two doors (decorative; the title carries the meaning). */
function VhGateIcon({ kind }) {
  if (kind === 'talk') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
           strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
           aria-hidden="true" focusable="false">
        <path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8.5A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" />
        <path d="M8 9.75h8M8 12.75h5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
         aria-hidden="true" focusable="false">
      <path d="M12 6.5c-1.6-1.3-3.9-2-7-2v13c3.1 0 5.4.7 7 2 1.6-1.3 3.9-2 7-2v-13c-3.1 0-5.4.7-7 2z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

function GateCard({ title, desc, cta, onOpen, kind }) {
  return (
    <button type="button" className={'vh-gate' + (kind ? ' vh-gate--' + kind : '')} onClick={onOpen}>
      <span className="vh-gate__icon" aria-hidden="true">
        <VhGateIcon kind={kind} />
      </span>
      <h2 className="vh-gate__title">{title}</h2>
      <p className="vh-gate__desc">{desc}</p>
      <span className="vh-gate__cta">
        {cta}
        <span className="vh-arrow" aria-hidden="true" />
      </span>
    </button>
  );
}

function Gates({ locale, onNavigate }) {
  return (
    <section className="vh-gates" aria-label={t(locale, 'gates.sectionAria')}>
      <div className="container">
        <div className="vh-gates__grid">
          <GateCard
            title={t(locale, 'gates.libTitle')}
            desc={t(locale, 'gates.libDesc')}
            cta={t(locale, 'gates.libCta')}
            onOpen={() => onNavigate('library')}
            kind="library"
          />
          <GateCard
            title={t(locale, 'gates.talkTitle')}
            desc={t(locale, 'gates.talkDesc')}
            cta={t(locale, 'gates.talkCta')}
            onOpen={() => onNavigate('conversation')}
            kind="talk"
          />
        </div>
      </div>
    </section>
  );
}

window.Gates = Gates;
window.GateCard = GateCard;
