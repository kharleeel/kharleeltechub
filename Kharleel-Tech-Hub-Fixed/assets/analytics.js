(function () {
  const config = window.KTH_ANALYTICS || {};
  const id = config.measurementId || '';
  if (!/^G-[A-Z0-9]+$/.test(id)) {
    document.querySelectorAll('[data-analytics-preferences]').forEach(button => {
      button.addEventListener('click', () => alert('Analytics is not currently enabled on this website.'));
    });
    return;
  }
  const key = 'kth-analytics-choice';
  const readChoice = () => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const saveChoice = value => { try { localStorage.setItem(key, value); } catch (_) {} };
  let loaded = false;
  function start() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const page = new URL(location.origin + location.pathname);
    const query = new URLSearchParams(location.search);
    const source = (query.get('utm_source') || '').toLowerCase();
    const medium = (query.get('utm_medium') || '').toLowerCase();
    if (['google','facebook','whatsapp','instagram','linkedin','x','bing'].includes(source)) page.searchParams.set('utm_source', source);
    if (['social','organic','cpc','referral','messaging','email'].includes(medium)) page.searchParams.set('utm_medium', medium);
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).origin : ''; } catch (_) {}
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: false, page_location: page.href, page_referrer: referrer, page_title: document.title, allow_google_signals: false, allow_ad_personalization_signals: false });
    window.gtag('event', 'page_view', { page_location: page.href, page_referrer: referrer, page_title: document.title });
    const reportLoad = () => setTimeout(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation && navigation.loadEventEnd > 0) {
        window.gtag('event', 'page_load', { load_time_ms: Math.round(navigation.loadEventEnd - navigation.startTime), page_path: location.pathname });
      }
    }, 0);
    if (document.readyState === 'complete') reportLoad(); else window.addEventListener('load', reportLoad, { once: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (link && /(?:wa\.me|wa\.link)/i.test(link.href)) {
        window.gtag('event', 'whatsapp_click', { page_path: location.pathname });
      }
    });
    const form = document.getElementById('contact-form');
    if (form) form.addEventListener('submit', () => window.gtag('event', 'enquiry_start', { page_path: location.pathname }));
  }
  function showChoices() {
    if (document.getElementById('privacy-choice')) return;
    const bar = document.createElement('aside');
    bar.id = 'privacy-choice'; bar.className = 'privacy-bar';
    bar.setAttribute('aria-label', 'Analytics preferences');
    const text = document.createElement('p');
    text.textContent = 'May we use Google Analytics to understand visits and improve this website? You can change your choice in the footer.';
    const actions = document.createElement('div'); actions.className = 'privacy-actions';
    [['Allow analytics','allow'],['Decline','decline']].forEach(([label,value]) => {
      const button = document.createElement('button'); button.type = 'button';
      button.className = value === 'allow' ? 'btn' : 'btn secondary'; button.textContent = label;
      button.addEventListener('click', () => {
        saveChoice(value); bar.remove();
        if (loaded && value === 'decline') { location.reload(); return; }
        if (value === 'allow') start();
      });
      actions.appendChild(button);
    });
    bar.append(text, actions); document.body.appendChild(bar);
  }
  function init() {
    const choice = readChoice();
    if (choice === 'allow') start(); else if (choice !== 'decline') showChoices();
    document.querySelectorAll('[data-analytics-preferences]').forEach(button => button.addEventListener('click', showChoices));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
