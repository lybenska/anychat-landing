// SetChat landing — page behaviour. No dependencies. Each block looks for its elements first.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var $ = function (id) { return document.getElementById(id); };

  // ── Ad landing helpers ──────────────────────────────────
  var query = new URLSearchParams(location.search);
  var variant = window.heroVariants && window.heroVariants[query.get('v')];
  if (variant && $('hero-l1')) {
    $('hero-l1').textContent = variant.l1;
    $('hero-l2').textContent = variant.l2;
    $('hero-sub').textContent = variant.sub;
  }
  var utm = [];
  query.forEach(function (v, k) { if (/^utm_/i.test(k)) utm.push([k, v]); });
  if (utm.length) {
    document.querySelectorAll('a[href*=".setapp.com"], a[href*="//setapp.com"]').forEach(function (a) {
      var u = new URL(a.href);
      utm.forEach(function (kv) { u.searchParams.set(kv[0], kv[1]); });
      a.href = u.toString();
    });
  }

  // ── Nav ─────────────────────────────────────────────────
  var nav = $('nav');
  var navCta = nav.querySelector('.nav-cta');
  var heroCta = $('hero-cta');
  new IntersectionObserver(function (entries) {
    var hidden = !entries[0].isIntersecting;
    nav.classList.toggle('show-cta', hidden);
    navCta.tabIndex = hidden ? 0 : -1;
    navCta.setAttribute('aria-hidden', hidden ? 'false' : 'true');
  }, { rootMargin: '-64px 0px 0px 0px' }).observe(heroCta);

  var burger = $('nav-burger');
  var backdrop = $('nav-backdrop');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  backdrop.addEventListener('click', function () { setMenu(false); });
  nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080 && nav.classList.contains('is-open')) setMenu(false); });

  var links = Array.prototype.slice.call(nav.querySelectorAll('.nav-links a:not(.nav-menu-cta)'));
  var sectionObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) sectionObs.observe(s); });
  window.addEventListener('scroll', function () {
    if (window.scrollY < 200) links.forEach(function (a) { a.classList.remove('is-active'); });
  }, { passive: true });

  // ── Scroll reveal, staggered within a group that enters together ──
  var pending = [];
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      revealObs.unobserve(e.target);
      pending.push(e.target);
    });
    if (!pending.length) return;
    var batch = pending.splice(0);
    batch.forEach(function (el, i) { setTimeout(function () { el.classList.add('is-in'); }, reduced ? 0 : Math.min(i, 6) * 90); });
  }, { rootMargin: '0px 0px -8% 0px' });
  // Whatever is already on the first screen shows at once (IntersectionObserver may not fire in a hidden tab),
  // then the observer takes over for everything below the fold.
  var firstScreen = [];
  document.querySelectorAll('.reveal').forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) firstScreen.push(el); else revealObs.observe(el);
  });
  firstScreen.forEach(function (el, i) { setTimeout(function () { el.classList.add('is-in'); }, reduced ? 0 : 120 + i * 140); });

  // ── Spec sheet: rows open on hover with a fine pointer; tap, click or Enter toggles anywhere ──
  var spec = $('spec');
  if (spec) {
    var specRows = Array.prototype.slice.call(spec.querySelectorAll('.spec-row'));
    var setOpen = function (row, open) {
      row.classList.toggle('open', open);
      row.querySelector('.spec-head').setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    specRows.forEach(function (row) {
      row.querySelector('.spec-head').addEventListener('click', function () { setOpen(row, !row.classList.contains('open')); });
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      // Accordion on hover: a short delay so sweeping across rows doesn't flicker them open.
      var hoverT = null;
      specRows.forEach(function (row) {
        row.addEventListener('mouseenter', function () {
          clearTimeout(hoverT);
          hoverT = setTimeout(function () { specRows.forEach(function (r) { setOpen(r, r === row); }); }, 90);
        });
      });
      spec.addEventListener('mouseleave', function () {
        clearTimeout(hoverT);
        hoverT = setTimeout(function () { specRows.forEach(function (r) { setOpen(r, false); }); }, 220);
      });
    }
  }

  // ── Your move: the guides, corners and size label measure the real button (fonts change its width) ──
  var mvBtn = document.querySelector('.mv-target .btn'), mvStage = document.querySelector('.move-stage');
  if (mvBtn && mvStage) {
    var fitGuides = function () {
      var r = mvBtn.getBoundingClientRect();
      if (!r.width) return;
      mvStage.style.setProperty('--bw', r.width.toFixed(1) + 'px');
      mvStage.style.setProperty('--bh', r.height.toFixed(1) + 'px');
      var dim = $('mv-dim'); if (dim) dim.textContent = 'Button · ' + Math.round(r.width) + ' × ' + Math.round(r.height);
    };
    fitGuides();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGuides);
    window.addEventListener('resize', fitGuides);
  }

  // ── Count-up for numbers ──
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      var el = e.target, target = Number(el.dataset.count), suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 1100;
      if (reduced || !target) return;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: .6 });
  document.querySelectorAll('[data-count]').forEach(function (el) { countObs.observe(el); });

  var pad = function (n, w) { return String(n).padStart(w, '0'); };
  var stream = async function (el, text, pace, alive) {
    var words = text.split(' ');
    el.textContent = '';
    for (var i = 0; i < words.length; i++) {
      if (alive && !alive()) return;
      el.textContent += (i ? ' ' : '') + words[i];
      await sleep(pace + Math.random() * pace);
    }
  };

  // ── Model picker: the app's own flow. Pill → popover → pick → Regenerate → the new model answers ──
  var pill = $('win-model'), pop = $('mp');
  if (pill && pop && window.dial) {
    var pModels = window.dial.models, pN = pModels.length, pIdx = 0, pGen = 0;
    var picks = Array.prototype.slice.call(pop.querySelectorAll('.mp-pick'));
    var regen = $('wm-regen'), reply = $('wm-reply'), handText = $('hand-text');
    var isOpen = function () { return pop.classList.contains('open'); };
    var setOpen = function (on) {
      pop.classList.toggle('open', on);
      pill.setAttribute('aria-expanded', on ? 'true' : 'false');
      picks.forEach(function (b) { b.classList.remove('hot'); });
    };
    var pick = function (i) {
      pIdx = i;
      var m = pModels[i], g = ++pGen, live = function () { return g === pGen; };
      picks.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      $('mp-cur').textContent = m.id;
      pill.querySelector('.wm-id').textContent = m.id;
      pill.setAttribute('aria-label', 'Model: ' + m.id);
      $('ro-id').textContent = m.id;
      $('ro-where').textContent = m.where;
      $('runs').className = 'runs mono w-' + (/mac/i.test(m.where) ? 'mac' : /key/i.test(m.where) ? 'key' : 'setapp');
      if (reduced) { $('ro-text').textContent = m.text; return Promise.resolve(); }
      return sleep(450).then(function () {
        if (!live()) return;
        regen.classList.add('press'); reply.classList.add('thinking');
        return sleep(420);
      }).then(function () {
        if (!live()) return;
        regen.classList.remove('press'); reply.classList.remove('thinking');
        return stream($('ro-text'), m.text, 34, live);
      });
    };
    // Autoplay: one lap through the models, each step shown as a person would do it. The first hover, click or
    // key press on the picker hands control over for good; with reduced motion there is none.
    var auto = !reduced, inView = false;
    var stopAuto = function () { auto = false; };
    var seen = async function (ms) { // waits, and holds while the window is off screen or the tab is hidden
      await sleep(ms);
      while (auto && (!inView || document.hidden)) await sleep(500);
      return auto;
    };
    var lap = async function () {
      for (var n = 1; n <= pN; n++) {
        var next = n % pN;
        if (!await seen(2600)) return;
        setOpen(true);
        if (!await seen(700)) return;
        picks[next].classList.add('hot');
        if (!await seen(750)) return;
        setOpen(false);
        await pick(next);
      }
      auto = false;
    };
    pill.addEventListener('click', function () { stopAuto(); setOpen(!isOpen()); });
    [pill, pop].forEach(function (el) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { stopAuto(); picks.forEach(function (b) { b.classList.remove('hot'); }); } });
      el.addEventListener('focusin', stopAuto);
    });
    picks.forEach(function (b, i) {
      b.addEventListener('click', function () {
        stopAuto(); setOpen(false); pill.focus({ preventScroll: true });
        if (handText) handText.textContent = 'Same chat, new model';
        if (i !== pIdx) pick(i);
      });
    });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !pop.contains(e.target) && !pill.contains(e.target)) { stopAuto(); setOpen(false); } });
    var onKey = function (e) {
      if (e.key === 'Escape' && isOpen()) { e.preventDefault(); setOpen(false); pill.focus({ preventScroll: true }); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault(); stopAuto();
      if (!isOpen()) setOpen(true);
      var at = picks.indexOf(document.activeElement);
      var to = at < 0 ? pIdx : (at + (e.key === 'ArrowDown' ? 1 : -1) + pN) % pN;
      picks[to].focus({ preventScroll: true });
    };
    pill.addEventListener('keydown', onKey);
    pop.addEventListener('keydown', onKey);
    if (auto) {
      var started = false;
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !started) { started = true; lap(); }
      }, { threshold: .5 }).observe(pill.closest('.device'));
    }
  }

  // ── The build: a pinned stage that assembles one exchange as you scroll ──
  var buildEl = $('build'), bp = $('bp');
  var buildTick = null;
  if (buildEl && bp && window.buildSteps) {
    var bSteps = window.buildSteps, bN = bSteps.length, bCur = 0;
    var typedEl = $('bp-typed'), ansEl = $('bp-answer'), pctEl = $('pct');
    var question = (window.dial && window.dial.question) || '';
    var typeState = 'idle', ansGen = 0;
    var typeQuestion = async function () {
      typeState = 'typing';
      if (reduced) { typedEl.textContent = question; typeState = 'done'; return; }
      for (var i = 1; i <= question.length; i++) { typedEl.textContent = question.slice(0, i); await sleep(36 + Math.random() * 30); }
      typeState = 'done';
    };
    var setStep = function (s) {
      if (s === bCur) return;
      var prev = bCur; bCur = s;
      for (var k = 1; k <= bN; k++) bp.classList.toggle('s' + k, k <= s);
      var b = bSteps[s - 1];
      $('step-n').textContent = pad(s, 2);
      $('step-title').textContent = b.title;
      $('step-text').textContent = b.text;
      if (s >= 4 && prev < 4) {
        var g = ++ansGen;
        if (reduced) ansEl.textContent = window.dialFirst;
        else stream(ansEl, window.dialFirst, 40, function () { return g === ansGen; });
      }
      if (s < 4) { ansGen++; ansEl.textContent = ''; }
    };
    buildTick = function () {
      var r = buildEl.getBoundingClientRect();
      var total = buildEl.offsetHeight - window.innerHeight;
      var p = Math.max(0, Math.min(1, -r.top / total));
      pctEl.firstChild.nodeValue = pad(Math.round(p * 100), 3);
      setStep(Math.min(bN, Math.floor(p * bN) + 1));
      bp.classList.toggle('done-on', p > .97);
      if (typeState === 'idle' && r.top < window.innerHeight * .5) typeQuestion();
    };
  }

  // ── Instrument chrome: ruler, section indicator, cursor readout ──
  var rulerInner = $('ruler-inner'), ticks = [];
  if (rulerInner) {
    for (var t = 0; t < 24; t++) { var sp = document.createElement('span'); sp.style.top = (t * 64) + 'px'; rulerInner.appendChild(sp); ticks.push(sp); }
  }
  var sideMark = $('sidedot-mark'), sideLabel = $('sidedot-label');
  if (sideLabel) {
    var named = document.querySelectorAll('[data-name]');
    var nameObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) sideLabel.textContent = e.target.dataset.name; });
    }, { rootMargin: '-50% 0px -50% 0px' });
    named.forEach(function (el) { nameObs.observe(el); });
  }
  var chromeTick = function () {
    var y = window.scrollY;
    if (ticks.length) {
      var off = y % 64, base = y - off;
      rulerInner.style.transform = 'translateY(' + (-off) + 'px)';
      for (var i = 0; i < ticks.length; i++) ticks[i].textContent = Math.round(base + i * 64);
    }
    if (sideMark) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      sideMark.style.top = 'calc(' + (max > 0 ? (y / max) * 100 : 0) + '% - 4px)';
    }
  };
  if (rulerInner || sideMark || buildTick) {
    var queued = false;
    var onScroll = function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; chromeTick(); if (buildTick) buildTick(); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }
  var reticle = $('reticle');
  if (reticle && window.matchMedia('(pointer: fine)').matches) {
    var xy = $('reticle-xy');
    window.addEventListener('pointermove', function (e) {
      // Only over the build, where coordinates mean something; never over text you are reading elsewhere.
      var t = e.target.closest ? e.target : null;
      var here = t && t.closest('.build') && !t.closest('a, button, .step-copy, .build-head');
      reticle.classList.toggle('on', !!here);
      reticle.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      xy.textContent = 'x ' + Math.round(e.pageX) + ' · y ' + Math.round(e.pageY);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { reticle.classList.remove('on'); });
  }
})();
