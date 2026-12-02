(function(){
  var root = document.documentElement;
  root.lang = 'mr';
  root.classList.add('js');
  var LANG = 'mr';
  function t(m, e){ return LANG === 'en' ? e : m; }
  function $all(sel, el){ return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* small screens: the review card leaves the hero and sits under the journey strip,
     so the first screen ends on the road and the journey */
  (function(){
    var card = document.querySelector('.sir-card'), band = document.getElementById('cardBand'), grid = document.querySelector('.hero-grid');
    if (!card || !band || !grid || !window.matchMedia) return;
    var mq = window.matchMedia('(max-width:1020px)');   /* same width at which the hero becomes one column */
    function place(){ (mq.matches ? band : grid).appendChild(card); }
    place();
    if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
  })();
  var WA = 'https://wa.me/919823631591?text=';
  var DEFAULT_MSG = 'नमस्कार कुकडे सर, मला ड्रायव्हिंग प्रशिक्षणाबद्दल माहिती हवी आहे.';
  var DEFAULT_MSG_EN = 'Hello Kukade sir, I would like to know about driving lessons.';
  var DIGITS = '०१२३४५६७८९';
  function mr(n){ return LANG === 'en' ? String(n) : String(n).replace(/[0-9]/g, function(d){ return DIGITS[+d]; }); }

  /* ---- pages (hash routing) and the collapsible menu ---- */
  var PAGES = ['home','about','activities','courses','licence','reviews','contact'];
  var pages = $all('[data-page]');
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  var scrim = document.getElementById('navScrim');
  var band = document.querySelector('.cta-band');
  function setMenu(open){
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (scrim) scrim.hidden = !open;
  }
  function route(){
    var id = (location.hash || '').slice(1);
    if (PAGES.indexOf(id) === -1) id = 'home';
    pages.forEach(function(p){
      p.hidden = p.getAttribute('data-page') !== id;
      /* video posters wait until their page is opened */
      if (!p.hidden) $all('video[data-poster]', p).forEach(function(v){ v.poster = v.getAttribute('data-poster'); v.removeAttribute('data-poster'); });
    });
    if (band) band.hidden = id === 'contact';
    $all('video').forEach(function(v){ try { v.pause(); } catch(e){} });
    $all('.nav-links a').forEach(function(a){
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    setMenu(false);
    try { window.scrollTo({top:0, left:0, behavior:'instant'}); } catch(e){ window.scrollTo(0,0); }
  }
  window.addEventListener('hashchange', route);
  route();
  menuBtn.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
  if (scrim) scrim.addEventListener('click', function(){ setMenu(false); });
  nav.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('a')) setMenu(false); });

  /* ---- client notes stay hidden unless the URL has ?review ---- */
  if (/[?&]review\b/.test(location.search)) root.classList.add('review');

  /* ---- hero: what does the visitor want to learn? It shapes the WhatsApp message ---- */
  var PICK = null;
  var PICKS = {
    car:    ['मला कार शिकायची आहे.', 'I want to learn to drive a car.'],
    bike:   ['मला मोटारसायकल शिकायची आहे.', 'I want to learn to ride a motorcycle.'],
    scooty: ['मला स्कूटी शिकायची आहे.', 'I want to learn to ride a scooty.']
  };
  function defaultMsg(){
    if (!PICK) return t(DEFAULT_MSG, DEFAULT_MSG_EN);
    return t('नमस्कार कुकडे सर, ' + PICKS[PICK][0] + ' कृपया माहिती द्या.', 'Hello Kukade sir, ' + PICKS[PICK][1] + ' Please share the details.');
  }
  function updateWa(){
    $all('[data-wa]').forEach(function(a){
      a.href = WA + encodeURIComponent(a.getAttribute('data-wa') || defaultMsg());
    });
  }
  updateWa();
  var pickBtns = $all('.pick-btn'), pickHint = document.getElementById('pickHint'), heroCall = document.getElementById('heroCall');

  /* phones: the header call button stays out of the way while the hero's call button is visible */
  var hdrEl = document.querySelector('.hdr');
  if (hdrEl && heroCall && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      hdrEl.classList.toggle('cta-in-view', es[es.length - 1].isIntersecting);
    }, {rootMargin:'-64px 0px 0px 0px'}).observe(heroCall);
  }
  function renderPick(){
    pickBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-pick') === PICK ? 'true' : 'false'); });
    if (pickHint) pickHint.textContent = PICK ? t('छान! आता थेट कॉल करा किंवा WhatsApp वर विचारा.', 'Great! Now call us, or ask on WhatsApp.') : '';
    updateWa();
  }
  pickBtns.forEach(function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-pick');
      PICK = PICK === v ? null : v;
      renderPick();
      if (PICK && heroCall && !REDUCE){ heroCall.classList.remove('nudge'); void heroCall.offsetWidth; heroCall.classList.add('nudge'); }
    });
  });

  /* ---- copy buttons ---- */
  function selectText(el){
    try { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch(e){}
  }
  function flash(btn, txt){
    var label = btn.querySelector('span'); if (!label) return;
    var old = label.getAttribute('data-old') || label.textContent;
    label.setAttribute('data-old', old);
    label.textContent = txt;
    setTimeout(function(){ label.textContent = old; }, 1800);
  }
  function copyText(btn, text, fallbackEl){
    var ok = function(){ flash(btn, t('कॉपी झाले', 'Copied')); };
    var fail = function(){ if (fallbackEl) selectText(fallbackEl); flash(btn, t('निवडले, आता कॉपी करा', 'Selected, now copy it')); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail);
      else fail();
    } catch(e){ fail(); }
  }
  $all('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      copyText(b, b.getAttribute('data-copy'), document.getElementById(b.getAttribute('data-target')));
    });
  });

  /* ---- road-sign quiz ---- */
  var qs = $all('#qgrid .q');
  var scoreEl = document.getElementById('score');
  var right = 0, answered = 0;
  function setScore(){ scoreEl.textContent = mr(right) + ' / ' + mr(qs.length); }
  qs.forEach(function(q){
    var ans = +q.getAttribute('data-answer');
    var btns = $all('.opts button', q);
    var fb = q.querySelector('.fb');
    btns.forEach(function(b, i){
      b.addEventListener('click', function(){
        btns.forEach(function(x){ x.disabled = true; });
        btns[ans].classList.add('right');
        answered++;
        if (i === ans){ right++; fb.textContent = t('बरोबर!', 'Correct!'); fb.className = 'fb ok'; }
        else { b.classList.add('wrong'); fb.textContent = t('बरोबर उत्तर: ', 'Correct answer: ') + btns[ans].textContent; fb.className = 'fb no'; }
        setScore();
        if (answered === qs.length){ scoreEl.textContent = mr(right) + ' / ' + mr(qs.length) + (right === qs.length ? t(' · शाब्बास!', ' · Well done!') : ''); }
      });
    });
  });
  document.getElementById('quizReset').addEventListener('click', function(){
    right = 0; answered = 0;
    qs.forEach(function(q){
      $all('.opts button', q).forEach(function(b){ b.disabled = false; b.classList.remove('right','wrong'); });
      var fb = q.querySelector('.fb'); fb.textContent = ''; fb.className = 'fb';
    });
    setScore();
  });
  setScore();

  /* ---- photo viewer ---- */
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap'), lbClose = document.getElementById('lbClose');
  var lastFocus = null;
  function openLb(img){
    lastFocus = img;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    var fc = img.closest('figure'), cap = fc && fc.querySelector('figcaption');
    if (cap){ cap = cap.cloneNode(true); $all('.todo', cap).forEach(function(x){ x.remove(); }); }
    lbCap.textContent = cap ? cap.textContent.trim() : img.alt;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLb(){
    if (lb.hidden) return;
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  /* ---- activities filter ---- */
  var fbtns = $all('.filters button');
  var fitems = $all('.agallery [data-cat]');
  fbtns.forEach(function(b){
    b.addEventListener('click', function(){
      var f = b.getAttribute('data-filter');
      fbtns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      fitems.forEach(function(el){
        var cats = (el.getAttribute('data-cat') || '').split(' ');
        el.hidden = !(f === 'all' || cats.indexOf(f) !== -1);
        if (el.hidden) { var v = el.querySelector('video'); if (v) { try { v.pause(); } catch(e){} } }
      });
    });
  });

  $all('img.zoomable').forEach(function(img){
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', function(){ openLb(img); });
    img.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openLb(img); } });
  });
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function(e){ if (e.target === lb || e.target === lbImg) closeLb(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ closeLb(); setMenu(false); } });
  window.addEventListener('hashchange', closeLb);

  /* ---- hero: rotate the highlighted word ---- */
  (function(){
    var ws = $all('.rot .w');
    if (ws.length < 2 || REDUCE) return;
    var i = 0;
    setInterval(function(){
      if (document.hidden) return;
      var cur = ws[i]; i = (i + 1) % ws.length; var nx = ws[i];
      cur.classList.remove('on'); cur.classList.add('out');
      nx.classList.remove('out'); nx.classList.add('on');
      setTimeout(function(){ cur.classList.remove('out'); }, 800);
    }, 2600);
  })();

  /* ---- sliders (reviews): swipe, arrows, dots, gentle autoplay ---- */
  $all('[data-slider]').forEach(function(box){
    var track = box.querySelector('.slider-track');
    var slides = Array.prototype.slice.call(track.children);
    var dotsEl = box.querySelector('.slider-dots');
    var auto = +box.getAttribute('data-auto') || 0;
    var timer = null, seen = false, held = false;
    function current(){
      var x = track.scrollLeft, best = 0, bd = Infinity;
      slides.forEach(function(s, i){ var d = Math.abs(s.offsetLeft - x); if (d < bd){ bd = d; best = i; } });
      return best;
    }
    function go(i){
      i = (i + slides.length) % slides.length;
      track.scrollTo({left: slides[i].offsetLeft, behavior: REDUCE ? 'auto' : 'smooth'});
    }
    var dots = slides.map(function(_, i){
      var b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', function(){ go(i); });
      if (dotsEl) dotsEl.appendChild(b);
      return b;
    });
    function label(){ dots.forEach(function(b, i){ b.setAttribute('aria-label', t('अभिप्राय ', 'Review ') + mr(i + 1)); }); }
    function sync(){ var c = current(); dots.forEach(function(b, i){ b.setAttribute('aria-current', i === c ? 'true' : 'false'); }); }
    var raf = 0;
    track.addEventListener('scroll', function(){ if (raf) return; raf = requestAnimationFrame(function(){ raf = 0; sync(); }); }, {passive:true});
    var prev = box.querySelector('[data-prev]'), next = box.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', function(){ go(current() - 1); });
    if (next) next.addEventListener('click', function(){ go(current() + 1); });
    function play(){
      if (!auto || REDUCE || timer) return;
      timer = setInterval(function(){ if (!document.hidden && seen && !held && track.scrollWidth > track.clientWidth + 4) go(current() + 1); }, auto);
    }
    ['pointerenter','focusin','touchstart','pointerdown'].forEach(function(ev){ box.addEventListener(ev, function(){ held = true; }, {passive:true}); });
    ['pointerleave','focusout'].forEach(function(ev){ box.addEventListener(ev, function(){ held = false; }); });
    box.addEventListener('touchend', function(){ setTimeout(function(){ held = false; }, 4000); }, {passive:true});
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ seen = es[0].isIntersecting; }, {threshold:.5}).observe(box);
    } else seen = true;
    box._label = label;
    label(); sync(); play();
  });

  /* ---- guide video (placeholder until the real clip arrives) ---- */
  var gPlay = document.getElementById('guidePlay'), gNote = document.getElementById('guideNote');
  if (gPlay && gNote) gPlay.addEventListener('click', function(){ gNote.hidden = !gNote.hidden; });

  /* ---- obstacles: answers start folded on phones ---- */
  if (window.matchMedia && window.matchMedia('(max-width:640px)').matches){
    $all('.beat-d').forEach(function(d){ d.removeAttribute('open'); });
  }

  /* ---- the journey is one road: the learner's car drives from sign to sign as the page
          scrolls, and each sign lights up when the car reaches it ---- */
  var rbtns = $all('.route-stops button');
  var stopSecs = rbtns.map(function(b){ return document.getElementById(b.getAttribute('data-goto')); });
  var laneEl = document.querySelector('.route-lane');
  var routeFill = laneEl && laneEl.querySelector('.route-fill'), routeCar = laneEl && laneEl.querySelector('.route-car');
  var stopAt = -1, journey = 0;
  function setStop(hit){
    if (hit === stopAt) return;
    stopAt = hit;
    rbtns.forEach(function(b, i){
      if (i === hit) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.parentNode.classList.toggle('done', i < hit);
    });
    stopSecs.forEach(function(sec, i){ if (sec) sec.classList.toggle('stop-now', i === hit); });
  }
  function placeCar(){
    if (!laneEl || !routeCar || !rbtns.length || !laneEl.offsetParent) return;
    var k = Math.min(rbtns.length - 1, Math.floor(journey)), f = journey - k;
    var base = laneEl.getBoundingClientRect().left;
    function cx(i){ var r = rbtns[i].querySelector('.shield').getBoundingClientRect(); return r.left + r.width / 2 - base; }
    var x = cx(k);
    if (f > 0 && k < rbtns.length - 1) x += (cx(k + 1) - x) * f;
    routeCar.style.transform = 'translateX(' + (x - routeCar.getBoundingClientRect().width / 2).toFixed(1) + 'px)';
    routeFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, x / Math.max(1, laneEl.offsetWidth))).toFixed(4) + ')';
  }
  function trackJourney(y, vh){
    if (!stopSecs.length || !stopSecs[0] || !stopSecs[0].offsetParent) return;
    var line = y + vh * .45;                       /* a section counts as reached when its top passes this line */
    var tops = stopSecs.map(function(sec){ return sec.getBoundingClientRect().top + y; });
    tops[0] = Math.min(vh * .45, tops[1] - 1);     /* so the car starts exactly at the first sign */
    var k = 0;
    while (k < tops.length - 1 && line >= tops[k + 1]) k++;
    var f = k < tops.length - 1 ? Math.max(0, Math.min(1, (line - tops[k]) / Math.max(1, tops[k + 1] - tops[k]))) : 0;
    journey = k + f;
    setStop(k);
    placeCar();
  }
  rbtns.forEach(function(b){
    b.addEventListener('click', function(){
      var el = document.getElementById(b.getAttribute('data-goto'));
      if (el) el.scrollIntoView({behavior: REDUCE ? 'auto' : 'smooth', block: 'start'});
    });
  });
  /* a sign's name opening or closing moves the signs, so keep the car on its spot */
  if ('ResizeObserver' in window && rbtns.length){
    var roadWatch = new ResizeObserver(placeCar);
    rbtns.forEach(function(b){ roadWatch.observe(b); });
  }

  /* ---- sections ease in as they arrive ---- */
  if ('IntersectionObserver' in window && !REDUCE){
    var shown = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        var el = e.target;
        shown.unobserve(el);
        el.classList.add('in');
        setTimeout(function(){ el.classList.remove('reveal', 'in'); el.style.removeProperty('--d'); }, 1500);
      });
    }, {rootMargin: '0px 0px -8% 0px'});
    $all('[data-page="home"] .sec-head, [data-page="home"] .vframe, [data-page="home"] .creds li, [data-page="home"] .villain, [data-page="home"] .stake-list li, [data-page="home"] .step, [data-page="home"] .end, [data-page="home"] .rv-slider').forEach(function(el){
      var sibs = el.parentNode.children, k = Array.prototype.indexOf.call(sibs, el);
      el.style.setProperty('--d', Math.min(k, 5) * 70 + 'ms');
      el.classList.add('reveal');
      shown.observe(el);
    });
  }

  /* ---- scrolling: the header steps aside going down and returns going up,
          and the car on the journey road follows the page ---- */
  var rootEl = document.documentElement, hdrBar = document.querySelector('.hdr');
  var lastY = window.pageYOffset || 0, away = false, ticking = false;
  function setAway(v){ if (v !== away){ away = v; rootEl.classList.toggle('hdr-away', v); } }
  function onScroll(){
    ticking = false;
    var y = window.pageYOffset || 0, d = y - lastY, vh = window.innerHeight;
    if (y < 90 || menuBtn.getAttribute('aria-expanded') === 'true') setAway(false);
    else if (d > 6) setAway(true);
    else if (d < -6) setAway(false);
    if (Math.abs(d) > 6 || y < 90) lastY = y;
    trackJourney(y, vh);
  }
  window.addEventListener('scroll', function(){ if (!ticking){ ticking = true; window.requestAnimationFrame(onScroll); } }, {passive: true});
  window.addEventListener('resize', onScroll);
  if (hdrBar) hdrBar.addEventListener('focusin', function(){ setAway(false); });
  onScroll();

  /* ---- enquiry form -> WhatsApp message ---- */
  var form = document.getElementById('enq');
  var result = document.getElementById('result');
  var resultText = document.getElementById('resultText');
  var resultWa = document.getElementById('resultWa');
  var resultCopy = document.getElementById('resultCopy');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var mobRaw = document.getElementById('f-mobile').value;
    var mob = mobRaw.replace(/[०-९]/g, function(d){ return String(DIGITS.indexOf(d)); }).replace(/\D/g,'').slice(-10);
    var course = document.getElementById('f-course').value;
    var timeEl = form.querySelector('input[name="f-time"]:checked');
    var time = timeEl ? timeEl.parentNode.querySelector('span').textContent : '';
    var msg = document.getElementById('f-msg').value.trim();
    var eName = document.getElementById('e-name'), eMob = document.getElementById('e-mobile');
    eName.textContent = name ? '' : t('कृपया तुमचे नाव लिहा.', 'Please write your name.');
    eMob.textContent = /^[6-9][0-9]{9}$/.test(mob) ? '' : t('कृपया १० अंकी मोबाईल क्रमांक लिहा.', 'Please write a 10-digit mobile number.');
    if (!name){ document.getElementById('f-name').focus(); result.hidden = true; return; }
    if (eMob.textContent){ document.getElementById('f-mobile').focus(); result.hidden = true; return; }
    var text = t('नमस्कार कुकडे सर,', 'Hello Kukade sir,') + '\n' +
      t('नाव: ', 'Name: ') + name + '\n' +
      t('मोबाईल: ', 'Mobile: ') + mob + '\n' +
      t('प्रशिक्षण: ', 'Course: ') + course + '\n' +
      t('सोयीची वेळ: ', 'Preferred time: ') + time + (msg ? '\n' + t('संदेश: ', 'Message: ') + msg : '');
    resultText.textContent = text;
    resultWa.href = WA + encodeURIComponent(text);
    result.hidden = false;
    resultCopy.onclick = function(){ copyText(resultCopy, text, resultText); };
    result.scrollIntoView({block:'nearest'});
  });

  /* ---- language: Marathi (default) or English ----
     English comes from the inline <script id="i18n-en"> when present (single-file builds),
     otherwise i18n/en.js is loaded the first time someone asks for it. */
  var EN = null, enReq = null, swapped = false;
  function loadEN(done){
    if (EN) return done();
    var el = document.getElementById('i18n-en');
    if (el){ try { EN = JSON.parse(el.textContent); } catch(e){ EN = {}; } return done(); }
    if (!enReq) enReq = new Promise(function(res){
      var sc = document.createElement('script');
      sc.src = 'i18n/en.js';
      sc.onload = function(){ EN = window.SGMDS_EN || {}; res(); };
      sc.onerror = function(){ EN = {}; res(); };
      document.head.appendChild(sc);
    });
    enReq.then(done);
  }
  var tUnits = $all('[data-i18n]');
  var tAttrs = $all('[data-i18n-attrs]');
  var MR_TITLE = document.title;
  function setLang(l, save){
    var want = l === 'en' ? 'en' : 'mr';
    if (want === 'en' && !EN){ loadEN(function(){ setLang('en', save); }); return; }
    LANG = want;
    root.lang = LANG;
    if (LANG === 'en' || swapped){
      swapped = true;
      tUnits.forEach(function(el){
        if (el._mr === undefined) el._mr = el.innerHTML;
        var v = EN[el.getAttribute('data-i18n')];
        el.innerHTML = (LANG === 'en' && v != null) ? v : el._mr;
      });
      tAttrs.forEach(function(el){
        if (!el._mra) el._mra = {};
        el.getAttribute('data-i18n-attrs').split(';').forEach(function(p){
          var i = p.indexOf(':'), a = p.slice(0, i), v = EN[p.slice(i + 1)];
          if (!(a in el._mra)) el._mra[a] = el.getAttribute(a);
          el.setAttribute(a, (LANG === 'en' && v != null) ? v : el._mra[a]);
        });
      });
    }
    document.title = t(MR_TITLE, 'Shree Gurudev Motor Driving School, Shegaon');
    $all('[data-lang-toggle]').forEach(function(b){
      var lbl = b.querySelector('span');
      lbl.textContent = b.classList.contains('lang-row') ? t('English', 'मराठी') : t('EN', 'मराठी');
      lbl.lang = t('en', 'mr');
      var hint = b.querySelector('em'); if (hint) hint.textContent = t('Read in English', 'मराठीत वाचा');
      b.setAttribute('aria-label', t('Switch to English', 'मराठीत पाहा'));
    });
    renderPick();
    setScore();
    $all('[data-slider]').forEach(function(b){ if (b._label) b._label(); });
    if (save) { try { localStorage.setItem('sgmds-lang', LANG); } catch(e){} }
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-lang-toggle]');
    if (b){ setLang(LANG === 'en' ? 'mr' : 'en', true); setMenu(false); }
  });
  var savedLang = null;
  try { savedLang = localStorage.getItem('sgmds-lang'); } catch(e){}
  setLang(savedLang === 'en' ? 'en' : 'mr', false);
})();
