/* =========================================================
   Global Missionary Pentecostal Church — script.js v2.0
   ENHANCED: Glassmorphism · Advanced Animations · Micro-interactions
   ========================================================= */

/* ============================================================
   IMMEDIATE EXECUTION — Page transition reveal
   ============================================================ */
(function () {
  const overlay = document.getElementById('pageTransition');
  if (overlay) {
    // Cross element inside overlay
    if (!overlay.querySelector('.page-transition-cross')) {
      const cross = document.createElement('span');
      cross.className = 'page-transition-cross';
      cross.textContent = '✝';
      overlay.appendChild(cross);
    }
    // Kick open animation shortly after load
    requestAnimationFrame(() => {
      overlay.classList.add('opening');
      setTimeout(() => overlay.classList.remove('opening'), 600);
    });
  }
})();

/* ============================================================
   DOM READY
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. SCROLL PROGRESS BAR
     ---------------------------------------------------------- */
  const progressBar = createEl('div', { id: 'scrollProgress' });
  document.body.prepend(progressBar);

  function updateProgress() {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ----------------------------------------------------------
     2. CURSOR SPOTLIGHT — desktop only
     ---------------------------------------------------------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    const spotlight = createEl('div', { className: 'cursor-spotlight' });
    document.body.appendChild(spotlight);
    let mx = -999, my = -999;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      spotlight.style.left = mx + 'px';
      spotlight.style.top  = my + 'px';
    });
    // Hide when cursor leaves window
    document.addEventListener('mouseleave', () => { spotlight.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { spotlight.style.opacity = '1'; });
  }

  /* ----------------------------------------------------------
     3. NAVBAR — scroll + glass intensity
     ---------------------------------------------------------- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const handleNavScroll = () => {
      const scrolled = window.scrollY > 50;
      navbar.classList.toggle('scrolled', scrolled);
      // Intensify glass on scroll
      navbar.style.backdropFilter = scrolled ? 'blur(24px)' : 'blur(18px)';
    };
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }

  /* ----------------------------------------------------------
     4. ANIMATED HAMBURGER TOGGLE
     ---------------------------------------------------------- */
  const toggler = document.querySelector('.navbar-toggler');
  const navbarCollapse = document.getElementById('navbarNav');

  // Replace the Bootstrap toggler-icon with our animated bars
  if (toggler && !toggler.querySelector('.toggler-bar')) {
    toggler.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const bar = createEl('span', { className: 'toggler-bar' });
      toggler.appendChild(bar);
    }
  }

  if (navbarCollapse && toggler) {
    // Track open/close state manually
    navbarCollapse.addEventListener('show.bs.collapse',   () => toggler.setAttribute('aria-expanded', 'true'));
    navbarCollapse.addEventListener('hide.bs.collapse',   () => toggler.setAttribute('aria-expanded', 'false'));
    navbarCollapse.addEventListener('shown.bs.collapse',  () => toggler.setAttribute('aria-expanded', 'true'));
    navbarCollapse.addEventListener('hidden.bs.collapse', () => toggler.setAttribute('aria-expanded', 'false'));

    // Close on nav link click (mobile)
    navbarCollapse.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
        if (bsCollapse) bsCollapse.hide();
      });
    });
  }

  /* ----------------------------------------------------------
     5. ACTIVE NAV LINK — highlight current page
     ---------------------------------------------------------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ----------------------------------------------------------
     6. SMOOTH PAGE TRANSITIONS — curtain wipe
     ---------------------------------------------------------- */
  const overlay = document.getElementById('pageTransition');
  if (overlay) {
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (
        href &&
        !href.startsWith('#') &&
        !href.startsWith('mailto') &&
        !href.startsWith('tel') &&
        !href.includes('://') &&
        link.target !== '_blank'
      ) {
        link.addEventListener('click', e => {
          e.preventDefault();
          document.body.classList.add('is-transitioning');
          overlay.classList.add('closing');
          setTimeout(() => { window.location.href = href; }, 480);
        });
      }
    });
  }

  /* ----------------------------------------------------------
     7. INTERSECTION OBSERVER — Multi-class scroll animations
     ---------------------------------------------------------- */
  const animClasses = [
    '.fade-up',
    '.fade-in',
    '.slide-left',
    '.slide-right',
    '.scale-in',
  ];

  const scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        scrollObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.10, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll(animClasses.join(',')).forEach(el => {
    scrollObserver.observe(el);
  });

  /* ----------------------------------------------------------
     8. STAGGERED CARD ANIMATIONS — auto-assign delays
     ---------------------------------------------------------- */
  document.querySelectorAll('.row').forEach(row => {
    const cards = row.querySelectorAll('.card-lift, .ministry-card, .event-card');
    cards.forEach((card, i) => {
      if (!card.classList.contains('fade-up') &&
          !card.classList.contains('slide-left') &&
          !card.classList.contains('slide-right') &&
          !card.classList.contains('scale-in')) {
        card.classList.add('fade-up');
        if (i > 0 && i <= 5) card.classList.add(`delay-${i}`);
        scrollObserver.observe(card);
      }
    });
  });

  /* ----------------------------------------------------------
     9. COUNTER ANIMATION — stats
     ---------------------------------------------------------- */
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (isNaN(target)) return;

        const suffix   = el.dataset.suffix || '';
        const duration = 2000;
        let startTime  = null;

        const tick = ts => {
          if (!startTime) startTime = ts;
          const progress = Math.min((ts - startTime) / duration, 1);
          const value    = Math.floor(easeOutCubic(progress) * target);
          el.textContent = value.toLocaleString() + (progress < 1 ? '' : suffix);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  /* ----------------------------------------------------------
     10. BUTTON RIPPLE EFFECT
     ---------------------------------------------------------- */
  document.querySelectorAll(
    '.btn-primary-gold, .btn-outline-gold, .btn-outline-white'
  ).forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 1.5;
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;

      const ripple = createEl('span', { className: 'ripple-bubble' });
      Object.assign(ripple.style, {
        width:  size + 'px',
        height: size + 'px',
        left:   x + 'px',
        top:    y + 'px',
      });
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* ----------------------------------------------------------
     11. CARD MAGNETIC HOVER — subtle tilt effect
     ---------------------------------------------------------- */
  document.querySelectorAll('.card-lift, .ministry-card, .stat-box').forEach(card => {
    card.addEventListener('mousemove', function (e) {
      const rect   = this.getBoundingClientRect();
      const x      = (e.clientX - rect.left) / rect.width  - 0.5;  // -0.5 → 0.5
      const y      = (e.clientY - rect.top)  / rect.height - 0.5;
      const tiltX  = y * -6;   // degrees
      const tiltY  = x * 6;

      this.style.transform = `translateY(-10px) scale(1.01) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      this.style.transformStyle = 'preserve-3d';

      // Update ministry card glow position
      if (this.classList.contains('ministry-card')) {
        const px = (e.clientX - rect.left) / rect.width  * 100;
        const py = (e.clientY - rect.top)  / rect.height * 100;
        this.style.setProperty('--mx', px + '%');
        this.style.setProperty('--my', py + '%');
      }
    });
    card.addEventListener('mouseleave', function () {
      this.style.transform = '';
    });
  });

  /* ----------------------------------------------------------
     12. SCROLL-TO-TOP with progress ring
     ---------------------------------------------------------- */
  let scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    // Add progress ring SVG inside button
    const svg = `
      <svg class="progress-ring" viewBox="0 0 58 58">
        <circle cx="29" cy="29" r="26"/>
      </svg>`;
    scrollTopBtn.insertAdjacentHTML('afterbegin', svg);

    const circle = scrollTopBtn.querySelector('.progress-ring circle');
    const circumference = 2 * Math.PI * 26; // r=26
    circle.style.strokeDasharray  = circumference;
    circle.style.strokeDashoffset = circumference;

    window.addEventListener('scroll', () => {
      const scrolled  = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress  = scrolled / maxScroll;
      const offset    = circumference - progress * circumference;

      circle.style.strokeDashoffset = offset;
      scrollTopBtn.classList.toggle('visible', scrolled > 400);
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     13. HERO PARTICLES — floating gold dots
     ---------------------------------------------------------- */
  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    let particleWrap = heroSection.querySelector('.hero-particles');
    if (!particleWrap) {
      particleWrap = createEl('div', { className: 'hero-particles' });
      heroSection.appendChild(particleWrap);
    }

    function spawnParticle() {
      const p    = createEl('span', { className: 'hero-particle' });
      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const dur  = Math.random() * 8 + 6;
      const del  = Math.random() * 4;

      Object.assign(p.style, {
        width:            size + 'px',
        height:           size + 'px',
        left:             left + '%',
        bottom:           '-10px',
        animationDuration: dur + 's',
        animationDelay:   del + 's',
        opacity:          Math.random() * 0.4 + 0.1,
      });
      particleWrap.appendChild(p);
      setTimeout(() => p.remove(), (dur + del) * 1000);
    }

    // Spawn particles periodically
    for (let i = 0; i < 8; i++) spawnParticle();
    const particleInterval = setInterval(spawnParticle, 1200);

    // Clean up when hero scrolls out of view
    const heroObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clearInterval(particleInterval);
    });
    heroObserver.observe(heroSection);
  }

  /* ----------------------------------------------------------
     14. CONTACT FORM — Enhanced validation with shake + glow
     ---------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {

    // Real-time validation feedback
    contactForm.querySelectorAll('.form-control-custom').forEach(input => {
      input.addEventListener('input', function () {
        if (this.style.borderColor === 'rgb(211, 47, 47)') {
          this.style.borderColor = '';
          this.classList.remove('error-shake');
          const errId = this.id + 'Error';
          const err   = document.getElementById(errId);
          if (err) err.classList.remove('show');
        }
      });

      // Focus glow pulse
      input.addEventListener('focus', function () {
        this.parentElement.style.setProperty('--focus-glow', '1');
      });
    });

    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      // Clear previous errors
      contactForm.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
      contactForm.querySelectorAll('.form-control-custom').forEach(el => {
        el.style.borderColor = '';
        el.classList.remove('error-shake');
      });

      const fields = {
        name:    { el: document.getElementById('name'),    min: 2,  msg: 'Please enter your full name (at least 2 characters).' },
        email:   { el: document.getElementById('email'),   check: isValidEmail, msg: 'Please enter a valid email address.' },
        subject: { el: document.getElementById('subject'), min: 1,  msg: 'Please enter a subject.' },
        message: { el: document.getElementById('message'), min: 10, msg: 'Please enter a message (at least 10 characters).' },
      };

      Object.entries(fields).forEach(([key, cfg]) => {
        if (!cfg.el) return;
        const val = cfg.el.value.trim();
        let fieldValid = true;

        if (cfg.check  && !cfg.check(val)) fieldValid = false;
        if (cfg.min    && val.length < cfg.min) fieldValid = false;

        if (!fieldValid) {
          valid = false;
          showFieldError(key + 'Error', cfg.el, cfg.msg);
        }
      });

      if (valid) {
        showFormSuccess();
        contactForm.reset();
      }
    });
  }

  function showFieldError(errId, input, msg) {
    const err = document.getElementById(errId);
    if (err) {
      err.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> ${msg}`;
      err.classList.add('show');
    }
    if (input) {
      input.style.borderColor = '#d32f2f';
      input.style.boxShadow   = '0 0 0 3px rgba(211,47,47,.12)';
      // Trigger shake
      input.classList.remove('error-shake');
      void input.offsetWidth; // reflow
      input.classList.add('error-shake');
    }
  }

  function showFormSuccess() {
    const successMsg = document.getElementById('formSuccess');
    if (successMsg) {
      successMsg.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        Your message has been received! We'll get back to you within 24 hours.`;
      successMsg.classList.add('show');
      setTimeout(() => successMsg.classList.remove('show'), 7000);
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ----------------------------------------------------------
     15. SERMON FILTER with animation
     ---------------------------------------------------------- */
  const filterBtns  = document.querySelectorAll('.sermon-filter-btn');
  const sermonCards = document.querySelectorAll('.sermon-card-wrap');

  if (filterBtns.length && sermonCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        sermonCards.forEach((card, i) => {
          const match = filter === 'all' || card.dataset.category === filter;
          if (match) {
            card.style.display = '';
            // Staggered re-entry
            card.style.opacity   = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
              card.style.transition = 'opacity .4s ease, transform .4s ease';
              card.style.opacity    = '1';
              card.style.transform  = 'translateY(0)';
            }, i * 60);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ----------------------------------------------------------
     16. SMOOTH SECTION REVEAL — SVG wave dividers
     ---------------------------------------------------------- */
  injectWaveDividers();

  /* ----------------------------------------------------------
     17. NAVBAR LINK SLIDE INDICATOR (desktop)
     ---------------------------------------------------------- */
  initNavIndicator();

  /* ----------------------------------------------------------
     18. PARALLAX — subtle hero content shift on scroll
     ---------------------------------------------------------- */
  const heroContent = document.querySelector('.hero-content');
  const heroCross   = document.querySelector('.hero-cross');
  if (heroContent || heroCross) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (heroContent) heroContent.style.transform = `translateY(${y * 0.12}px)`;
      if (heroCross)   heroCross.style.transform   = `translateY(calc(-50% + ${y * 0.06}px))`;
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     19. INPUT LABEL FLOAT ANIMATION (contact form)
     ---------------------------------------------------------- */
  document.querySelectorAll('.form-group').forEach(group => {
    const input = group.querySelector('.form-control-custom');
    const label = group.querySelector('label');
    if (!input || !label) return;

    const checkFill = () => {
      if (input.value.trim()) label.style.color = 'var(--navy)';
    };
    input.addEventListener('blur', checkFill);
    checkFill();
  });

  /* ----------------------------------------------------------
     20. SECTION ENTRANCE — heading underline animation
     ---------------------------------------------------------- */
  const titleObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('title-visible');
        titleObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.section-title').forEach(el => {
    el.style.position = 'relative';
    titleObserver.observe(el);
  });

  /* ----------------------------------------------------------
     21. SCROLL HINT ARROW (home hero)
     ---------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const hint = createEl('div', { className: 'scroll-hint' });
    hint.innerHTML = `
      <div class="scroll-hint-text">Scroll</div>
      <div class="scroll-hint-line"></div>`;
    hero.appendChild(hint);
    injectScrollHintStyles();

    // Hide once user scrolls
    window.addEventListener('scroll', () => {
      hint.style.opacity = window.scrollY > 80 ? '0' : '1';
    }, { passive: true, once: false });
  }

  /* ----------------------------------------------------------
     22. FOOTER SOCIAL ICONS — stagger on hover
     ---------------------------------------------------------- */
  const socialRow = document.querySelector('.footer-social');
  if (socialRow) {
    socialRow.querySelectorAll('.social-icon').forEach((icon, i) => {
      icon.style.transitionDelay = (i * 30) + 'ms';
    });
  }

  /* ----------------------------------------------------------
     23. SERVICE BAR COUNTER ANIMATION
     ---------------------------------------------------------- */
  const serviceItems = document.querySelectorAll('.service-item');
  if (serviceItems.length) {
    const svcObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          serviceItems.forEach((item, i) => {
            item.style.opacity   = '0';
            item.style.transform = 'translateY(16px)';
            setTimeout(() => {
              item.style.transition = 'opacity .5s ease, transform .5s ease';
              item.style.opacity    = '1';
              item.style.transform  = 'translateY(0)';
            }, i * 80);
          });
          svcObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });
    if (serviceItems[0]) svcObserver.observe(serviceItems[0]);
  }

  /* ----------------------------------------------------------
     24. ANNOUNCEMENT TICKER
     ---------------------------------------------------------- */
  const ticker = document.querySelector('.ticker-content');
  if (ticker) ticker.innerHTML += ticker.innerHTML;

  /* ----------------------------------------------------------
     25. MINI CALENDAR NAVIGATION (events page)
     ---------------------------------------------------------- */
  initMiniCalendar();

  /* ==========================================================
     UTILITY FUNCTIONS
     ========================================================== */

  /**
   * Create DOM element with properties
   */
  function createEl(tag, props = {}) {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([key, val]) => {
      if (key === 'className') el.className = val;
      else if (key === 'innerHTML') el.innerHTML = val;
      else el[key] = val;
    });
    return el;
  }

  /**
   * Inject SVG wave dividers between dark/light sections
   */
  function injectWaveDividers() {
    // Wave from navy to off-white
    const waveNavyDown = `
      <div class="wave-divider wave-navy-to-light">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="#F8F6F1"/>
        </svg>
      </div>`;

    // Add wave after service bar
    const serviceBar = document.querySelector('.service-bar');
    if (serviceBar && serviceBar.nextElementSibling) {
      const nextEl = serviceBar.nextElementSibling;
      if (nextEl.classList.contains('intro-section') || nextEl.style.background || nextEl.classList.contains('bg-off-white')) {
        serviceBar.insertAdjacentHTML('afterend', `
          <div class="wave-divider" style="background:var(--navy-deep);margin-top:-2px;">
            <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
              <path d="M0,0 C480,48 960,0 1440,32 L1440,48 L0,48 Z" fill="#F8F6F1"/>
            </svg>
          </div>`);
      }
    }

    // Inject wave styles dynamically
    if (!document.getElementById('wave-styles')) {
      const style = document.createElement('style');
      style.id = 'wave-styles';
      style.textContent = `
        .wave-divider { display:block; width:100%; overflow:hidden; line-height:0; position:relative; z-index:2; margin-bottom:-2px; }
        .wave-divider svg { display:block; width:100%; height:auto; }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Smooth moving indicator under active nav link (desktop)
   */
  function initNavIndicator() {
    const nav = document.querySelector('.navbar-nav');
    if (!nav || window.innerWidth < 992) return;

    // Create indicator pill
    const indicator = createEl('span');
    Object.assign(indicator.style, {
      position:     'absolute',
      bottom:       '0',
      height:       '2px',
      background:   'linear-gradient(90deg, var(--gold), var(--gold-light))',
      borderRadius: '2px',
      transition:   'left .3s cubic-bezier(.4,0,.2,1), width .3s cubic-bezier(.4,0,.2,1)',
      pointerEvents:'none',
    });
    nav.style.position = 'relative';
    nav.appendChild(indicator);

    function moveIndicator(link) {
      const navRect  = nav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      indicator.style.left  = (linkRect.left - navRect.left + linkRect.width * .2) + 'px';
      indicator.style.width = (linkRect.width * .6) + 'px';
    }

    const activeLink = nav.querySelector('.nav-link.active');
    if (activeLink) moveIndicator(activeLink);

    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('mouseenter', () => moveIndicator(link));
    });
    nav.addEventListener('mouseleave', () => {
      const al = nav.querySelector('.nav-link.active');
      if (al) moveIndicator(al);
      else {
        indicator.style.width = '0';
      }
    });
  }

  /**
   * Mini calendar prev/next month UI (events page)
   */
  function initMiniCalendar() {
    const prevBtn = document.querySelector('.mini-cal-nav:first-child');
    const nextBtn = document.querySelector('.mini-cal-nav:last-child');
    const header  = document.querySelector('.mini-cal-header h6');
    if (!prevBtn || !nextBtn || !header) return;

    const months = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December'
    ];

    let current = new Date();
    current.setDate(1);

    function render() {
      header.textContent = `${months[current.getMonth()]} ${current.getFullYear()}`;
      // Animate header change
      header.style.opacity   = '0';
      header.style.transform = 'translateY(-6px)';
      setTimeout(() => {
        header.style.transition = 'opacity .25s ease, transform .25s ease';
        header.style.opacity    = '1';
        header.style.transform  = 'translateY(0)';
      }, 10);
    }

    prevBtn.addEventListener('click', () => {
      current.setMonth(current.getMonth() - 1);
      render();
    });
    nextBtn.addEventListener('click', () => {
      current.setMonth(current.getMonth() + 1);
      render();
    });
  }

  /**
   * Inject scroll hint styles
   */
  function injectScrollHintStyles() {
    if (document.getElementById('scroll-hint-styles')) return;
    const style = document.createElement('style');
    style.id = 'scroll-hint-styles';
    style.textContent = `
      .scroll-hint {
        position: absolute;
        bottom: 36px; left: 50%;
        transform: translateX(-50%);
        display: flex; flex-direction: column; align-items: center; gap: 8px;
        z-index: 10;
        transition: opacity .4s ease;
        animation: scrollHintIn .8s ease 1.8s both;
      }
      @keyframes scrollHintIn {
        from { opacity: 0; transform: translateX(-50%) translateY(10px); }
        to   { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      .scroll-hint-text {
        font-family: var(--font-body);
        font-size: .68rem;
        font-weight: 600;
        letter-spacing: .2em;
        text-transform: uppercase;
        color: rgba(255,255,255,.4);
      }
      .scroll-hint-line {
        width: 1px; height: 40px;
        background: linear-gradient(to bottom, rgba(201,168,76,.6), transparent);
        position: relative; overflow: hidden;
      }
      .scroll-hint-line::after {
        content: '';
        position: absolute; top: -100%; left: 0;
        width: 100%; height: 100%;
        background: var(--gold);
        animation: scrollDrop 1.6s ease-in-out .3s infinite;
      }
      @keyframes scrollDrop {
        0%   { top: -100%; }
        100% { top: 200%; }
      }
    `;
    document.head.appendChild(style);
  }

}); // end DOMContentLoaded

/* ============================================================
   WINDOW LOAD — ensure animations trigger after full load
   ============================================================ */
window.addEventListener('load', () => {
  // Trigger any fade-up elements already in viewport
  document.querySelectorAll('.fade-up, .fade-in, .slide-left, .slide-right, .scale-in').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('visible');
    }
  });

  // Hero sequence — ensure hero content is fully visible
  const heroEls = document.querySelectorAll('.hero-content > *');
  heroEls.forEach((el, i) => {
    el.style.animationPlayState = 'running';
  });
});
