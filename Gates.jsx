/* global React, t */

function GateCard({ title, desc, cta, onOpen, kind }) {
  return (
    <button type="button" className={'vh-gate' + (kind ? ' vh-gate--' + kind : '')} onClick={onOpen}>
      <span className="vh-gate__corner tr" aria-hidden="true" />
      <span className="vh-gate__corner tl" aria-hidden="true" />
      <span className="vh-gate__corner br" aria-hidden="true" />
      <span className="vh-gate__corner bl" aria-hidden="true" />
      <h2 className="vh-gate__title">{title}</h2>
      <p className="vh-gate__desc">{desc}</p>
      <span className="vh-gate__cta">{cta}</span>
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
