/* ============================================================
   ConnectGrowMedia — main.js v3
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll ── */
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Hamburger ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    const [s1, s2, s3] = hamburger.querySelectorAll('span');
    if (open) {
      s1.style.transform = 'rotate(45deg) translate(5px,5px)';
      s2.style.opacity   = '0';
      s3.style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      [s1, s2, s3].forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }));

  /* ── Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); window.scrollTo({ top: t.offsetTop - 78, behavior: 'smooth' }); }
    });
  });

  /* ── Active nav on scroll ── */
  const sections     = document.querySelectorAll('section[id]');
  const navLinkItems = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
    navLinkItems.forEach(a => a.classList.toggle('active-nav', a.getAttribute('href') === `#${cur}`));
  }, { passive: true });

  /* ── Fade-in on scroll ── */
  const fadeTargets = document.querySelectorAll(
    '.service-def-card, .why-card, .influencer-card, .campaign-card, .process-step, .platform-card, .testimonial-card, .faq-item, .highlight-item, .im-float-card, .more-service-chip'
  );
  fadeTargets.forEach((el, i) => {
    el.classList.add('fade-in', `fade-in-delay-${(i % 3) + 1}`);
  });
  const fadeObs = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); fadeObs.unobserve(e.target); } }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));

  /* ── Influencer filter ── */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      document.querySelectorAll('.influencer-card').forEach(c =>
        c.classList.toggle('hidden', f !== 'all' && c.dataset.cat !== f)
      );
    });
  });

  /* ── Campaigns Slider ── */
  const campSlider   = document.getElementById('campaignsSlider');
  const campDotsWrap = document.getElementById('campDots');
  const campPrev     = document.getElementById('campPrev');
  const campNext     = document.getElementById('campNext');

  if (campSlider) {
    const cards = Array.from(campSlider.querySelectorAll('.campaign-card'));
    let idx = 0;
    const perView = () => window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 3;
    const totalSlides = () => Math.ceil(cards.length / perView());

    const buildDots = () => {
      campDotsWrap.innerHTML = '';
      for (let i = 0; i < totalSlides(); i++) {
        const d = document.createElement('button');
        d.className = 'camp-dot' + (i === 0 ? ' active' : '');
        d.setAttribute('aria-label', `Slide ${i + 1}`);
        d.addEventListener('click', () => goTo(i));
        campDotsWrap.appendChild(d);
      }
    };

    const goTo = i => {
      idx = Math.max(0, Math.min(i, totalSlides() - 1));
      const pv        = perView();
      const gap       = 20;
      const viewport  = campSlider.parentElement.clientWidth;
      const cardW     = (viewport - gap * (pv - 1)) / pv;
      const maxOffset = (cards.length - pv) * (cardW + gap);
      campSlider.style.transform = `translateX(-${Math.min(idx * pv * (cardW + gap), maxOffset)}px)`;
      campDotsWrap.querySelectorAll('.camp-dot').forEach((d, j) => d.classList.toggle('active', j === idx));
    };

    campPrev.addEventListener('click', () => goTo(idx - 1));
    campNext.addEventListener('click', () => goTo(idx + 1 >= totalSlides() ? 0 : idx + 1));

    // Touch swipe
    let tx = 0;
    campSlider.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    campSlider.addEventListener('touchend',   e => {
      const diff = tx - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goTo(diff > 0 ? (idx + 1 >= totalSlides() ? 0 : idx + 1) : idx - 1);
    });

    // Auto-play
    let timer = setInterval(() => goTo(idx + 1 >= totalSlides() ? 0 : idx + 1), 4500);
    campSlider.parentElement.addEventListener('mouseenter', () => clearInterval(timer));
    campSlider.parentElement.addEventListener('mouseleave', () => {
      timer = setInterval(() => goTo(idx + 1 >= totalSlides() ? 0 : idx + 1), 4500);
    });

    buildDots();
    window.addEventListener('resize', () => { buildDots(); goTo(0); });
  }

  /* ── FAQ Accordion ── */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── Contact form ── */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.innerHTML = '✅ Message Sent! We\'ll be in touch within 24hrs.';
      btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
      btn.style.boxShadow  = '0 8px 24px rgba(34,197,94,0.3)';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = 'Send Message 📩';
        btn.style.background = '';
        btn.style.boxShadow  = '';
        btn.disabled = false;
        form.reset();
      }, 4000);
    });
  }

  /* ── Hero stat counter ── */
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('.stat strong').forEach(el => {
          const raw    = el.textContent.trim();
          const num    = parseFloat(raw.replace(/[^0-9.]/g, ''));
          const suffix = raw.replace(/[0-9.]/g, '');
          if (isNaN(num)) return;
          let start = 0;
          const step  = num / (1800 / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= num) { start = num; clearInterval(timer); }
            el.textContent = (Number.isInteger(num) ? Math.floor(start) : start.toFixed(1)) + suffix;
          }, 16);
        });
      });
    }, { threshold: 0.6 }).observe(heroStats);
  }

  /* ── Mouse parallax on hero bubbles ── */
  document.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth  - 0.5) * 18;
    const my = (e.clientY / window.innerHeight - 0.5) * 18;
    document.querySelectorAll('.bubble').forEach((b, i) => {
      const f = (i + 1) * 0.28;
      b.style.transform = `translate(${mx * f}px, ${my * f}px)`;
    });
  });

  /* ── Video fallback ── */
  const vid      = document.getElementById('heroVideo');
  const fallback = document.getElementById('videoFallback');
  if (vid && fallback) {
    vid.addEventListener('error', () => {
      vid.style.display      = 'none';
      fallback.style.display = 'block';
    });
    // If video loads but nothing plays (empty src)
    setTimeout(() => {
      if (vid.readyState === 0) {
        vid.style.display      = 'none';
        fallback.style.display = 'block';
      }
    }, 3000);
  }

});
