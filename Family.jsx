/* global React, t */

function ResourceCard({ topic, title, desc, cta, onOpen }) {
  return (
    <article
      className="vh-libcard vh-libcard--noicon"
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      {topic && <div className="vh-libcard__topic">{topic}</div>}
      <h3 className="vh-libcard__title">{title}</h3>
      <p className="vh-libcard__desc vh-libcard__desc--long">{desc}</p>
      <div className="vh-libcard__foot vh-libcard__foot--cta">
        <span className="vh-libcard__attr vh-libcard__attr--ghost">{cta}</span>
        <span className="vh-libcard__arrow" aria-hidden="true">→</span>
      </div>
    </article>
  );
}

function Family({ locale, onOpenTalkPrefill, onOpenLibraryTopic }) {
  const cards = t(locale, 'family.cards') || [];
  const familyTopicLabel = t(locale, 'family.familyTopicLabel');
  const talkPrefill = t(locale, 'family.talkPrefill');

  return (
    <section className="vh-page">
      <div className="container narrow">
        <div className="vh-section-head" style={{ marginBottom: 28 }}>
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'family.title')}</h2>
        </div>

        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 300,
            fontSize: 21,
            lineHeight: 1.55,
            color: 'var(--ink-body)',
            margin: '0 0 8px',
            letterSpacing: 0,
            maxWidth: 640,
          }}
        >
          {t(locale, 'family.lede1')}
        </p>
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 15,
            lineHeight: 1.7,
            color: 'var(--ink-soft)',
            margin: '12px 0 0',
            maxWidth: 580,
          }}
        >
          {t(locale, 'family.lede2')}
        </p>

        <div className="vh-divider" aria-hidden="true">
          <div className="vh-divider__rule" />
          <div className="vh-divider__diamond" />
          <div className="vh-divider__rule" />
        </div>
      </div>

      <div className="container">
        <ul className="vh-libgrid">
          {cards.map((c, i) => (
            <li key={i}>
              <ResourceCard
                topic={c.topic}
                title={c.title}
                desc={c.desc}
                cta={c.cta}
                onOpen={() => {
                  if (c.action === 'talk-family') onOpenTalkPrefill(talkPrefill);
                  else if (c.action === 'library-family') onOpenLibraryTopic(familyTopicLabel);
                }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

window.ResourceCard = ResourceCard;
window.Family = Family;
