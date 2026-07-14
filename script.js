/* ===================================================
   HHG – script.js | Interactive behaviors
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* =========================================
     0. URGENCY BANNER CLOSE
     ========================================= */
  const urgencyClose = document.getElementById('urgencyClose');
  const urgencyBanner = document.getElementById('urgencyBanner');
  if (urgencyClose && urgencyBanner) {
    urgencyClose.addEventListener('click', () => {
      urgencyBanner.style.maxHeight = urgencyBanner.offsetHeight + 'px';
      urgencyBanner.style.overflow = 'hidden';
      urgencyBanner.style.transition = 'max-height 0.4s ease, padding 0.4s ease';
      setTimeout(() => {
        urgencyBanner.style.maxHeight = '0';
        urgencyBanner.style.padding = '0';
      }, 10);
    });
  }

  /* =========================================
     0b. MASONRY FILTER SYSTEM
     ========================================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const pmCards = document.querySelectorAll('.pm-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      pmCards.forEach(card => {
        const cat = card.dataset.cat;
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hide');
          card.style.animation = 'fadeUp 0.4s ease forwards';
        } else {
          card.classList.add('hide');
        }
      });
    });
  });

  /* =========================================
     1. STICKY HEADER SCROLL EFFECT
     ========================================= */
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    if (scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =========================================
     2. MOBILE HAMBURGER MENU
     ========================================= */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  // Close nav when a link is clicked
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* =========================================
     3. ACTIVE NAV LINK ON SCROLL
     ========================================= */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observerNav = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(section => observerNav.observe(section));

  /* =========================================
     4. HERO SLIDESHOW
     ========================================= */
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  let currentSlide = 0;
  let slideInterval;

  function goToSlide(index) {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = index;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startSlideshow() {
    slideInterval = setInterval(nextSlide, 5000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(slideInterval);
      goToSlide(i);
      startSlideshow();
    });
  });

  startSlideshow();

  /* =========================================
     5. ANIMATED STATS COUNTER
     ========================================= */
  function animateCounter(el, target, duration = 2000) {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(start);
      }
    }, 16);
  }

  const statsSection = document.querySelector('.stats');
  let statsAnimated = false;

  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      animateCounter(document.getElementById('stat-projects'), 200);
      animateCounter(document.getElementById('stat-years'), 10);
      animateCounter(document.getElementById('stat-clients'), 500);
      animateCounter(document.getElementById('stat-team'), 50);
    }
  }, { threshold: 0.5 });

  if (statsSection) statsObserver.observe(statsSection);

  /* =========================================
     6. PROJECTS TABS
     ========================================= */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const projectGrids = {
    interior: document.getElementById('projects-interior'),
    management: document.getElementById('projects-management'),
    mep: document.getElementById('projects-mep'),
  };

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      Object.keys(projectGrids).forEach(key => {
        if (key === tab) {
          projectGrids[key].classList.remove('hidden');
          projectGrids[key].style.animation = 'none';
          projectGrids[key].offsetHeight; // reflow
          projectGrids[key].style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          projectGrids[key].classList.add('hidden');
        }
      });
    });
  });

  /* =========================================
     7. TESTIMONIALS SLIDER
     ========================================= */
  const track = document.getElementById('testimonialTrack');
  const cards = track ? track.querySelectorAll('.testimonial-card') : [];
  let tIndex = 0;

  function updateTestimonials() {
    const card = cards[0];
    if (!card) return;
    const cardW = card.offsetWidth + 24;
    const maxIndex = cards.length - Math.floor(track.parentElement.offsetWidth / cardW);
    tIndex = Math.max(0, Math.min(tIndex, maxIndex));
    track.style.transform = `translateX(-${tIndex * cardW}px)`;
  }

  document.getElementById('tNext')?.addEventListener('click', () => {
    tIndex++;
    updateTestimonials();
  });

  document.getElementById('tPrev')?.addEventListener('click', () => {
    tIndex--;
    updateTestimonials();
  });

  window.addEventListener('resize', updateTestimonials, { passive: true });

  /* =========================================
     8. SCROLL REVEAL ANIMATIONS
     ========================================= */
  const revealEls = document.querySelectorAll(
    '.service-card, .project-card, .invest-card, .testimonial-card, .stat-item, .process-step, .about-grid, .contact-grid, .feature-item'
  );

  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 4 === 1) el.classList.add('reveal-delay-1');
    else if (i % 4 === 2) el.classList.add('reveal-delay-2');
    else if (i % 4 === 3) el.classList.add('reveal-delay-3');
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* =========================================
     9. CONTACT FORM VALIDATION & SUBMIT
     ========================================= */
  const form = document.getElementById('contactForm');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      const nameInput = document.getElementById('name');
      const phoneInput = document.getElementById('phone');
      const nameError = document.getElementById('nameError');
      const phoneError = document.getElementById('phoneError');

      // Reset errors
      [nameInput, phoneInput].forEach(el => el.classList.remove('error'));
      [nameError, phoneError].forEach(el => el.classList.remove('show'));

      // Validate name
      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        nameInput.classList.add('error');
        nameError.classList.add('show');
        valid = false;
      }

      // Validate phone
      const phoneRe = /^(0|\+84)[0-9]{8,10}$/;
      if (!phoneRe.test(phoneInput.value.replace(/\s/g, ''))) {
        phoneInput.classList.add('error');
        phoneError.classList.add('show');
        valid = false;
      }

      if (!valid) return;

      // Submit animation
      const btn = document.getElementById('submitBtn');
      const btnText = btn.querySelector('.btn-text');
      const btnLoading = btn.querySelector('.btn-loading');
      btn.disabled = true;
      btnText.classList.add('hidden');
      btnLoading.classList.remove('hidden');

      // Simulate API call
      await new Promise(r => setTimeout(r, 1500));

      btn.disabled = false;
      btnText.classList.remove('hidden');
      btnLoading.classList.add('hidden');

      document.getElementById('formSuccess').classList.remove('hidden');
      form.reset();

      setTimeout(() => {
        document.getElementById('formSuccess').classList.add('hidden');
      }, 6000);
    });
  }

  /* =========================================
     10. SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================= */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = header ? header.offsetHeight + 8 : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* =========================================
     11. PARTNER TICKER PAUSE ON HOVER
     ========================================= */
  const partnersTrack = document.getElementById('partnersTrack');
  if (partnersTrack) {
    partnersTrack.addEventListener('mouseenter', () => {
      partnersTrack.style.animationPlayState = 'paused';
    });
    partnersTrack.addEventListener('mouseleave', () => {
      partnersTrack.style.animationPlayState = 'running';
    });
  }

  /* =========================================
     12. TOUCH SWIPE FOR HERO SLIDES
     ========================================= */
  const heroEl = document.querySelector('.hero');
  if (heroEl) {
    let touchStartX = 0;
    heroEl.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        clearInterval(slideInterval);
        if (diff > 0) {
          goToSlide((currentSlide + 1) % slides.length);
        } else {
          goToSlide((currentSlide - 1 + slides.length) % slides.length);
        }
        startSlideshow();
      }
    }, { passive: true });
  }

});
