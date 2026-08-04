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

function Conversation({ locale, onSubmit, onBack, prefillPseudo }) {
  if (locale === 'he') {
    return (
      <section className="vh-conversation">
        <div className="container narrow">
          <button type="button" className="vh-article__back" onClick={onBack}>
            {t(locale, 'conversation.backLabel')}
          </button>

          <div className="vh-section-head" style={{ marginBottom: 24 }}>
            <span className="vh-section-head__corner tr" />
            <span className="vh-section-head__corner tl" />
            <span className="vh-section-head__corner br" />
            <span className="vh-section-head__corner bl" />
            <h2>{t(locale, 'conversation.title')}</h2>
          </div>

          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 300,
              fontSize: 19,
              lineHeight: 1.6,
              color: 'var(--ink-body)',
              margin: '0 0 32px',
              maxWidth: 580,
            }}
          >
            {t(locale, 'conversation.lede')}
          </p>

          <div className="vh-conversation__workforms">
            <iframe
              src={HE_WORKFORMS_URL}
              title="וחי בהם — טופס פנייה"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="vh-conversation__workforms-iframe"
            />
            <noscript>
              <p className="vh-conversation__noscript-fallback">
                הטופס דורש JavaScript. ניתן לפתוח אותו ישירות בכתובת:{' '}
                <a href={HE_WORKFORMS_URL} target="_blank" rel="noopener noreferrer">
                  forms.monday.com
                </a>
              </p>
            </noscript>
          </div>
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
    <section className="vh-conversation">
      <div className="container narrow">
        <button type="button" className="vh-article__back" onClick={onBack}>
          {t(locale, 'conversation.backLabel')}
        </button>

        <div className="vh-section-head" style={{ marginBottom: 24 }}>
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'conversation.title')}</h2>
        </div>

        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 300,
            fontSize: 19,
            lineHeight: 1.6,
            color: 'var(--ink-body)',
            margin: '0 0 32px',
            maxWidth: 580,
          }}
        >
          {t(locale, 'conversation.lede')}
        </p>

        <form className="vh-form" onSubmit={submit} noValidate>
          <div className="vh-field">
            <label htmlFor="vh-lang">{t(locale, 'conversation.fields.langLabel')}</label>
            <select id="vh-lang" value={lang} onChange={(e) => setLang(e.target.value)}>
              {langOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="vh-field">
            <label htmlFor="vh-pseudo">{t(locale, 'conversation.fields.pseudoLabel')}</label>
            <input
              id="vh-pseudo"
              type="text"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              placeholder={t(locale, 'conversation.fields.pseudoPlaceholder')}
              autoComplete="off"
            />
            <div className="vh-field__hint">{t(locale, 'conversation.fields.pseudoHint')}</div>
          </div>

          <div className="vh-field">
            <label htmlFor="vh-msg">{t(locale, 'conversation.fields.msgLabel')}</label>
            <textarea
              id="vh-msg"
              rows={6}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={t(locale, 'conversation.fields.msgPlaceholder')}
            />
            <div className="vh-field__hint">{t(locale, 'conversation.fields.msgHint')}</div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <button type="submit" className="vh-btn" disabled={!msg.trim()}>
              {t(locale, 'conversation.submit')}
            </button>
            <button type="button" className="vh-btn vh-btn--quiet" onClick={onBack}>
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
        <div className="vh-submitted__mark" aria-hidden="true">◇</div>
        <h1>{t(locale, 'submitted.title')}</h1>
        <p>{t(locale, 'submitted.body')}</p>
        <button type="button" className="vh-btn vh-btn--quiet" onClick={onBack}>
          {t(locale, 'submitted.back')}
        </button>
      </div>
    </section>
  );
}

window.Conversation = Conversation;
window.Submitted = Submitted;
