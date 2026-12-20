/* ==========================================================================
   renmx.github.io — interactions
   1. zh / en language switch
   2. scroll reveal
   3. scroll-spy navigation
   4. mobile menu toggle
   5. WeChat QR dialog
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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
  /* 2. Scroll reveal                                                       */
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
  /* 3. Scroll-spy navigation                                               */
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
  /* 4. Mobile menu                                                         */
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
      if (window.innerWidth > 1040) closeNav();
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 5. WeChat QR dialog                                                     */
  /* ---------------------------------------------------------------------- */
  var wechatDialog = document.getElementById('wechat-dialog');
  var wechatOpeners = document.querySelectorAll('[data-open-wechat]');

  if (wechatDialog && typeof wechatDialog.showModal === 'function') {
    wechatOpeners.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (!wechatDialog.open) wechatDialog.showModal();
      });
    });

    var wechatClose = wechatDialog.querySelector('[data-close-wechat]');
    if (wechatClose) {
      wechatClose.addEventListener('click', function () {
        wechatDialog.close();
      });
    }

    // Click on the backdrop (the dialog element itself) closes it.
    wechatDialog.addEventListener('click', function (e) {
      if (e.target === wechatDialog) wechatDialog.close();
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 6. Footer year                                                         */
  /* ---------------------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
