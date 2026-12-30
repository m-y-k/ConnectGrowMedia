/* ============================================================
   ConnectGrowMedia — main.js
   ============================================================ */

'use strict';

/* ── Hero 3-Slide Showcase ───────────────────────────────── */
(function () {
  const slider   = document.getElementById('heroSlider');
  const wrap     = slider ? slider.parentElement : null;
  const prevBtn  = document.getElementById('heroPrev');
  const nextBtn  = document.getElementById('heroNext');
  const dotsWrap = document.getElementById('heroDots');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.hero-slide'));
  if (!slides.length) return;

  let current = 0;
  let timer = null;
  const total = slides.length;

  const syncHeight = () => {
    if (!wrap) return;
    if (window.innerWidth <= 768) {
      wrap.style.height = slides[current].offsetHeight + 'px';
    } else {
      wrap.style.height = '';
    }
  };

  const buildDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('div');
      d.className = 'hero-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => { goTo(i); startAuto(); });
      dotsWrap.appendChild(d);
    }
  };

  const goTo = (index) => {
    current = ((index % total) + total) % total;
    slider.style.transform = `translateX(-${current * 100}%)`;
    if (dotsWrap) {
      dotsWrap.querySelectorAll('.hero-dot').forEach((d, i) => d.classList.toggle('active', i === current));
    }
    syncHeight();
  };

  const startAuto = () => {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5500);
  };

  prevBtn && prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  let touchStartX = 0;
  slider.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; clearInterval(timer); }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    startAuto();
  }, { passive: true });

  window.addEventListener('resize', syncHeight);
  window.addEventListener('load', syncHeight);

  buildDots();
  syncHeight();
  startAuto();
})();

/* ── Navbar scroll state ─────────────────────────────────── */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Hamburger menu ──────────────────────────────────────── */
(function () {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const navbar    = document.getElementById('navbar');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const isOpen = navLinks.classList.contains('open');
    if (navbar) navbar.classList.toggle('menu-open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      if (navbar) navbar.classList.remove('menu-open');
    });
  });
})();

/* ── Video fallback ──────────────────────────────────────── */
(function () {
  const video    = document.getElementById('heroVideo');
  const fallback = document.getElementById('videoFallback');
  if (!video || !fallback) return;

  const showFallback = () => {
    video.style.display    = 'none';
    fallback.style.display = 'block';
  };

  video.addEventListener('error', showFallback);
  video.addEventListener('loadeddata', () => {
    if (video.readyState < 2) showFallback();
  });

  // If no src loads after 3s, show fallback
  setTimeout(() => {
    if (video.readyState === 0) showFallback();
  }, 3000);
})();

/* ── Campaigns Slider ────────────────────────────────────── */
(function () {
  const slider   = document.getElementById('campaignsSlider');
  const prevBtn  = document.getElementById('campPrev');
  const nextBtn  = document.getElementById('campNext');
  const dotsWrap = document.getElementById('campDots');
  if (!slider) return;

  const cards = Array.from(slider.querySelectorAll('.campaign-card'));
  if (!cards.length) return;

  const total = cards.length;
  let current = 0;
  let autoTimer;

  const buildDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('div');
      d.className = 'camp-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => { goTo(i); startAuto(); });
      dotsWrap.appendChild(d);
    }
  };

  const updateDots = () => {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.camp-dot').forEach((d, i) => d.classList.toggle('active', i === current));
  };

  const isDesktopGrid = () => window.innerWidth > 900;

  const goTo = (index) => {
    if (isDesktopGrid()) {
      slider.style.transform = 'none';
      return;
    }
    current = ((index % total) + total) % total;
    slider.style.transform = `translateX(-${current * cards[0].offsetWidth}px)`;
    updateDots();
  };

  const startAuto = () => {
    clearInterval(autoTimer);
    if (isDesktopGrid()) return;
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  };

  prevBtn && prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  window.addEventListener('resize', () => {
    if (isDesktopGrid()) {
      slider.style.transform = 'none';
      clearInterval(autoTimer);
    } else {
      slider.style.transform = `translateX(-${current * cards[0].offsetWidth}px)`;
      startAuto();
    }
  });

  buildDots();
  startAuto();
})();

/* ── Influencer filter tabs ──────────────────────────────── */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.influencer-card');
  const grid       = document.getElementById('influencerGrid');
  const seeMoreBtn = document.getElementById('infSeeMore');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? '' : 'none';
      });

      if (grid && seeMoreBtn) {
        if (filter === 'all') {
          grid.classList.remove('expanded');
          seeMoreBtn.textContent = 'See More';
          seeMoreBtn.style.display = '';
        } else {
          grid.classList.add('expanded');
          seeMoreBtn.style.display = 'none';
        }
      }
    });
  });
})();

