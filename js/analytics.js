/* Google Analytics for every page except 2027/, which has its own in 2027/count.js.
   Runs on the real site only, so previews on a computer are never counted. */
if (location.hostname === 'nalinrampai.com') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', 'G-Q0GW7BRV1N', { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-Q0GW7BRV1N';
  document.head.append(s);
}
