/* ============================================================
   ConnectGrowMedia — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll effect ── */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ── Hamburger mobile menu ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  /* ── Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) { e.preventDefault(); window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' }); }
    });
  });

  /* ── Active nav link on scroll ── */
  const sections     = document.querySelectorAll('section[id]');
  const navLinkItems = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
    navLinkItems.forEach(a => a.classList.toggle('active-nav', a.getAttribute('href') === `#${current}`));
  }, { passive: true });

  /* ── Scroll-triggered fade-ins ── */
  const fadeTargets = document.querySelectorAll(
    '.service-card, .influencer-card, .campaign-card, .why-card, .platform-card, .testimonial-card, .faq-item, .strip-img, .about-grid, .section-header'
  );
  fadeTargets.forEach((el, i) => {
    el.classList.add('fade-in');
    el.classList.add(`fade-in-delay-${(i % 3) + 1}`);
  });
  const fadeObs = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); fadeObs.unobserve(e.target); } }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));

  /* ── Influencer grid filter ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const infCards   = document.querySelectorAll('.influencer-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      infCards.forEach(card => card.classList.toggle('hidden', filter !== 'all' && card.dataset.cat !== filter));
    });
  });

  /* ── CAMPAIGNS SLIDER ── */
  const campSlider   = document.getElementById('campaignsSlider');
  const campDotsWrap = document.getElementById('campDots');

  if (campSlider) {
    const campCards = campSlider.querySelectorAll('.campaign-card');
    let campIdx  = 0;

    function campPerView() {
      if (window.innerWidth <= 768)  return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function buildCampDots() {
      campDotsWrap.innerHTML = '';
      const total = Math.ceil(campCards.length / campPerView());
      for (let i = 0; i < total; i++) {
        const d = document.createElement('button');
        d.className = 'camp-dot' + (i === 0 ? ' active' : '');
        d.setAttribute('aria-label', `Slide ${i + 1}`);
        d.addEventListener('click', () => campGoTo(i));
        campDotsWrap.appendChild(d);
      }
    }

    function campGoTo(idx) {
      const perView  = campPerView();
      const maxIdx   = Math.max(0, campCards.length - perView);
      campIdx = Math.max(0, Math.min(idx, Math.ceil(campCards.length / perView) - 1));

      // Calculate pixel offset: each card width = (viewport width - gaps) / perView
      const viewport   = campSlider.parentElement.clientWidth;
      const gap        = 20;
      const cardWidth  = (viewport - gap * (perView - 1)) / perView;
      const offset     = campIdx * (cardWidth + gap) * perView;
      campSlider.style.transform = `translateX(-${Math.min(offset, (campCards.length - perView) * (cardWidth + gap))}px)`;

      campDotsWrap.querySelectorAll('.camp-dot').forEach((d, i) => d.classList.toggle('active', i === campIdx));
    }

    document.getElementById('campPrev').addEventListener('click', () => campGoTo(campIdx - 1));
    document.getElementById('campNext').addEventListener('click', () => campGoTo(campIdx + 1));

    // Auto-advance
    let campAuto = setInterval(() => {
      const totalDots = Math.ceil(campCards.length / campPerView());
      campGoTo(campIdx + 1 >= totalDots ? 0 : campIdx + 1);
    }, 4500);

    // Pause on hover
    campSlider.parentElement.addEventListener('mouseenter', () => clearInterval(campAuto));
    campSlider.parentElement.addEventListener('mouseleave', () => {
      campAuto = setInterval(() => {
        const totalDots = Math.ceil(campCards.length / campPerView());
        campGoTo(campIdx + 1 >= totalDots ? 0 : campIdx + 1);
      }, 4500);
    });

    // Touch/swipe support
    let touchStartX = 0;
    campSlider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    campSlider.addEventListener('touchend',   e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) campGoTo(diff > 0 ? campIdx + 1 : campIdx - 1);
    });

    buildCampDots();
    window.addEventListener('resize', () => { buildCampDots(); campGoTo(0); });
  }

  /* ── TESTIMONIALS SLIDER ── */
  const testiTrack = document.getElementById('testimonialsTrack');
  const testiDots  = document.getElementById('testiDots');

  if (testiTrack) {
    const testiCards = testiTrack.querySelectorAll('.testimonial-card');
    let testiIdx = 0;

    function testiPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 900) return 2;
      return 3;
    }

    function buildTestiDots() {
      testiDots.innerHTML = '';
      const total = Math.ceil(testiCards.length / testiPerView());
      for (let i = 0; i < total; i++) {
        const d = document.createElement('div');
        d.className = 'testi-dot' + (i === 0 ? ' active' : '');
        d.addEventListener('click', () => testiGoTo(i));
        testiDots.appendChild(d);
      }
    }

    function testiGoTo(idx) {
      const perView = testiPerView();
      const maxIdx  = Math.max(0, Math.ceil(testiCards.length / perView) - 1);
      testiIdx = Math.max(0, Math.min(idx, maxIdx));
      const gap       = 20;
      const cardWidth = testiCards[0].offsetWidth + gap;
      testiTrack.style.transform = `translateX(-${testiIdx * cardWidth * perView}px)`;
      testiDots.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === testiIdx));
    }

    document.getElementById('testiPrev').addEventListener('click', () => testiGoTo(testiIdx - 1));
    document.getElementById('testiNext').addEventListener('click', () => {
      const totalDots = Math.ceil(testiCards.length / testiPerView());
      testiGoTo(testiIdx + 1 >= totalDots ? 0 : testiIdx + 1);
    });

    // Auto-advance
    setInterval(() => {
      const totalDots = Math.ceil(testiCards.length / testiPerView());
      testiGoTo(testiIdx + 1 >= totalDots ? 0 : testiIdx + 1);
    }, 5500);

    buildTestiDots();
    window.addEventListener('resize', () => { buildTestiDots(); testiGoTo(0); });
  }

  /* ── FAQ accordion ── */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── Contact form (placeholder) ── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Message Sent! We\'ll be in touch.';
      btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
      btn.style.boxShadow  = '0 8px 24px rgba(34,197,94,0.3)';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
        btn.style.background = '';
        btn.style.boxShadow  = '';
        btn.disabled = false;
        contactForm.reset();
      }, 3500);
    });
  }

  /* ── Hero stat counter animation ── */
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    const statsObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('.stat strong').forEach(el => {
          const raw    = el.textContent.trim();
          const num    = parseFloat(raw.replace(/[^0-9.]/g, ''));
          const suffix = raw.replace(/[0-9.]/g, '');
          if (isNaN(num)) return;
          let start = 0;
          const step = num / (1800 / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= num) { start = num; clearInterval(timer); }
            el.textContent = (Number.isInteger(num) ? Math.floor(start) : start.toFixed(1)) + suffix;
          }, 16);
        });
        statsObs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    statsObs.observe(heroStats);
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
  const vid = document.getElementById('heroVideo');
  if (vid) {
    vid.addEventListener('error', () => {
      vid.style.display = 'none';
      vid.parentElement.style.backgroundImage   = "url('https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=500&fit=crop')";
      vid.parentElement.style.backgroundSize    = 'cover';
      vid.parentElement.style.backgroundPosition = 'center';
    });
  }

});
