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
  // Close on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      }
    });
  });

  /* ── Scroll-triggered fade-in animations ── */
  const fadeEls = document.querySelectorAll('.service-card, .influencer-card, .campaign-card, .why-card, .platform-card, .testimonial-card, .faq-item, .about-grid, .about-text, .section-header, .strip-img');
  fadeEls.forEach((el, i) => {
    el.classList.add('fade-in');
    el.classList.add(`fade-in-delay-${(i % 3) + 1}`);
  });

  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } }),
    { threshold: 0.12 }
  );
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  /* ── Influencer grid filter ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const infCards   = document.querySelectorAll('.influencer-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      infCards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  /* ── Testimonials slider ── */
  const track    = document.getElementById('testimonialsTrack');
  const dotsWrap = document.getElementById('testiDots');
  const cards    = track.querySelectorAll('.testimonial-card');
  let currentIdx = 0;
  let perView    = getPerView();
  let maxIdx     = Math.max(0, cards.length - perView);

  function getPerView() {
    if (window.innerWidth <= 768)  return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  // Build dots
  const totalDots = Math.ceil(cards.length / perView);
  for (let i = 0; i < totalDots; i++) {
    const dot = document.createElement('div');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function goTo(idx) {
    currentIdx = Math.max(0, Math.min(idx, maxIdx));
    const cardWidth = cards[0].offsetWidth + 24; // gap = 24px
    track.style.transform = `translateX(-${currentIdx * cardWidth}px)`;
    dotsWrap.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === currentIdx));
  }

  document.getElementById('testiPrev').addEventListener('click', () => goTo(currentIdx - 1));
  document.getElementById('testiNext').addEventListener('click', () => goTo(currentIdx + 1));

  window.addEventListener('resize', () => {
    perView  = getPerView();
    maxIdx   = Math.max(0, cards.length - perView);
    currentIdx = 0;
    goTo(0);
  });

  // Auto-advance
  setInterval(() => goTo((currentIdx + 1) > maxIdx ? 0 : currentIdx + 1), 5000);

  /* ── FAQ accordion ── */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item    = btn.parentElement;
      const isOpen  = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      // Open clicked if it wasn't open
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── Contact form submission (placeholder) ── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Message Sent!';
      btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
        btn.style.background = '';
        btn.disabled = false;
        contactForm.reset();
      }, 3000);
    });
  }

  /* ── Stats counter animation ── */
  function animateCount(el, target, suffix = '') {
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const counter = setInterval(() => {
      start += step;
      if (start >= target) { start = target; clearInterval(counter); }
      el.textContent = formatNum(Math.floor(start)) + suffix;
    }, 16);
  }
  function formatNum(n) {
    if (n >= 1e7) return (n / 1e7).toFixed(0) + 'Cr+';
    if (n >= 100) return n.toLocaleString('en-IN');
    return n;
  }

  const statsObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.stat strong').forEach(el => {
          const text = el.textContent.trim();
          const num  = parseFloat(text.replace(/[^0-9.]/g, ''));
          const suffix = text.replace(/[0-9.,]/g, '').replace('.', '');
          if (!isNaN(num)) animateCount(el, num, suffix);
        });
        statsObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) statsObs.observe(heroStats);

  /* ── Active nav link highlighting on scroll ── */
  const sections = document.querySelectorAll('section[id]');
  const navLinkItems = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    navLinkItems.forEach(a => {
      a.classList.toggle('active-nav', a.getAttribute('href') === `#${current}`);
    });
  }, { passive: true });

  /* ── Parallax on hero bubbles ── */
  document.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth  - 0.5) * 20;
    const my = (e.clientY / window.innerHeight - 0.5) * 20;
    document.querySelectorAll('.bubble').forEach((b, i) => {
      const factor = (i + 1) * 0.3;
      b.style.transform = `translate(${mx * factor}px, ${my * factor}px)`;
    });
  });

  /* ── Video fallback ── */
  const vid = document.getElementById('heroVideo');
  if (vid) {
    vid.addEventListener('error', () => {
      vid.parentElement.style.backgroundImage = "url('https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=500&fit=crop')";
      vid.parentElement.style.backgroundSize  = 'cover';
      vid.parentElement.style.backgroundPosition = 'center';
      vid.style.display = 'none';
    });
  }

});
