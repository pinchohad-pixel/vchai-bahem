/* global React, t */

/* Resource tile — shared by Family and Professionals.
   It is presented as a control (role="button", keyboard-operable, hover
   lift, blue call-to-action + arrow) only when it has a real action
   (`onOpen`). Without one it is a plain, static tile.
   `tone`  — .vh-tag colour of the kicker (lavender | sage | sky | plum).
   `level` — heading level of the title (2 or 3; default 3). */
function ResourceCard({ topic, title, desc, cta, onOpen, tone, level }) {
  const interactive = typeof onOpen === 'function';
  const TitleTag = level === 2 ? 'h2' : 'h3';
  const action = interactive
    ? {
        role: 'button',
        tabIndex: 0,
        onClick: onOpen,
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        },
      }
    : {};
  return (
    <article className={'vh-tile' + (interactive ? ' vh-tile--action' : '')} {...action}>
      {topic && <span className={'vh-tag vh-tile__tag' + (tone ? ' vh-tag--' + tone : '')}>{topic}</span>}
      <TitleTag className="vh-tile__title">{title}</TitleTag>
      <p className="vh-tile__desc">{desc}</p>
      {cta && (
        <div className="vh-tile__foot">
          <span className="vh-tile__cta">{cta}</span>
          {interactive && <span className="vh-arrow" aria-hidden="true" />}
        </div>
      )}
    </article>
  );
}

function Family({ locale, onOpenTalkPrefill, onOpenLibraryTopic }) {
  const cards = t(locale, 'family.cards') || [];
  const familyTopicLabel = t(locale, 'family.familyTopicLabel');
  const talkPrefill = t(locale, 'family.talkPrefill');

  /* Only cards that declare an action lead somewhere. */
  const actionFor = (c) => {
    if (c.action === 'talk-family') return () => onOpenTalkPrefill(talkPrefill);
    if (c.action === 'library-family') return () => onOpenLibraryTopic(familyTopicLabel);
    return undefined;
  };

  return (
    <section className="vh-family">
      <div className="vh-family__head">
        <div className="container">
          <div className="vh-pagehead">
            <h1 className="vh-pagehead__title">{t(locale, 'family.title')}</h1>
            <p className="vh-pagehead__lede">{t(locale, 'family.lede1')}</p>
            <p className="vh-pagehead__note">{t(locale, 'family.lede2')}</p>
          </div>
        </div>
      </div>

      <div className="container">
        <ul className="vh-tiles vh-family__tiles">
          {cards.map((c, i) => (
            <li key={i}>
              <ResourceCard
                topic={c.topic}
                title={c.title}
                desc={c.desc}
                cta={c.cta}
                tone="lavender"
                level={2}
                onOpen={actionFor(c)}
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
