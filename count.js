// Visit counter for marcellozamproni.com. What it counts, in words: /about/#counting
// Each event adds 1 to a public daily total. No cookie, no identifier, nothing about the person is sent.
// Key: <yymmdd, UTC-4>.<page>.<event>, plus the same key with the kind of source at the end.
(function () {
  'use strict';
  var n = navigator, w = window, pages = {}, cur = null, first = true;
  if (location.hostname !== 'marcellozamproni.com') return;
  if (n.globalPrivacyControl || n.doNotTrack === '1' || n.doNotTrack === 'yes' || w.doNotTrack === '1') return;

  // ?o= names the source when a link carries it. o=me is the author testing: that tab is left out.
  var o = (/[?&]o=([a-z]+)/.exec(location.search) || [])[1] || '';
  try {
    if (o === 'me') sessionStorage.setItem('o', o);
    if (sessionStorage.getItem('o')) return;
  } catch (e) { /* storage blocked */ }
  if (o === 'me') return;

  function send(key) {
    try {
      fetch('https://abacus.jasoncameron.dev/hit/marcellozamproni.com/' + key,
        { keepalive: true, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', priority: 'low' })
        .catch(function () {});
    } catch (e) { /* a lost count never touches the page */ }
  }
  function today() { return new Date(Date.now() - 144e5).toISOString().slice(2, 10).replace(/-/g, ''); }

  function source() {
    if (!first) return 'inside';
    if (/^(search|x|github|hn|linkedin|insta|m[a-z]{3,12})$/.test(o)) return o; // m... = a link I sent to one newsroom or school
    if (!document.referrer) return 'direct';
    var h = '';
    try { h = new URL(document.referrer).hostname.toLowerCase(); } catch (e) { return 'other'; }
    if (h === location.hostname) return 'inside';
    if (/(^|\.)(t\.co|x\.com|twitter\.com)$|^com\.twitter\./.test(h)) return 'x';
    if (/(^|\.)github\.com$/.test(h)) return 'github';
    if (h === 'news.ycombinator.com') return 'hn';
    if (/^(www\.|search\.|[a-z]{2}\.|[a-z]{2}\.search\.)?(google|bing|duckduckgo|yahoo|ecosia|brave|yandex|startpage|qwant|kagi)\.[a-z.]+$/.test(h) ||
        /googlequicksearchbox/.test(h)) return 'search';
    return 'other';
  }

  function count(event) {
    var k = cur.day + '.' + cur.page + '.' + event;
    send(k);
    send(k + '-' + cur.from);
  }
  function open() { if (cur && !cur.open) { cur.open = true; count('open'); } }

  function enter() {
    var c = document.querySelector('link[rel=canonical]');
    var page = !c ? '404' : new URL(c.href).pathname.replace(/^\/|\/$/g, '').replace(/essays\//, '')
      .replace(/[^a-z0-9-]+/gi, '.').slice(0, 45) || 'home';
    if (cur && cur.page === page) return;
    var known = pages[page];
    if (!known) {
      var body = document.querySelector('.prose') || document.querySelector('main') || document.body;
      var words = (body.textContent.match(/\S+/g) || []).length;
      // "read to the end" asks for the last line on screen, a gesture, and a minimum time with the tab in front
      known = pages[page] = { page: page, day: today(), from: source(), need: Math.max(5, Math.min(60, words / 15)), time: 0 };
      var e = first && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (e && (e.type === 'reload' || e.type === 'back_forward')) known.open = known.move = known.end = true;
    }
    first = false;
    cur = known;
    if (document.readyState === 'complete') open(); else w.addEventListener('load', open, { once: true });
  }

  function move(e) {
    if (!cur || cur.move || !e.isTrusted) return;
    cur.move = true;
    open();
    count('move');
  }
  function tick() {
    if (!cur || cur.end || document.hidden) return;
    cur.time++;
    var el = document.querySelector('.prose') || document.querySelector('main') || document.body;
    if (el.getBoundingClientRect().bottom <= w.innerHeight + 40) cur.last = true;
    if (cur.last && cur.move && cur.time >= cur.need) { cur.end = true; count('end'); }
  }

  function start() {
    var robot = n.webdriver || /headless|lighthouse|moto g power|bot\b|crawl|spider|preview|facebookexternalhit|inspectiontool/i.test(n.userAgent);
    if (robot) { send(today() + '.robot'); return; }
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (t) {
      w.addEventListener(t, move, { capture: true, passive: true });
    });
    document.addEventListener('astro:page-load', enter);
    setInterval(tick, 1000);
    enter();
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true }); else start();
})();
