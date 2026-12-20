/* ==========================================================================
   renmx.github.io — interactions
   1. zh / en language switch
   2. light starry-sky canvas
   3. scroll reveal
   4. scroll-spy navigation
   5. mobile menu toggle
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  /* ---------------------------------------------------------------------- */
  /* 1. Language switch                                                     */
  /* ---------------------------------------------------------------------- */
  var TITLES = {
    zh: '任明鑫 · Mingxin Ren — 高级前端工程师 · BPM 工作流引擎 & AI Agent 工程化',
    en: 'Mingxin Ren · 任明鑫 — Senior Front-end Engineer · BPM Workflow Engine & AI Agents'
  };

  function setLang(lang) {
    var isEn = lang === 'en';
    docEl.lang = isEn ? 'en' : 'zh-CN';
    document.title = isEn ? TITLES.en : TITLES.zh;

    document.querySelectorAll('.i18n').forEach(function (el) {
      if (typeof el.dataset.zh === 'undefined') {
        el.dataset.zh = el.textContent;
      }
      var next = isEn ? el.dataset.en : el.dataset.zh;
      if (typeof next === 'string') {
        el.textContent = next;
      }
    });

    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === (isEn ? 'en' : 'zh')));
    });

    try {
      window.localStorage.setItem('rmx-lang', isEn ? 'en' : 'zh');
    } catch (e) { /* storage may be unavailable */ }
  }

  document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.dataset.setLang);
    });
  });

  var savedLang = null;
  try {
    savedLang = window.localStorage.getItem('rmx-lang');
  } catch (e) { /* ignore */ }

  var queryLang = null;
  try {
    queryLang = new URLSearchParams(window.location.search).get('lang');
  } catch (e) { /* ignore */ }

  if (queryLang === 'en' || queryLang === 'zh') {
    setLang(queryLang);
  } else if (savedLang === 'en') {
    setLang('en');
  } else if (savedLang === 'zh') {
    setLang('zh');
  }

  /* ---------------------------------------------------------------------- */
  /* 2. Starry sky                                                          */
  /* ---------------------------------------------------------------------- */
  var canvas = document.getElementById('sky');
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var particles = [];
    var crosses = [];
    var pointer = { x: -9999, y: -9999 };
    var rafId = null;

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function seed() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.max(26, Math.min(92, Math.round((width * height) / 24000)));
      particles = [];
      for (var i = 0; i < count; i++) {
        var warm = Math.random() < 0.18;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: rand(0.55, 1.6),
          base: rand(0.10, 0.34),
          amp: rand(0.03, 0.10),
          speed: rand(0.25, 0.9),
          phase: Math.random() * Math.PI * 2,
          vx: rand(-0.045, 0.045),
          vy: rand(-0.035, 0.035),
          color: warm ? '138, 52, 69' : '32, 73, 103'
        });
      }

      crosses = [];
      var crossCount = Math.max(3, Math.round(count / 14));
      for (var j = 0; j < crossCount; j++) {
        crosses.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: rand(2.6, 4.4),
          base: rand(0.16, 0.30),
          phase: Math.random() * Math.PI * 2,
          speed: rand(0.15, 0.35)
        });
      }
    }

    function draw(time) {
      var t = time / 1000;
      ctx.clearRect(0, 0, width, height);

      for (var c = 0; c < crosses.length; c++) {
        var cr = crosses[c];
        var ca = cr.base + Math.sin(t * cr.speed + cr.phase) * 0.07;
        ctx.strokeStyle = 'rgba(32, 73, 103, ' + Math.max(0.04, ca).toFixed(3) + ')';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cr.x - cr.len, cr.y);
        ctx.lineTo(cr.x + cr.len, cr.y);
        ctx.moveTo(cr.x, cr.y - cr.len);
        ctx.lineTo(cr.x, cr.y + cr.len);
        ctx.stroke();
      }

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var alpha = p.base + Math.sin(t * p.speed + p.phase) * p.amp;

        // gentle drift
        p.x += p.vx;
        p.y += p.vy;

        // soft pointer repulsion (very subtle)
        var dx = p.x - pointer.x;
        var dy = p.y - pointer.y;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < 14000 && dist2 > 0.01) {
          var dist = Math.sqrt(dist2);
          var push = (1 - dist / 118) * 0.35;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;
        if (p.y < -6) p.y = height + 6;
        if (p.y > height + 6) p.y = -6;

        ctx.fillStyle = 'rgba(' + p.color + ', ' + Math.max(0.03, alpha).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(time) {
      draw(time);
      rafId = window.requestAnimationFrame(loop);
    }

    seed();
    if (reduceMotion) {
      draw(0);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        seed();
        if (reduceMotion) draw(0);
      }, 160);
    });

    if (!reduceMotion) {
      window.addEventListener('pointermove', function (e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }, { passive: true });
      window.addEventListener('pointerleave', function () {
        pointer.x = -9999;
        pointer.y = -9999;
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          if (rafId) window.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!rafId) {
          rafId = window.requestAnimationFrame(loop);
        }
      });
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 3. Scroll reveal                                                       */
  /* ---------------------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------------- */
  /* 4. Scroll-spy navigation                                               */
  /* ---------------------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
  var spySections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  var spyTicking = false;

  function updateSpy() {
    spyTicking = false;
    var pos = window.scrollY + 140;
    var current = spySections[0];
    for (var i = 0; i < spySections.length; i++) {
      var top = spySections[i].getBoundingClientRect().top + window.scrollY;
      if (top <= pos) current = spySections[i];
    }
    // near page bottom → last section
    if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 4) {
      current = spySections[spySections.length - 1];
    }
    navLinks.forEach(function (a) {
      var active = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('is-active', !!active);
      if (active) {
        a.setAttribute('aria-current', 'true');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', function () {
    if (!spyTicking) {
      spyTicking = true;
      window.requestAnimationFrame(updateSpy);
    }
  }, { passive: true });
  updateSpy();

  /* ---------------------------------------------------------------------- */
  /* 5. Mobile menu                                                         */
  /* ---------------------------------------------------------------------- */
  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');

  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navLinks.forEach(function (a) {
      a.addEventListener('click', closeNav);
    });

    document.addEventListener('click', function (e) {
      if (siteNav.classList.contains('is-open') &&
        !siteNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 6. Footer year                                                         */
  /* ---------------------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
