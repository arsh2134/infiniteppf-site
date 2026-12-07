/* Consent manager (Quebec Law 25), shared by EN and FR pages.
   - Meta Pixel + Google Ads tag: off by default, load only after Accept (or the toggle in Settings).
   - Every tap on a tel: link fires Meta 'Contact' + a Google Ads call-click conversion (when consented).
   - Google Maps: click-to-load, or auto-load if the visitor turned the Map toggle on.
   Settings and strings come from config.js (window.IAC). */
(function () {
  'use strict';
  var C = window.IAC, T = C.t.consent;
  var KEY = 'iac_consent_v3'; // v3: Google Ads added to ad measurement, so earlier choices are asked again
  var q = new URLSearchParams(location.search);
  var preview = q.get('consent_preview') === '1'; // QA: show the banner even with no Pixel ID

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return v; } catch (e) {}
    return null;
  }
  function write(v) { v.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var state = read();
  // Read by app.js (click IDs and ad_consent for GHL).
  window.iacConsent = function () { return { ads: !!(state && state.ads), map: !!(state && state.map), decided: !!state }; };

  /* ---------- Meta Pixel ---------- */
  var loaded = false;
  function loadPixel() {
    if (loaded || !C.PIXEL_ID) return;
    loaded = true;
    /* Standard Meta Pixel base code */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', C.PIXEL_ID);
    window.fbq('track', 'PageView');
    if (document.body && document.body.hasAttribute('data-lead')) {
      // Fire Lead once per event id (or once per session without one), so reloads don't over-count.
      var eid = q.get('event_id') || q.get('eid') || '';
      var k = 'iac_lead_' + (eid || 'noid'), seen = false;
      try { seen = !!sessionStorage.getItem(k); sessionStorage.setItem(k, '1'); } catch (e) {}
      if (!seen) { if (eid) window.fbq('track', 'Lead', {}, {eventID: eid}); else window.fbq('track', 'Lead'); }
    }
  }
  window.iacTrack = function (name, params, opts) {
    if (!loaded || !window.fbq) return;
    if (opts) window.fbq('track', name, params || {}, opts); else window.fbq('track', name, params || {});
  };

  /* ---------- Google Ads tag (same consent as the pixel) ---------- */
  var gLoaded = false;
  function loadGoogle() {
    if (gLoaded || !C.GOOGLE_ADS_ID) return;
    gLoaded = true;
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GOOGLE_ADS_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied'});
    window.gtag('js', new Date());
    window.gtag('config', C.GOOGLE_ADS_ID);
  }
  function loadAds() { loadPixel(); loadGoogle(); }

  /* ---------- Phone taps: one listener for every tel: link, incl. ones chat.js / calculator.js add later ---------- */
  function trackCall(link) {
    var path = location.pathname;
    var service = /\/(tint|teintage)\//.test(path) ? 'Tint' : 'PPF';
    var lang = (document.documentElement.lang || 'en').slice(0, 2);
    var spot = link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : link.closest('.mbar') ? 'mobile_bar'
      : link.classList.contains('chat-chip') ? 'chat' : link.classList.contains('calc-call') ? 'calculator'
      : link.closest('.thanks') ? 'thanks_page' : link.closest('.summary') ? 'quote_page' : 'page';
    window.iacTrack('Contact', {method: 'phone', content_category: service, content_name: spot, language: lang});
    if (gLoaded && window.gtag && C.GOOGLE_ADS_CALL_SEND_TO) {
      window.gtag('event', 'conversion', {send_to: C.GOOGLE_ADS_CALL_SEND_TO, value: 1.0, currency: 'CAD'});
      window.gtag('event', 'phone_click', {service: service, spot: spot, language: lang, page: path});
    }
  }

  /* ---------- Google Maps (click-to-load) ---------- */
  function loadMaps() {
    document.querySelectorAll('[data-map-src]').forEach(function (box) {
      if (box.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-map-src'); f.title = box.getAttribute('data-map-title') || '';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      box.replaceChildren(f);
    });
  }
  function setupMaps() {
    document.querySelectorAll('[data-map-src]').forEach(function (box) {
      if (box.querySelector('iframe, .map-load')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'map-load';
      var s = document.createElement('b'); s.textContent = T.mapButton;
      var n = document.createElement('small'); n.textContent = T.mapNote;
      b.appendChild(s); b.appendChild(n);
      b.addEventListener('click', function () {
        state = state || { ads: false, map: false }; state.map = true; write(state); loadMaps();
        document.querySelectorAll('[data-consent-open]').forEach(function (l) { l.hidden = false; });
      });
      box.appendChild(b);
    });
    if (state && state.map) loadMaps();
  }

  /* ---------- Banner ---------- */
  var banner, panel, adsBox, mapBox;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function hide() { if (banner) banner.hidden = true; }
  function decide(ads, map) {
    state = { ads: ads, map: map }; write(state); hide();
    if (ads) loadAds();
    if (map) loadMaps();
  }
  var pixelMode = function () { return !!C.PIXEL_ID || preview; };
  function build() {
    banner = el('div', 'consent'); banner.setAttribute('role', 'region'); banner.setAttribute('aria-label', T.label);
    if (!pixelMode()) banner.classList.add('consent-maponly'); // no pixel: settings only cover the map
    // Short summary up front; the full notice (what, who, outside Quebec, how to change) is one tap away under Details.
    var p = el('p'); p.appendChild(el('strong', '', T.title)); p.appendChild(document.createTextNode(' ' + (T.short || T.message) + ' '));
    var full = el('p', 'consent-full', T.message); full.hidden = true; full.id = 'consent-full';
    var a = el('a', '', T.privacy); a.href = C.PRIVACY_URL; a.target = '_blank'; a.rel = 'noopener';
    if (T.short) {
      var more = el('button', 'consent-more', T.more || 'Details'); more.type = 'button';
      more.setAttribute('aria-controls', 'consent-full'); more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', function () { full.hidden = !full.hidden; more.setAttribute('aria-expanded', String(!full.hidden)); });
      p.appendChild(more); p.appendChild(document.createTextNode(' · ')); p.appendChild(a);
    } else { full = null; p.appendChild(a); }
    panel = el('div', 'consent-panel'); panel.hidden = true; panel.id = 'consent-panel';
    var nec = el('label', 'consent-opt'); var nb = el('input'); nb.type = 'checkbox'; nb.checked = true; nb.disabled = true; nec.appendChild(nb); nec.appendChild(el('span', '', T.necessary));
    var adl = el('label', 'consent-opt'); adsBox = el('input'); adsBox.type = 'checkbox'; adl.appendChild(adsBox); adl.appendChild(el('span', '', T.ads));
    var mpl = el('label', 'consent-opt'); mapBox = el('input'); mapBox.type = 'checkbox'; mpl.appendChild(mapBox); mpl.appendChild(el('span', '', T.map));
    var save = el('button', 'consent-btn consent-save', T.save); save.type = 'button';
    save.addEventListener('click', function () { decide(adsBox.checked, mapBox.checked); });
    panel.appendChild(nec); panel.appendChild(adl); panel.appendChild(mpl); panel.appendChild(save);
    var row = el('div', 'consent-actions');
    var no = el('button', 'consent-btn consent-no', T.refuse); no.type = 'button';
    var yes = el('button', 'consent-btn consent-yes', T.accept); yes.type = 'button';
    var set = el('button', 'consent-settings linkish', T.settings); set.type = 'button';
    set.setAttribute('aria-controls', 'consent-panel'); set.setAttribute('aria-expanded', 'false');
    no.addEventListener('click', function () { decide(false, !!(state && state.map)); });
    yes.addEventListener('click', function () { decide(true, !!(state && state.map)); });
    set.addEventListener('click', function () { panel.hidden = !panel.hidden; set.setAttribute('aria-expanded', String(!panel.hidden)); });
    row.appendChild(no); row.appendChild(yes); row.appendChild(set);
    banner.appendChild(p); if (full) banner.appendChild(full); banner.appendChild(row); banner.appendChild(panel);
    document.body.appendChild(banner);
  }
  function show(withPanel) {
    if (!banner) build();
    adsBox.checked = !!(state && state.ads); mapBox.checked = !!(state && state.map);
    if (withPanel) { panel.hidden = false; banner.querySelector('.consent-settings').setAttribute('aria-expanded', 'true'); }
    banner.hidden = false;
  }

  function init() {
    var active = pixelMode();
    document.querySelectorAll('[data-consent-open]').forEach(function (b) {
      b.hidden = !active && !(state && state.map); // also shown so a map choice can be withdrawn
      b.addEventListener('click', function (e) { e.preventDefault(); show(true); });
    });
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
      if (t) trackCall(t);
    });
    setupMaps();
    if (!active) return;
    if (state && state.ads && !preview) loadAds();
    if (!state || preview) show(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
