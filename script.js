/*
  =====================================================
  FILE: script.js
  PROJECT: Eduma – Become a Teacher | Static Clone
  FEATURES:
    1. Sticky header shadow on scroll
    2. Mobile hamburger nav toggle
    3. Mobile dropdown / mega-menu accordion
    4. Parallax depth effect (hero, stats, CTA)
    5. Tab switcher (Instructor / Rules / Courses)
    6. Scroll reveal animation (IntersectionObserver)
    7. Counter animation for stats numbers
    8. Smooth scroll for anchor links
    9. Back-to-top button
  =====================================================
*/

/* Run everything after DOM is fully loaded */
document.addEventListener('DOMContentLoaded', function () {

  /* ══════════════════════════════════════════════
     1. CACHED DOM REFERENCES
     Get all elements once for performance
  ══════════════════════════════════════════════ */
  var header      = document.getElementById('mainHeader');
  var topbar      = document.getElementById('topbar');
  var hamburger   = document.getElementById('hamburger');
  var mainNav     = document.getElementById('mainNav');
  var backToTop   = document.getElementById('backToTop');

  /* Parallax layers */
  var parallaxHero  = document.getElementById('parallaxBg');    /* hero section bg */
  var parallaxStats = document.getElementById('parallaxStats'); /* stats bg */
  var parallaxCta   = document.getElementById('parallaxCta');   /* CTA bg */

  /* Stats section (for counter trigger) */
  var statsSection  = document.getElementById('statsParallax');
  var statNums      = document.querySelectorAll('.stat-item__num');

  /* Tab system */
  var tabBtns   = document.querySelectorAll('.tab-btn');
  var tabPanels = document.querySelectorAll('.tab-panel');

  /* Scroll reveal elements */
  var revealEls = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up');

  /* Dropdown / mega items (for mobile accordion) */
  var dropItems = document.querySelectorAll('.nav__item--drop, .nav__item--mega');

  /* Counter already run guard */
  var countersRun = false;


  /* ══════════════════════════════════════════════
     2. STICKY HEADER — add shadow on scroll
  ══════════════════════════════════════════════ */
  function onScroll () {
    var scrollY = window.pageYOffset;

    /* Add scrolled class for shadow */
    if (scrollY > 60) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }

    /* Show / hide back-to-top button */
    if (scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }

    /* Run parallax effect */
    runParallax();

    /* Run counter when stats section enters view */
    if (!countersRun && statsSection) {
      var rect = statsSection.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.8) {
        countersRun = true;
        animateAllCounters();
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); /* Run once on load */


  /* ══════════════════════════════════════════════
     3. MOBILE HAMBURGER TOGGLE
  ══════════════════════════════════════════════ */
  hamburger.addEventListener('click', function () {
    var isOpen = mainNav.classList.toggle('nav--open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  /* Close nav when clicking outside the header */
  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) {
      mainNav.classList.remove('nav--open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });


  /* ══════════════════════════════════════════════
     4. MOBILE DROPDOWN / MEGA-MENU ACCORDION
     On mobile, clicking the nav link toggles
     its child dropdown open/closed
  ══════════════════════════════════════════════ */
  dropItems.forEach(function (item) {
    var link = item.querySelector('.nav__link');

    link.addEventListener('click', function (e) {
      /* Only intercept on mobile viewports */
      if (window.innerWidth > 768) return;

      e.preventDefault(); /* Prevent navigation */

      var wasOpen = item.classList.contains('mobile-open');

      /* Close all other open items first */
      dropItems.forEach(function (other) {
        other.classList.remove('mobile-open');
      });

      /* Toggle clicked item */
      if (!wasOpen) {
        item.classList.add('mobile-open');
      }
    });
  });


  /* ══════════════════════════════════════════════
     5. PARALLAX DEPTH EFFECT
     Moves .parallax-bg layers at different speeds
     creating a depth illusion as user scrolls
  ══════════════════════════════════════════════ */
  function getParallaxOffset (element, speed) {
    if (!element) return 0;
    var section = element.parentElement;
    var rect    = section.getBoundingClientRect();
    var center  = rect.top + rect.height / 2 - window.innerHeight / 2;
    return center * speed;
  }

  function runParallax () {
    /* Hero bg moves at 0.4 speed (slower = more depth) */
    if (parallaxHero) {
      var hOffset = getParallaxOffset(parallaxHero, 0.4);
      parallaxHero.style.transform = 'translateY(' + hOffset + 'px)';
    }

    /* Stats bg moves at 0.35 speed */
    if (parallaxStats) {
      var sOffset = getParallaxOffset(parallaxStats, 0.35);
      parallaxStats.style.transform = 'translateY(' + sOffset + 'px)';
    }

    /* CTA bg moves at 0.3 speed */
    if (parallaxCta) {
      var cOffset = getParallaxOffset(parallaxCta, 0.3);
      parallaxCta.style.transform = 'translateY(' + cOffset + 'px)';
    }
  }

  /* Disable parallax on mobile for performance */
  window.addEventListener('resize', function () {
    if (window.innerWidth < 768) {
      [parallaxHero, parallaxStats, parallaxCta].forEach(function (el) {
        if (el) el.style.transform = 'translateY(0)';
      });
    }
  });


  /* ══════════════════════════════════════════════
     6. TAB SWITCHER
     Clicking a tab button shows matching panel
     and hides all others
  ══════════════════════════════════════════════ */
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');

      /* ── Update button states ── */
      tabBtns.forEach(function (b) {
        b.classList.remove('tab-btn--active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('tab-btn--active');
      btn.setAttribute('aria-selected', 'true');

      /* ── Update panel visibility ── */
      tabPanels.forEach(function (panel) {
        if (panel.id === targetId) {
          panel.removeAttribute('hidden');
          /* Re-trigger animation by removing and re-adding class */
          panel.style.animation = 'none';
          panel.offsetHeight;   /* reflow trick */
          panel.style.animation = '';
        } else {
          panel.setAttribute('hidden', '');
        }
      });
    });
  });


  /* ══════════════════════════════════════════════
     7. SCROLL REVEAL — IntersectionObserver
     Watches elements with .reveal-* classes
     and adds .is-visible when they enter view
  ══════════════════════════════════════════════ */
  if ('IntersectionObserver' in window) {

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); /* Only animate once */
        }
      });
    }, {
      threshold:  0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

  } else {
    /* Fallback: show all immediately if observer not supported */
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }


  /* ══════════════════════════════════════════════
     8. COUNTER ANIMATION
     Animates stat numbers from 0 → target value
     using requestAnimationFrame for smooth render
  ══════════════════════════════════════════════ */
  function animateCounter (el) {
    var target   = parseInt(el.getAttribute('data-count'), 10);
    var duration = 1800; /* ms */
    var start    = null;

    function step (timestamp) {
      if (!start) start = timestamp;

      var elapsed  = timestamp - start;
      var progress = Math.min(elapsed / duration, 1);

      /* Ease-out cubic: decelerates at end */
      var eased = 1 - Math.pow(1 - progress, 3);

      var current = Math.round(eased * target);

      /* Format numbers >= 1000 with commas */
      el.textContent = current >= 1000
        ? current.toLocaleString()
        : current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        /* Final exact value */
        el.textContent = target >= 1000
          ? target.toLocaleString()
          : target;
      }
    }

    requestAnimationFrame(step);
  }

  function animateAllCounters () {
    statNums.forEach(function (el) {
      animateCounter(el);
    });
  }


  /* ══════════════════════════════════════════════
     9. SMOOTH SCROLL — for anchor links
  ══════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var hash = this.getAttribute('href');

      /* Skip bare # links */
      if (hash === '#' || hash.length < 2) return;

      var target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      /* Offset for sticky header height */
      var offset    = header.offsetHeight + 12;
      var targetTop = target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });

      /* Close mobile nav after link click */
      mainNav.classList.remove('nav--open');
      hamburger.classList.remove('open');
    });
  });


  /* ══════════════════════════════════════════════
     10. BACK TO TOP BUTTON
  ══════════════════════════════════════════════ */
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ══════════════════════════════════════════════
     11. MEDIA CARD TILT EFFECT
     Subtle 3-D tilt on instructor image when
     mouse moves over it (desktop only)
  ══════════════════════════════════════════════ */
  var mediaCard = document.getElementById('mediaCard');

  if (mediaCard && window.innerWidth > 768) {
    mediaCard.addEventListener('mousemove', function (e) {
      var rect    = mediaCard.getBoundingClientRect();
      var centerX = rect.left + rect.width  / 2;
      var centerY = rect.top  + rect.height / 2;

      /* Rotation: max ±8 degrees */
      var rotateY =  ((e.clientX - centerX) / (rect.width  / 2)) * 6;
      var rotateX = -((e.clientY - centerY) / (rect.height / 2)) * 6;

      mediaCard.style.transform =
        'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
    });

    mediaCard.addEventListener('mouseleave', function () {
      mediaCard.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  }


  /* ══════════════════════════════════════════════
     12. WINDOW RESIZE — reset mobile states
  ══════════════════════════════════════════════ */
  var resizeTimer;

  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(function () {
      /* Close mobile nav on resize to desktop */
      if (window.innerWidth > 768) {
        mainNav.classList.remove('nav--open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');

        /* Close all mobile dropdowns */
        dropItems.forEach(function (item) {
          item.classList.remove('mobile-open');
        });
      }
    }, 150);
  });


}); /* END DOMContentLoaded */
