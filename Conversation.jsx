/* global React, t */
const { useState: useState_C } = React;

/* Hebrew contact form is the Havruta WorkForms iframe (submits directly to
   their Monday board). EN/FR/ES/YI still use the native React form below —
   those will be wired to a Monday API in a later session. */
/* NOTE: the /forms/embed/ path — not /forms/ — is the embeddable one.
   Monday serves the plain /forms/ URL with a Content-Security-Policy
   `frame-ancestors` list limited to monday.com and a few partners, so any
   third-party site framing it gets a blank box ("refused to connect").
   The /forms/embed/ variant ships without that restriction. Keep the
   `?r=use1` region parameter — dropping it breaks the form. */
const HE_WORKFORMS_URL = 'https://forms.monday.com/forms/embed/824e89ccad1a4ca2225417d6dd9e0ae7?r=use1';

/* Top of the page, shared by both variants: quiet back link + page header. */
function VhTalkHead({ locale, onBack }) {
  /* The label carries no arrow glyph today; strip one defensively so the
     direction-aware .vh-arrow can never be doubled. */
  const backLabel = String(t(locale, 'conversation.backLabel') || '').replace(/^[\s←→‹›]+|[\s←→‹›]+$/g, '');
  return (
    <React.Fragment>
      <button type="button" className="vh-btn vh-btn--ghost vh-btn--sm vh-talk__back" onClick={onBack}>
        <span className="vh-arrow vh-arrow--back" aria-hidden="true" />
        {backLabel}
      </button>

      <div className="vh-pagehead vh-talk__head">
        <h1 className="vh-pagehead__title">{t(locale, 'conversation.title')}</h1>
        <p className="vh-pagehead__lede">{t(locale, 'conversation.lede')}</p>
      </div>
    </React.Fragment>
  );
}

/* The Monday embed in a framed card. A calm placeholder sits behind the
   iframe until it reports `load`; the link underneath is the way out if the
   embed is blocked or slow. */
function VhTalkEmbed({ locale }) {
  const [loaded, setLoaded] = React.useState(false);
  return (
    <React.Fragment>
      <div className={'vh-talk__frame' + (loaded ? ' is-loaded' : '')}>
        {!loaded && (
          <p className="vh-talk__loading" role="status">
            <span className="vh-talk__loading-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                <path d="M4 5.5h16v11H9.5L5 20v-3.5H4z" />
                <path d="M8 9.5h8M8 12.5h5" />
              </svg>
            </span>
            {t(locale, 'ui.formLoading')}
          </p>
        )}
        <iframe
          src={HE_WORKFORMS_URL}
          title="וחי בהם — טופס פנייה"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="vh-talk__iframe"
          onLoad={() => setLoaded(true)}
        />
        <noscript>
          <p className="vh-talk__noscript">
            הטופס דורש JavaScript. ניתן לפתוח אותו ישירות בכתובת:{' '}
            <a href={HE_WORKFORMS_URL} target="_blank" rel="noopener noreferrer">
              forms.monday.com
            </a>
          </p>
        </noscript>
      </div>

      <p className="vh-talk__fallback">
        <a href={HE_WORKFORMS_URL} target="_blank" rel="noopener noreferrer">
          {t(locale, 'ui.formFallback')}
        </a>
      </p>
    </React.Fragment>
  );
}

function Conversation({ locale, onSubmit, onBack, prefillPseudo }) {
  if (locale === 'he') {
    return (
      <section className="vh-talk">
        <div className="container narrow">
          <VhTalkHead locale={locale} onBack={onBack} />
          <VhTalkEmbed locale={locale} />
        </div>
      </section>
    );
  }

  return <NativeConversation locale={locale} onSubmit={onSubmit} onBack={onBack} prefillPseudo={prefillPseudo} />;
}

function NativeConversation({ locale, onSubmit, onBack, prefillPseudo }) {
  const langOptions = t(locale, 'conversation.fields.langOptions') || [];
  const firstLang = (langOptions[0] && langOptions[0].value) || locale;
  const [lang, setLang] = useState_C(firstLang);
  const [msg, setMsg] = useState_C('');
  const [pseudo, setPseudo] = useState_C(prefillPseudo || '');

  const [sending, setSending] = useState_C(false);

  /* Deliver the inquiry to the team inbox via Web3Forms, when configured.
     Dormant (returns immediately) while VH_CONFIG.web3formsKey is empty.
     The visitor is NEVER blocked by delivery problems: on any failure we
     still show the "submitted" page — the team monitors delivery health
     separately. Analytics records the FACT of a submission only; the
     content goes to the team inbox alone. */
  const deliver = async () => {
    const key = (window.VH_CONFIG && window.VH_CONFIG.web3formsKey) || '';
    if (!key) return;
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: 'פנייה חדשה מהאתר — וחי בהם',
          preferred_language: lang,
          pseudonym: pseudo || '(ללא כינוי)',
          message: msg,
        }),
      });
    } catch (err) { /* swallow — never surface delivery internals to the visitor */ }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!msg.trim() || sending) return;
    setSending(true);
    if (window.VH_ANALYTICS) window.VH_ANALYTICS.event('form-submit');
    await deliver();
    setSending(false);
    onSubmit({ lang, msg, pseudo });
  };

  return (
    <section className="vh-talk">
      <div className="container narrow">
        <VhTalkHead locale={locale} onBack={onBack} />

        <form className="vh-form" onSubmit={submit} noValidate>
          <div className="vh-form__field">
            <label className="vh-label" htmlFor="vh-lang">{t(locale, 'conversation.fields.langLabel')}</label>
            <select id="vh-lang" className="vh-select" value={lang} onChange={(e) => setLang(e.target.value)}>
              {langOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="vh-form__field">
            <label className="vh-label" htmlFor="vh-pseudo">{t(locale, 'conversation.fields.pseudoLabel')}</label>
            <input
              id="vh-pseudo"
              className="vh-input"
              type="text"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              placeholder={t(locale, 'conversation.fields.pseudoPlaceholder')}
              autoComplete="off"
              aria-describedby="vh-pseudo-hint"
            />
            <p className="vh-hint" id="vh-pseudo-hint">{t(locale, 'conversation.fields.pseudoHint')}</p>
          </div>

          <div className="vh-form__field">
            <label className="vh-label" htmlFor="vh-msg">{t(locale, 'conversation.fields.msgLabel')}</label>
            <textarea
              id="vh-msg"
              className="vh-textarea"
              rows={6}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={t(locale, 'conversation.fields.msgPlaceholder')}
              aria-describedby="vh-msg-hint"
            />
            <p className="vh-hint" id="vh-msg-hint">{t(locale, 'conversation.fields.msgHint')}</p>
          </div>

          <div className="vh-form__actions">
            <button type="submit" className="vh-btn vh-btn--primary" disabled={!msg.trim()}>
              {t(locale, 'conversation.submit')}
            </button>
            <button type="button" className="vh-btn vh-btn--ghost" onClick={onBack}>
              {t(locale, 'conversation.close')}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Submitted({ locale, onBack }) {
  return (
    <section className="vh-submitted">
      <div className="container narrow">
        <div className="vh-submitted__inner">
          <span className="vh-submitted__mark" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h1 className="vh-submitted__title">{t(locale, 'submitted.title')}</h1>
          <p className="vh-submitted__body">{t(locale, 'submitted.body')}</p>
          <button type="button" className="vh-btn vh-btn--secondary vh-submitted__back" onClick={onBack}>
            {t(locale, 'submitted.back')}
          </button>
        </div>
      </div>
    </section>
  );
}

window.Conversation = Conversation;
window.Submitted = Submitted;
