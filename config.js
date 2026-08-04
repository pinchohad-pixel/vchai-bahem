/* ─── Site configuration ───
   Third-party service keys. Both services stay DORMANT while their value
   is an empty string — the site works exactly as before.

   goatcounterSite: the GoatCounter site code (create a free account at
     https://www.goatcounter.com — if the code is "vchaibahem" the dashboard
     lives at https://vchaibahem.goatcounter.com). Cookie-less, no personal
     data, GDPR-exempt visit counting.

   web3formsKey: the Web3Forms access key (free at https://web3forms.com,
     created with the project's dedicated Gmail). When set, "דברו איתנו"
     submissions are delivered to that inbox. When empty, the form behaves
     as before (UI flow only, nothing is sent).
*/
window.VH_CONFIG = {
  goatcounterSite: '',
  web3formsKey: '',
};
