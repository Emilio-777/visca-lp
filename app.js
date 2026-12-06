/* VISCA Influencer-Playbook – Seitenlogik fuer Landingpage, Terminbuchung und Dankeseite.
   Jeder Block prueft selbst, ob seine Elemente auf der aktuellen Seite vorhanden sind. */
(function () {
  'use strict';
  var CFG = window.VISCA_CONFIG || {};
  var CALENDLY = CFG.calendlyUrl || 'https://calendly.com/jannik-viscamarketing/30min';
  var BOOKING_PAGE = CFG.bookingPage || 'brand-check.html';
  var THANKS_PAGE = CFG.thanksPage || 'danke.html';
  var LEAD_KEY = 'visca_lead';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';

  function saveLead(d) { try { sessionStorage.setItem(LEAD_KEY, JSON.stringify(d)); } catch (e) { /* privates Fenster o. ae. */ } }
  function loadLead() { try { return JSON.parse(sessionStorage.getItem(LEAD_KEY) || 'null'); } catch (e) { return null; } }

  /* ---------- Scroll-Animation ---------- */
  var fades = $$('.scroll-fade');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    fades.forEach(function (el) { io.observe(el); });
  } else { fades.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* ---------- Sparklines in den Founder-Stats ---------- */
  $$('.fc-stat[data-graph]').forEach(function (el, idx) {
    var v = el.getAttribute('data-graph').split(',').map(Number);
    var max = Math.max.apply(null, v), min = Math.min.apply(null, v), W = 120, H = 32;
    var pts = v.map(function (p, i) { return (i / (v.length - 1) * W).toFixed(2) + ',' + (H - (p - min) / ((max - min) || 1) * H).toFixed(2); });
    var d = 'M' + pts.join(' L'), id = 'g' + idx;
    el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6" stop-opacity=".4"/><stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs><path d="' + d + '" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + ' L120,32 L0,32 Z" fill="url(#' + id + ')"/></svg>');
  });

  /* ---------- Logos optisch ausgleichen (gleiche Flaeche statt gleicher Hoehe) ---------- */
  function balance(img, area, maxW, maxH) {
    function apply() {
      var w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) return;
      var r = w / h, s = parseFloat(getComputedStyle(img.parentElement).getPropertyValue('--s')) || 1;
      var hh = Math.sqrt(area * s * s / r), ww = hh * r;
      if (ww > maxW) { ww = maxW; hh = ww / r; }
      if (hh > maxH) { hh = maxH; ww = hh * r; }
      img.style.width = ww.toFixed(1) + 'px'; img.style.height = hh.toFixed(1) + 'px';
      img.style.maxWidth = '100%'; img.style.maxHeight = 'none';
    }
    if (img.complete) apply(); else img.addEventListener('load', apply);
  }
  function balanceAll() {
    var wide = window.innerWidth >= 1024;
    $$('.logo-wall img').forEach(function (i) { balance(i, wide ? 2300 : 1500, wide ? 118 : 92, wide ? 44 : 34); });
    $$('.proof-logos img').forEach(function (i) { balance(i, wide ? 1300 : 560, wide ? 96 : 66, wide ? 30 : 24); });
    $$('.case-logo').forEach(function (i) { balance(i, 3600, 190, 44); });
  }
  balanceAll();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(balanceAll, 150); });

  /* ---------- CTA-Text auf eine Zeile einpassen (Schrift verkleinern, bis er passt) ---------- */
  function fitCtas() {
    $$('.btn-cta').forEach(function (btn) {
      var t = $('.btn-text', btn) || $('.btn-label', btn);
      if (!t) return;
      btn.style.fontSize = '';
      if (!t.clientWidth) return;
      var size = parseFloat(getComputedStyle(btn).fontSize);
      while (t.scrollWidth > t.clientWidth + 0.5 && size > 10) { size -= 0.5; btn.style.fontSize = size + 'px'; }
    });
  }
  window.fitCtas = fitCtas;
  fitCtas();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCtas);
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { balanceAll(); fitCtas(); }, 150); });

  /* ---------- Hintergrund sperren, solange ein Pop-up offen ist (auch iOS) ---------- */
  var lockY = 0, locks = 0;
  function lockScroll() {
    if (locks++ > 0) return;
    lockY = window.scrollY || window.pageYOffset || 0;
    var b = document.body.style;
    b.position = 'fixed'; b.top = -lockY + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
  }
  function unlockScroll() {
    if (locks === 0) return;
    if (--locks > 0) return;
    var b = document.body.style;
    b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = '';
    var html = document.documentElement, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, lockY);
    html.style.scrollBehavior = prev;
  }

  function ytFrame(id, title) {
    return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + (title || 'Video') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }

  /* ---------- Video-Modal (Podcasts auf der Dankeseite) ---------- */
  var vModal = $('#video-modal');
  if (vModal) {
    var vFrame = $('#video-frame'), vTrigger = null;
    $$('.js-video').forEach(function (btn) {
      btn.addEventListener('click', function () {
        vTrigger = btn;
        $('#video-modal-title').textContent = btn.getAttribute('data-title') || 'Video';
        vFrame.innerHTML = ytFrame(btn.getAttribute('data-video'), btn.getAttribute('data-title'));
        lockScroll();
        vModal.showModal();
      });
    });
    vModal.addEventListener('close', function () { vFrame.innerHTML = ''; unlockScroll(); if (vTrigger) vTrigger.focus({ preventScroll: true }); });
    vModal.addEventListener('click', function (e) { if (e.target === vModal || e.target.closest('[data-close]')) vModal.close(); });
  }

  /* ---------- Formular-Pop-up (mit optionalem Mini-VSL) ----------
     Es gibt nur EIN Formular (#form-card). Es steht unten auf der Seite und wird beim Oeffnen
     ins Pop-up verschoben, beim Schliessen wieder zurueck. */
  var fModal = $('#form-modal'), formCard = $('#form-card'), formHome = $('#anfrage');
  function focusForm() { var el = $('#lead-form input:not([tabindex="-1"])'); if (el) el.focus({ preventScroll: true }); }
  if (fModal && formCard && formHome) {
    var fBody = $('#form-modal-body'), vslSlot = $('#vsl-slot'), fTrigger = null;
    var openFormModal = function (trigger, withVideo) {
      if (fModal.open) return;
      fTrigger = trigger || document.activeElement;
      fBody.appendChild(formCard);
      if (withVideo) {
        vslSlot.innerHTML = CFG.vslVideo
          ? '<div class="video-frame">' + ytFrame(CFG.vslVideo, 'Influencer-Performance-Playbook 2027') + '</div>'
          : '<div class="vsl-pending"><span class="play" aria-hidden="true"></span><p>Das Video folgt in K&uuml;rze.</p></div>';
        vslSlot.hidden = false;
      } else {
        vslSlot.innerHTML = ''; vslSlot.hidden = true;
      }
      lockScroll();
      fModal.showModal();
      fModal.scrollTop = 0;
      fitCtas();
      var c = $('.form-modal-close', fModal); if (c) c.focus({ preventScroll: true }); /* kein Auto-Fokus ins Eingabefeld: die Tastatur soll nicht von selbst aufgehen */
    };
    fModal.addEventListener('close', function () {
      vslSlot.innerHTML = ''; vslSlot.hidden = true;
      formHome.appendChild(formCard);
      unlockScroll();
      if (fTrigger && fTrigger.focus) fTrigger.focus({ preventScroll: true });
    });
    fModal.addEventListener('click', function (e) { if (e.target === fModal || e.target.closest('[data-close]')) fModal.close(); });
    $$('.js-open-form').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openFormModal(a, false); }); });
    $$('.js-open-vsl').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openFormModal(a, true); }); });
  }

  /* ---------- Formular: Validierung und Versand ---------- */
  var form = $('#lead-form');
  if (form) {
    var fields = { name: $('#f-name'), shop: $('#f-shop'), email: $('#f-email') };
    var alertBox = $('#form-alert'), submitBtn = $('#submit-btn'), touched = {};
    var btnText = $('.btn-label', submitBtn).textContent;
    var errIds = { name: 'e-name', shop: 'e-shop', email: 'e-email' };

    var normalizeShop = function (v) {
      v = (v || '').trim().replace(/\s+/g, '');
      if (!v) return '';
      if (!/^https?:\/\//i.test(v)) v = 'https://' + v.replace(/^\/+/, '');
      return v;
    };
    var validShop = function (v) {
      var u = normalizeShop(v);
      if (!u) return false;
      try { return /^([a-z0-9äöüß]([a-z0-9äöüß-]{0,61}[a-z0-9äöüß])?\.)+[a-z]{2,24}$/i.test(new URL(u).hostname); } catch (e) { return false; }
    };
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Bitte gib deinen Namen an.'; },
      shop: function (v) { return !v.trim() ? 'Bitte gib die URL deines Online-Shops an.' : (validShop(v) ? '' : 'Bitte gib eine gültige Shop-Adresse an, z. B. deinebrand.de'); },
      email: function (v) { return !v.trim() ? 'Bitte gib deine E-Mail-Adresse an.' : (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Bitte gib eine gültige E-Mail-Adresse an.'); }
    };
    var check = function (key, show) {
      var el = fields[key], msg = rules[key](el.value || '');
      if (show) {
        el.closest('.field').classList.toggle('has-error', !!msg);
        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        document.getElementById(errIds[key]).textContent = msg;
      }
      return !msg;
    };
    Object.keys(fields).forEach(function (k) {
      fields[k].addEventListener('blur', function () { if (fields[k].value.trim()) { touched[k] = true; check(k, true); } });
      fields[k].addEventListener('input', function () { if (touched[k]) check(k, true); });
    });

    var setLoading = function (on) {
      submitBtn.classList.toggle('is-loading', on);
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
      $('.btn-label', submitBtn).textContent = on ? 'Wird gesendet …' : btnText;
    };
    var showAlert = function (html) { alertBox.innerHTML = html; alertBox.hidden = false; };

    var send = function (payload) {
      var endpoint = (CFG.formEndpoint || '').trim();
      if (new URLSearchParams(location.search).get('fail') === '1') {
        return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('Testfehler (?fail=1)')); }, 700); });
      }
      if (!endpoint) {
        if (isLocal && CFG.localTestMode !== false) return Promise.resolve({ test: true });
        return Promise.reject(new Error('no-endpoint'));
      }
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      return fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(to);
        // Lokal ohne API-Server (nur statisches Ausliefern): Testmodus
        if (r.status === 404 && isLocal && CFG.localTestMode !== false) return { test: true };
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return { test: false };
      }, function (e) { clearTimeout(to); throw e; });
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alertBox.hidden = true; alertBox.innerHTML = '';
      var firstBad = null;
      Object.keys(fields).forEach(function (k) { touched[k] = true; if (!check(k, true) && !firstBad) firstBad = fields[k]; });
      if (firstBad) { firstBad.focus(); return; }
      if ($('#f-company').value) return; // Honeypot

      var payload = {
        name: fields.name.value.trim(),
        shopUrl: normalizeShop(fields.shop.value),
        email: fields.email.value.trim(),
        company: $('#f-company').value
      };
      setLoading(true);
      send(payload).then(function (res) {
        saveLead({ name: payload.name, email: payload.email, shopUrl: payload.shopUrl, test: !!(res && res.test) });
        window.location.href = BOOKING_PAGE;
      }).catch(function (err) {
        setLoading(false);
        showAlert('<strong>Das hat leider nicht geklappt.</strong> Bitte prüfe deine Verbindung und versuche es erneut. ' +
          'Du kannst deinen Brand-Check auch <a href="' + CALENDLY + '" target="_blank" rel="noopener">direkt bei Calendly buchen ↗</a>.');
        if (window.console) console.warn('[Formular] Versand fehlgeschlagen:', err && err.message);
      });
    });
  }

  /* ---------- Playbook-Vorschau: swipebar, Pfeile und Tastatur ---------- */
  var pv = $('#pv-track');
  if (pv) {
    var pvPrev = $('#pv-prev'), pvNext = $('#pv-next');
    var pvStep = function () { var it = $('.pv-item', pv); return it ? it.getBoundingClientRect().width + 16 : 240; };
    var pvUpdate = function () {
      pvPrev.disabled = pv.scrollLeft <= 2;
      pvNext.disabled = pv.scrollLeft >= pv.scrollWidth - pv.clientWidth - 2;
    };
    var pvGo = function (dir) { pv.scrollBy({ left: dir * pvStep(), behavior: reduceMotion ? 'auto' : 'smooth' }); };
    pvPrev.addEventListener('click', function () { pvGo(-1); });
    pvNext.addEventListener('click', function () { pvGo(1); });
    pv.addEventListener('keydown', function (e) {
      if (e.target !== pv) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); pvGo(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pvGo(-1); }
    });
    var pt; pv.addEventListener('scroll', function () { clearTimeout(pt); pt = setTimeout(pvUpdate, 60); }, { passive: true });
    window.addEventListener('resize', pvUpdate);
    pvUpdate();
  }

  /* ---------- Sticky-CTA (mobil): ab dem ersten Abschnitt nach dem Hero, nicht beim Formular ---------- */
  var sticky = $('#sticky-cta');
  if (sticky) {
    var startSec = $('#playbook'), formSec = $('.form-section'), footer = $('.site-footer');
    var reached = false, formVisible = false, footVisible = false;
    var upd = function () {
      var show = reached && !formVisible && !footVisible;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      $('a', sticky).tabIndex = show ? 0 : -1;
    };
    var onScroll = function () {
      var r = startSec ? startSec.getBoundingClientRect().top <= window.innerHeight : true;
      if (r !== reached) { reached = r; upd(); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    if ('IntersectionObserver' in window) {
      if (formSec) new IntersectionObserver(function (e) { formVisible = e[0].isIntersecting; upd(); }).observe(formSec);
      if (footer) new IntersectionObserver(function (e) { footVisible = e[0].isIntersecting; upd(); }).observe(footer);
    }
  }

  /* ---------- Trusted-by: Logos fliegen von links und rechts herein ---------- */
  var wall = $('#logo-wall');
  if (wall) {
    var items = $$('li', wall);
    var arm = function () {
      var wr = wall.getBoundingClientRect(), mid = wr.left + wr.width / 2, rows = {}, n = 0;
      items.forEach(function (li, idx) {
        var r = li.getBoundingClientRect(), c = r.left + r.width / 2, key = Math.round(r.top);
        if (!(key in rows)) rows[key] = n++;
        li.style.setProperty('--dx', (c < mid ? '-' : '') + Math.min(220, Math.round(Math.abs(c - mid) * 0.5 + 70)) + 'px');
        li.style.setProperty('--d', (rows[key] * 90 + (idx % 7) * 25) + 'ms');
      });
    };
    if (reduceMotion || !('IntersectionObserver' in window)) { wall.classList.add('is-in'); }
    else {
      arm();
      window.addEventListener('resize', function () { if (!wall.classList.contains('is-in')) arm(); });
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { arm(); wall.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.15 }).observe(wall);
    }
  }

  /* ---------- Testimonials: Brand-Auswahl und Karussell (beides swipebar, synchron) ---------- */
  var tTrack = $('#carousel-track');
  if (tTrack) {
    var tSlides = $$('.t-slide', tTrack), tBtns = $$('.t-brand-btn'), tRow = $('#t-brands');
    var tPrev = $('#c-prev'), tNext = $('#c-next'), tDotsBox = $('#c-dots'), tCur = 0;
    tSlides.forEach(function () { tDotsBox.appendChild(document.createElement('span')); });
    var tDots = $$('span', tDotsBox);
    var slideLeft = function (i) { return tSlides[i].getBoundingClientRect().left - tTrack.getBoundingClientRect().left + tTrack.scrollLeft; };
    var tSetActive = function (i, centerTab) {
      tCur = i;
      tBtns.forEach(function (b, k) {
        var on = k === i;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      tDots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      tPrev.disabled = i === 0; tNext.disabled = i === tSlides.length - 1;
      if (centerTab) {
        var b = tBtns[i];
        tRow.scrollTo({ left: b.offsetLeft - (tRow.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };
    var tGo = function (i, focusTab) {
      i = Math.max(0, Math.min(tSlides.length - 1, i));
      tSetActive(i, true);
      tTrack.scrollTo({ left: slideLeft(i), behavior: reduceMotion ? 'auto' : 'smooth' });
      if (focusTab) tBtns[i].focus({ preventScroll: true });
    };
    tBtns.forEach(function (b, k) {
      b.addEventListener('click', function () { tGo(k, false); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); tGo(k + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); tGo(k - 1, true); }
      });
    });
    tPrev.addEventListener('click', function () { tGo(tCur - 1, false); });
    tNext.addEventListener('click', function () { tGo(tCur + 1, false); });
    tTrack.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); tGo(tCur + 1, false); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); tGo(tCur - 1, false); }
    });
    var tTimer;
    tTrack.addEventListener('scroll', function () {
      clearTimeout(tTimer);
      tTimer = setTimeout(function () {
        var best = 0, dist = Infinity;
        tSlides.forEach(function (s, k) { var d = Math.abs(slideLeft(k) - tTrack.scrollLeft); if (d < dist) { dist = d; best = k; } });
        if (tTrack.scrollLeft >= tTrack.scrollWidth - tTrack.clientWidth - 2) best = tSlides.length - 1;
        if (best !== tCur) tSetActive(best, true);
      }, 80);
    }, { passive: true });
    tSetActive(0, false);
  }

  /* ---------- SNOCKS-Balkengrafik: baut sich beim ersten Sichtbarwerden einmal auf ---------- */
  $$('.chart').forEach(function (chart) {
    if (reduceMotion || !('IntersectionObserver' in window)) { chart.classList.add('is-in'); }
    else {
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { chart.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.45 }).observe(chart);
    }
  });

  /* ---------- Terminbuchung (Calendly) ---------- */
  var calWrap = $('#calendly-wrap');
  if (calWrap) {
    var lead = loadLead() || {};
    var calLoaded = false, booked = false;
    var calUrl = function (embed) {
      var q = new URLSearchParams();
      if (embed) { q.set('embed_domain', location.host || 'localhost'); q.set('embed_type', 'Inline'); }
      q.set('hide_gdpr_banner', '1');
      if (lead.name) q.set('name', lead.name);
      if (lead.email) q.set('email', lead.email);
      if (lead.shopUrl) q.set('a1', lead.shopUrl);
      return CALENDLY + '?' + q.toString();
    };
    var markLoaded = function () { calLoaded = true; var l = $('#calendly-loading'); if (l) l.remove(); };
    $('#calendly-fallback').href = calUrl(false);
    var iframe = document.createElement('iframe');
    iframe.title = 'Brand-Check bei Calendly buchen';
    iframe.src = calUrl(true);
    iframe.addEventListener('load', markLoaded);
    calWrap.appendChild(iframe);
    setTimeout(function () {
      if (!calLoaded) { var l = $('#calendly-loading'); if (l) l.innerHTML = '<span>Der Kalender lädt ungewöhnlich lange.<br><a href="' + calUrl(false) + '" target="_blank" rel="noopener" style="color:#2563eb;font-weight:500">Brand-Check direkt bei Calendly buchen ↗</a></span>'; }
    }, 12000);

    var reportBooked = function () {
      var ep = (CFG.bookedEndpoint || '').trim();
      if (!ep || !lead.email) return Promise.resolve();
      try {
        return fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: lead.email }), keepalive: true }).catch(function () {});
      } catch (e) { return Promise.resolve(); }
    };
    window.addEventListener('message', function (e) {
      if (!/^https:\/\/([a-z0-9-]+\.)?calendly\.com$/.test(e.origin)) return;
      var ev = e.data && e.data.event;
      if (ev && ev.indexOf('calendly.') === 0) markLoaded();
      if (ev === 'calendly.page_height' && e.data.payload && e.data.payload.height) {
        var h = parseInt(e.data.payload.height, 10);
        if (h > 400) iframe.style.height = h + 'px';
      }
      // Erst nach echter Buchung weiter zur Dankeseite
      if (ev === 'calendly.event_scheduled' && !booked) {
        booked = true;
        if (window.dataLayer) window.dataLayer.push({ event: 'brand_check_booked' });
        var go = function () { window.location.href = THANKS_PAGE; };
        Promise.race([reportBooked(), new Promise(function (r) { setTimeout(r, 1500); })]).then(go, go);
      }
    });
  }
})();
