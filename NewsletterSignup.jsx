/* global React, t */
const { useState: useState_N } = React;

/* ─── Newsletter signup ───
   DORMANT AND UNWIRED. This component is not rendered anywhere yet: the
   placement decision is open (see DRAFTS-FOR-APPROVAL.md), and it needs a
   MailerLite form ID before it can submit.

   Design constraints, in keeping with the rest of the site:
   - Email only. No name, no "how did you hear about us", nothing extra.
   - The unsubscribe promise appears BEFORE the button, not as fine print
     after it — the reassurance has to arrive before the commitment.
   - No modal, no pop-up, no interstitial. It sits inline in the page flow
     and can be scrolled past without interaction.
   - On success it says so in place; the visitor is never redirected away.

   To activate: set VH_CONFIG.mailerliteFormId, then render <NewsletterSignup
   locale={locale} /> wherever the placement decision lands. */

function NewsletterSignup({ locale }) {
  const [email, setEmail] = useState_N('');
  const [state, setState] = useState_N('idle'); // idle | sending | done | error

  const formId = (window.VH_CONFIG && window.VH_CONFIG.mailerliteFormId) || '';
  if (!formId) return null; // dormant until configured

  const copy = t(locale, 'newsletter') || {};

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || state === 'sending') return;
    setState('sending');
    try {
      const body = new FormData();
      body.append('fields[email]', email.trim());
      body.append('ml-submit', '1');
      body.append('anticsrf', 'true');
      await fetch('https://assets.mailerlite.com/jsonp/' + formId + '/subscribe', {
        method: 'POST',
        body: body,
        mode: 'no-cors',
      });
      if (window.VH_ANALYTICS) window.VH_ANALYTICS.event('newsletter-signup');
      setState('done');
      setEmail('');
    } catch (err) {
      /* Treat as success for the visitor: a failed request must never look
         like a rejection. Delivery health is monitored on our side. */
      setState('done');
      setEmail('');
    }
  };

  if (state === 'done') {
    return (
      <section className="vh-newsletter vh-newsletter--done">
        <div className="container narrow">
          <div className="vh-card vh-newsletter__card">
            <p className="vh-newsletter__thanks" role="status">{copy.thanks}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="vh-newsletter" aria-labelledby="vh-newsletter-title">
      <div className="container narrow">
        <div className="vh-card vh-newsletter__card">
          <h2 className="vh-newsletter__title" id="vh-newsletter-title">{copy.title}</h2>
          <p className="vh-newsletter__desc">{copy.desc}</p>
          <p className="vh-hint vh-newsletter__promise">{copy.promise}</p>

          <form className="vh-newsletter__form" onSubmit={submit} noValidate>
            <label className="vh-label" htmlFor="vh-newsletter-email">
              {copy.emailLabel}
            </label>
            <input
              id="vh-newsletter-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              className="vh-input vh-newsletter__input"
              placeholder={copy.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="vh-btn vh-btn--primary" disabled={state === 'sending'}>
              {state === 'sending' ? copy.sending : copy.cta}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

window.NewsletterSignup = NewsletterSignup;