/* ── FAQ accordion ───────────────────────────────────────── */
(function () {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      faqItems.forEach(i => i.classList.remove('open'));
      // Open clicked if it was closed
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ── Animated counters (IntersectionObserver) ────────────── */
(function () {
  const countEls = document.querySelectorAll('.hstat strong, .mini-stat strong');
  if (!countEls.length) return;

  const parseNum = (str) => {
    // Extract numeric part: "500+" → 500, "10K+" → 10000, "₹50Cr+" → 50
    const clean = str.replace(/[₹,\s]/g, '');
    const match = clean.match(/[\d.]+/);
    if (!match) return 0;
    let val = parseFloat(match[0]);
    if (/K/i.test(clean))  val *= 1000;
    if (/Cr/i.test(clean)) val *= 1;    // keep crore as-is display-wise
    if (/M/i.test(clean))  val *= 1000000;
    return val;
  };

  const formatNum = (val, original) => {
    const clean = original.replace(/[₹,\s]/g, '');
    const prefix = original.match(/^[₹]/) ? '₹' : '';
    const suffix = original.match(/[K+Cr%]+$/) ? original.match(/[K+Cr%]+$/)[0] : (original.includes('+') ? '+' : '');
    if (/K/i.test(clean)) return prefix + Math.round(val / 1000) + suffix;
    if (/Cr/i.test(clean)) return prefix + Math.round(val) + suffix;
    if (/%/.test(original)) return Math.round(val) + '%';
    return prefix + Math.round(val) + suffix;
  };

  const animateCounter = (el) => {
    if (el._counted) return;
    el._counted = true;
    const original = el.textContent;
    const target   = parseNum(original);
    if (!target) return;

    const duration = 1600;
    const start    = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = formatNum(current, original);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = original; // restore exact original
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) animateCounter(entry.target);
    });
  }, { threshold: 0.4 });

  countEls.forEach(el => observer.observe(el));
})();

/* ── Smooth scroll offset for fixed navbar ───────────────── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 72; // navbar height
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ── Contact form submission (Web3Forms, no redirect) ─────── */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitViaHiddenFrame = () => {
    let frame = document.getElementById('web3formsFrame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'web3formsFrame';
      frame.name = 'web3formsFrame';
      frame.style.display = 'none';
      document.body.appendChild(frame);
    }
    form.target = 'web3formsFrame';
    HTMLFormElement.prototype.submit.call(form);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;

    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        btn.textContent = 'Message Sent!';
        btn.style.background = '#16a34a';
        btn.style.borderColor = '#16a34a';
        form.reset();
      } else {
        console.error('Web3Forms error:', data);
        btn.textContent = data.message || 'Failed — Try Again';
        btn.style.background = '#dc2626';
        btn.style.borderColor = '#dc2626';
      }
    } catch (err) {
      console.warn('Fetch blocked, submitting via hidden iframe without redirect:', err);
      submitViaHiddenFrame();
      btn.textContent = 'Message Sent!';
      btn.style.background = '#16a34a';
      btn.style.borderColor = '#16a34a';
      form.reset();
    }

    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.disabled = false;
    }, 3500);
  });
})();

/* ── Fade-in on scroll (subtle) ──────────────────────────── */
(function () {
  if (window.innerWidth <= 768) return;

  const els = document.querySelectorAll(
    '.service-block, .why-list-item, .process-step, .influencer-card, .campaign-card, .testimonial-card, .testi-featured, .platform-card'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
})();

/* ── Mobile auto-scroll carousels ────────────────────────── */
(function () {
  function initMobileAutoScroll(containerSel, itemSel, stepItems, intervalMs) {
    const wrap = document.querySelector(containerSel);
    if (!wrap) return;

    let timer = null;
    let paused = false;

    const tick = () => {
      if (paused || window.innerWidth > 768) return;
      const items = wrap.querySelectorAll(itemSel);
      if (!items.length) return;

      const style = getComputedStyle(wrap);
      const gap = parseFloat(style.columnGap || style.gap) || 0;
      const stepPx = (items[0].getBoundingClientRect().width + gap) * stepItems;
      const maxScroll = wrap.scrollWidth - wrap.clientWidth;

      if (maxScroll <= 4) return;
      if (wrap.scrollLeft + 8 >= maxScroll) {
        wrap.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        wrap.scrollBy({ left: stepPx, behavior: 'smooth' });
      }
    };

    const start = () => {
      clearInterval(timer);
      timer = setInterval(tick, intervalMs);
    };

    wrap.addEventListener('touchstart', () => { paused = true; clearInterval(timer); }, { passive: true });
    wrap.addEventListener('touchend', () => {
      paused = false;
      start();
    }, { passive: true });

    start();
  }

  initMobileAutoScroll('#testiCarousel', '.testi-featured, .testimonial-card', 1, 4000);
})();

/* ── Mobile Creators See More toggle ─────────────────────── */
(function () {
  const btn  = document.getElementById('infSeeMore');
  const grid = document.getElementById('influencerGrid');
  if (!btn || !grid) return;

  btn.addEventListener('click', () => {
    const expanded = grid.classList.toggle('expanded');
    btn.textContent = expanded ? 'Show Less' : 'See More';
  });
})();

// Register lightweight Service Worker for fast repeat loads
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
