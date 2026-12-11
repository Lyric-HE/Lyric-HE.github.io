/* ==========================================================================
   Personal site — CSI205TC Question 2
   Vanilla JavaScript, no dependencies. Everything is progressive enhancement:
   the page is fully readable if this file fails to load.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  /* ------------------------------------------------------------------
     1. Colour scheme
     The chosen theme is stored in localStorage so it survives reloads;
     without a stored choice the operating-system preference is used.
     ------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeButton() {
    if (!themeToggle) {
      return;
    }
    var isDark = currentTheme() === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label',
      isDark ? 'Switch to light colour scheme' : 'Switch to dark colour scheme');
  }

  function applyTheme(theme, remember) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#070b13' : '#f7f9fc');
    }
    if (remember) {
      try {
        localStorage.setItem('theme', theme);
      } catch (error) {
        /* private browsing may block storage; the theme still works for this page */
      }
    }
    syncThemeButton();
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* Follow OS changes only while the visitor has not picked a theme manually. */
  if (window.matchMedia) {
    var colourQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var storedTheme = null;
    try {
      storedTheme = localStorage.getItem('theme');
    } catch (error) {
      storedTheme = null;
    }
    if (!storedTheme) {
      var onColourChange = function (event) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      };
      if (colourQuery.addEventListener) {
        colourQuery.addEventListener('change', onColourChange);
      } else if (colourQuery.addListener) {
        colourQuery.addListener(onColourChange);
      }
    }
  }

  /* ------------------------------------------------------------------
     2. Mobile navigation
     ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  function closeNavigation() {
    if (!header || !navToggle) {
      return;
    }
    header.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  function openNavigation() {
    if (!header || !navToggle) {
      return;
    }
    header.classList.add('nav-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close navigation menu');
  }

  if (navToggle && header) {
    navToggle.addEventListener('click', function () {
      if (header.classList.contains('nav-open')) {
        closeNavigation();
      } else {
        openNavigation();
      }
    });

    /* Close after choosing a destination, on Escape, and on an outside click. */
    if (nav) {
      nav.addEventListener('click', function (event) {
        if (event.target && event.target.tagName === 'A') {
          closeNavigation();
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        closeNavigation();
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!header.classList.contains('nav-open')) {
        return;
      }
      if (event.target instanceof Node && !header.contains(event.target)) {
        closeNavigation();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 864) {
        closeNavigation();
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Header shadow once the page is scrolled
     ------------------------------------------------------------------ */
  if (header) {
    var scrollQueued = false;
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      scrollQueued = false;
    };
    window.addEventListener('scroll', function () {
      if (!scrollQueued) {
        scrollQueued = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });
    updateHeader();
  }

  /* ------------------------------------------------------------------
     4. Reveal elements as they enter the viewport
     Requested for users who prefer reduced motion, this is skipped and
     everything is shown immediately.
     ------------------------------------------------------------------ */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function showRevealItem(item) {
    item.classList.add('is-visible');
  }

  function showAllRevealItems() {
    revealItems.forEach(showRevealItem);
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    showAllRevealItems();
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          showRevealItem(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });

    /* Safety net: never leave content hidden if the observer misbehaves. */
    window.setTimeout(function () {
      revealItems.forEach(function (item) {
        if (!item.classList.contains('is-visible')) {
          showRevealItem(item);
        }
      });
    }, 4000);
  }

  /* ------------------------------------------------------------------
     5. Highlight the navigation link of the section in view
     ------------------------------------------------------------------ */
  var sectionIds = ['about', 'skills', 'coursework', 'contact'];
  var navLinks = {};
  sectionIds.forEach(function (id) {
    var link = document.querySelector('.site-nav a[href="#' + id + '"]');
    if (link) {
      navLinks[id] = link;
    }
  });

  function setActiveLink(id) {
    Object.keys(navLinks).forEach(function (key) {
      navLinks[key].classList.toggle('is-active', key === id);
      if (key === id) {
        navLinks[key].setAttribute('aria-current', 'true');
      } else {
        navLinks[key].removeAttribute('aria-current');
      }
    });
  }

  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length && Object.keys(navLinks).length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------
     6. Footer year
     ------------------------------------------------------------------ */
  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
}());
