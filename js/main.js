/* ============================================================
   ConnectGrowMedia — main.js
   ============================================================ */

'use strict';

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
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const isOpen = navLinks.classList.contains('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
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

  // Determine how many cards visible at once
  const getVisible = () => window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 3;

  let current = 0;
  let visible = getVisible();
  const total  = cards.length;

  // Build dots
  const rebuildDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    const max = Math.ceil(total / visible);
    for (let i = 0; i < max; i++) {
      const d = document.createElement('div');
      d.className = 'camp-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => goTo(i * visible));
      dotsWrap.appendChild(d);
    }
  };

  const updateDots = () => {
    if (!dotsWrap) return;
    const dots = dotsWrap.querySelectorAll('.camp-dot');
    const page = Math.floor(current / visible);
    dots.forEach((d, i) => d.classList.toggle('active', i === page));
  };

  const goTo = (index) => {
    const max = total - visible;
    current = Math.max(0, Math.min(index, max));
    const cardWidth = cards[0].offsetWidth + 20; // gap = 20px
    slider.style.transform = `translateX(-${current * cardWidth}px)`;
    updateDots();
  };

  prevBtn && prevBtn.addEventListener('click', () => goTo(current - visible));
  nextBtn && nextBtn.addEventListener('click', () => goTo(current + visible));

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + visible < total - visible ? current + visible : 0), 5000);
  [prevBtn, nextBtn].forEach(b => b && b.addEventListener('click', () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + visible < total - visible ? current + visible : 0), 5000);
  }));

  // Recalculate on resize
  window.addEventListener('resize', () => {
    visible  = getVisible();
    current  = 0;
    slider.style.transform = 'translateX(0)';
    rebuildDots();
    updateDots();
  });

  rebuildDots();
})();

/* ── Influencer filter tabs ──────────────────────────────── */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.influencer-card');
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

/* ── Contact form submission (placeholder) ───────────────── */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;

    // Simulate async
    setTimeout(() => {
      btn.textContent = 'Message Sent!';
      btn.style.background = '#16a34a';
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
      }, 3000);
    }, 1200);
  });
})();

/* ── Fade-in on scroll (subtle) ──────────────────────────── */
(function () {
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
