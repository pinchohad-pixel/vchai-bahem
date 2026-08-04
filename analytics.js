/* ─── Privacy-first analytics wrapper ───
   Counts visits via the GoatCounter pixel endpoint. Design constraints,
   in line with the site's privacy page:

   - No cookies, no localStorage, no fingerprinting, no external <script>.
   - Only a page path (and event names like "form-submit") are sent —
     never form content, never a pseudonym, never anything typed by a visitor.
   - Honors Do-Not-Track and Global Privacy Control: if the visitor set
     either, nothing is sent at all.
   - Fully dormant when VH_CONFIG.goatcounterSite is empty, and on localhost.
*/
(function () {
  'use strict';

  function optedOut() {
    try {
      return (
        navigator.doNotTrack === '1' ||
        window.doNotTrack === '1' ||
        navigator.globalPrivacyControl === true
      );
    } catch (e) { return false; }
  }

  function siteCode() {
    return (window.VH_CONFIG && window.VH_CONFIG.goatcounterSite) || '';
  }

  function isLocal() {
    var h = location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || location.protocol === 'file:';
  }

  function send(path, isEvent) {
    var site = siteCode();
    if (!site || isLocal() || optedOut()) return;
    var url =
      'https://' + site + '.goatcounter.com/count' +
      '?p=' + encodeURIComponent(path) +
      (isEvent ? '&e=true' : '') +
      '&rnd=' + Date.now(); // cache-buster only; not an identifier
    var img = new Image(1, 1);
    img.src = url;
  }

  window.VH_ANALYTICS = {
    /* Count a (virtual) pageview, e.g. '/', '/en/library', '/yi'. */
    pageview: function (path) { send(path || '/', false); },
    /* Count a named event, e.g. 'form-submit'. Fact only — no payload. */
    event: function (name) { send(name, true); },
  };
})();
