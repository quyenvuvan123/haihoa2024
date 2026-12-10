/* ===================================================
   HHG – script.js | Interactive behaviors
   Works with content rendered by content.js (event delegation).
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const H = window.HHG || {};
  const esc = H.esc || (s => String(s || ''));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const header = $('#header');
  const company = () => (window.HHG && window.HHG.data && window.HHG.data.company) || {
    phone1: '0912263618', zalo: '0912263618', leadEmail: 'haihoagroup@gmail.com', email: 'haihoagroup@gmail.com'
  };

  const scrollToEl = (el) => {
    if (!el) return;
    const offset = header ? header.offsetHeight + 8 : 80;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  };

  /* ---------- 0. Urgency banner ---------- */
  const urgencyBanner = $('#urgencyBanner');
  if (sessionStorage.getItem('hhg_urgency_closed') && urgencyBanner) urgencyBanner.style.display = 'none';
  $('#urgencyClose')?.addEventListener('click', () => {
    urgencyBanner.style.display = 'none';
    sessionStorage.setItem('hhg_urgency_closed', '1');
  });

  /* ---------- 1. Project filter (delegated, works after re-render) ---------- */
  function applyFilter(filter) {
    $$('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    $$('#projectsMasonry .pm-card').forEach(card => {
      const show = filter === 'all' || card.dataset.cat === filter;
      card.classList.toggle('hide', !show);
      if (show) card.style.animation = 'fadeUp 0.4s ease forwards';
    });
  }
  $('.filter-bar')?.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (btn) applyFilter(btn.dataset.filter);
  });
  $$('[data-filter-link]').forEach(a => a.addEventListener('click', () => applyFilter(a.dataset.filterLink)));

  /* ---------- 2. Sticky header + back to top ---------- */
  const backToTop = $('#backToTop');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 60);
    backToTop?.classList.toggle('visible', y > 400);
  }, { passive: true });
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 3. Mobile menu ---------- */
  const hamburger = $('#hamburger');
  const nav = $('#nav');
  const closeNav = () => {
    hamburger?.classList.remove('open'); nav?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  hamburger?.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    hamburger.classList.toggle('open', open); nav.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));

  /* ---------- 4. Active nav link on scroll ---------- */
  const navLinks = $$('.nav-link');
  const observerNav = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
    });
  }, { threshold: 0.35 });
  $$('section[id]').forEach(s => observerNav.observe(s));

  /* ---------- 5. Hero slideshow (dynamic slides + lazy backgrounds) ---------- */
  let currentSlide = 0, slideInterval;
  const getSlides = () => $$('.hero-slide');
  const getDots = () => $$('.hero-dots .dot');
  const loadBg = (s) => { if (s && s.dataset.bg) { s.style.backgroundImage = `url('${s.dataset.bg}')`; delete s.dataset.bg; } };
  window.addEventListener('load', () => getSlides().forEach(loadBg));
  function goToSlide(i) {
    const slides = getSlides(), dots = getDots();
    if (!slides.length) return;
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    currentSlide = ((i % slides.length) + slides.length) % slides.length;
    loadBg(slides[currentSlide]);
    slides[currentSlide].classList.add('active');
    dots[currentSlide]?.classList.add('active');
  }
  const startSlideshow = () => {
    clearInterval(slideInterval);
    if (getSlides().length > 1) slideInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
  };
  $('.hero-dots')?.addEventListener('click', e => {
    const dot = e.target.closest('.dot');
    if (!dot) return;
    goToSlide(parseInt(dot.dataset.slide, 10) || 0);
    startSlideshow();
  });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startSlideshow();
  document.addEventListener('hhg:rendered', () => { currentSlide = 0; goToSlide(0); startSlideshow(); });

  const heroEl = $('.hero');
  if (heroEl) {
    let sx = 0;
    heroEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const diff = sx - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { goToSlide(currentSlide + (diff > 0 ? 1 : -1)); startSlideshow(); }
    }, { passive: true });
  }

  /* ---------- 6. Stats counter (reads data-target at run time) ---------- */
  function animateCounter(el, target, duration = 1800) {
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick); else el.textContent = target;
    };
    requestAnimationFrame(tick);
  }
  const statsSection = $('.stats');
  if (statsSection) {
    const so = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      so.disconnect();
      $$('.stat-item').forEach(item => {
        const n = $('.stat-number', item);
        if (n) animateCounter(n, parseInt(item.dataset.target, 10) || 0);
      });
    }, { threshold: 0.4 });
    so.observe(statsSection);
  }

  /* ---------- 7. Testimonials slider ---------- */
  const track = $('#testimonialTrack');
  let tIndex = 0;
  function updateTestimonials() {
    if (!track) return;
    const cards = track.querySelectorAll('.testimonial-card');
    if (!cards.length) return;
    const cardW = cards[0].offsetWidth + 24;
    const visible = Math.max(1, Math.floor(track.parentElement.offsetWidth / cardW));
    const maxIndex = Math.max(0, cards.length - visible);
    if (tIndex > maxIndex) tIndex = 0;
    if (tIndex < 0) tIndex = maxIndex;
    track.style.transform = `translateX(-${tIndex * cardW}px)`;
  }
  $('#tNext')?.addEventListener('click', () => { tIndex++; updateTestimonials(); });
  $('#tPrev')?.addEventListener('click', () => { tIndex--; updateTestimonials(); });
  window.addEventListener('resize', updateTestimonials, { passive: true });
  setInterval(() => { if (!document.hidden) { tIndex++; updateTestimonials(); } }, 7000);

  /* ---------- 8. Scroll reveal ---------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  function setupReveal() {
    $$('.service-card, .invest-card, .testimonial-card, .stat-item, .process-step, .about-grid, .contact-grid, .feature-item, .svc-detail-grid, .faq-item')
      .forEach((el, i) => {
        if (el.classList.contains('reveal')) return;
        el.classList.add('reveal');
        if (i % 4) el.classList.add('reveal-delay-' + (i % 4));
        revealObserver.observe(el);
      });
  }
  setupReveal();
  document.addEventListener('hhg:rendered', () => { setupReveal(); updateTestimonials(); applyFilter('all'); });

  /* ---------- 9. Smooth anchor scroll + service prefill ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href === '#' || a.hasAttribute('data-project-id') || a.hasAttribute('data-article-id')) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    if (a.dataset.service) prefillForm(a.dataset.service);
    scrollToEl(target);
  });

  function prefillForm(service, message) {
    const sel = $('#service');
    if (sel && service) {
      const opt = Array.from(sel.options).find(o => o.text.toLowerCase().includes(service.toLowerCase()));
      if (opt) sel.value = opt.value || opt.text;
    }
    const msg = $('#message');
    if (msg && message && !msg.value.includes(message)) msg.value = message + (msg.value ? '\n' + msg.value : '');
  }

  /* ---------- 10. Lead submission (Google Apps Script Web App) ---------- */
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbxvO2M9r55JbdmyPRaaOYd9Hxndgduk1ZM0msKwHpz4kqeRf3tZ1-69ljoCZRPkFEJ8/exec';

  async function sendLead({ name, phone, service = '', area = '', message = '' }) {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ name, phone, service, area, message })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    try { localStorage.setItem('hhg_lead_sent', Date.now()); } catch (e) {}
    if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead');
    if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
    return res.text().catch(() => '');
  }
  const phoneOk = (v) => /^(0|\+84)\d{8,10}$/.test(String(v).replace(/[\s.\-]/g, ''));

  const form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const nameInput = $('#name'), phoneInput = $('#phone');
      const nameError = $('#nameError'), phoneError = $('#phoneError');
      const formSuccess = $('#formSuccess'), formFail = $('#formFail');
      [nameInput, phoneInput].forEach(el => el.classList.remove('error'));
      [nameError, phoneError].forEach(el => el.classList.remove('show'));
      let valid = true;
      if (nameInput.value.trim().length < 2) { nameInput.classList.add('error'); nameError.classList.add('show'); valid = false; }
      if (!phoneOk(phoneInput.value)) { phoneInput.classList.add('error'); phoneError.classList.add('show'); valid = false; }
      if (!valid) { (nameInput.classList.contains('error') ? nameInput : phoneInput).focus(); return; }
      if (form._honey && form._honey.value) return; // bot

      const btn = $('#submitBtn');
      const btnText = btn.querySelector('.btn-text');
      const btnLoading = btn.querySelector('.btn-loading');
      btn.disabled = true;
      btnText.classList.add('hidden');
      btnLoading.textContent = 'Đang gửi thông tin...';
      btnLoading.classList.remove('hidden');
      formFail.classList.add('hidden');
      formSuccess.classList.add('hidden');
      try {
        await sendLead({
          name: nameInput.value.trim(),
          phone: phoneInput.value.trim(),
          service: $('#service').value.trim(),
          area: $('#area').value.trim(),
          message: $('#message').value.trim()
        });
        form.reset();
        formFail.classList.add('hidden');
        formSuccess.classList.remove('hidden');
      } catch (err) {
        console.warn('Lead send failed:', err);
        formSuccess.classList.add('hidden');
        formFail.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoading.classList.add('hidden');
      }
    });
  }

  /* ---------- 11. Detail modal: projects & articles ---------- */
  const modal = $('#detailModal');
  let modalList = [], modalIndex = -1, lastFocus = null;

  function projectFromCard(card) {
    const id = card.dataset.projectId;
    const data = window.HHG && window.HHG.data;
    const p = data && data.projects ? data.projects.find(x => String(x.id) === String(id)) : null;
    if (p) return p;
    return {
      id, name: $('.pm-title', card)?.textContent || '',
      type: $('.pm-cat', card)?.textContent || '',
      loc: ($('.pm-loc', card)?.textContent || '').replace('📍', '').trim(),
      img: $('.pm-img', card)?.getAttribute('src') || '', desc: ''
    };
  }

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
    $('.dm-close', modal).focus();
  }
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { modal.hidden = true; }, 250);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }

  function showProject(i) {
    const cards = modalList;
    if (!cards.length) return;
    modalIndex = (i + cards.length) % cards.length;
    const p = projectFromCard(cards[modalIndex]);
    const c = company();
    const fix = H.fixImg || (s => s);
    const norm = (item) => typeof item === 'string'
      ? { src: fix(item), caption: '' }
      : { src: fix(item && item.src), caption: (item && item.caption) || '' };
    const photos = [{ src: fix(p.img), caption: 'Ảnh đại diện' }]
      .concat(Array.isArray(p.gallery) ? p.gallery.map(norm) : [])
      .filter(x => x.src);

    let photoIdx = 0;
    const mainImg = $('#dmImg');
    const panel = $('.dm-panel', modal);
    panel.classList.add('dm-album-layout');

    // Photo counter & caption overlay on main photo
    let photoBar = $('#dmPhotoBar');
    if (!photoBar) {
      photoBar = document.createElement('div');
      photoBar.id = 'dmPhotoBar';
      photoBar.className = 'dm-photo-bar';
      $('.dm-media', modal).appendChild(photoBar);
    }

    // Full album grid inside modal body
    let albumSection = $('#dmAlbumSection');
    if (!albumSection) {
      albumSection = document.createElement('div');
      albumSection.id = 'dmAlbumSection';
      albumSection.className = 'dm-album-section';
      $('.dm-body', modal).appendChild(albumSection);
    }

    function setPhoto(idx) {
      photoIdx = (idx + photos.length) % photos.length;
      const cur = photos[photoIdx];
      mainImg.src = cur.src;
      mainImg.alt = cur.caption ? `${p.name} – ${cur.caption}` : p.name;
      photoBar.innerHTML =
        `<span class="dm-photo-cap">${esc(cur.caption || p.name)}</span>` +
        `<span class="dm-photo-num">📷 ${photoIdx + 1} / ${photos.length}</span>`;
      $$('.dm-album-card', albumSection).forEach((el, k) => el.classList.toggle('active', k === photoIdx));
    }

    // Prev / Next buttons inside the project's own photo gallery (or next project if only 1 photo)
    const prevBtn = $('#dmPrev'), nextBtn = $('#dmNext');
    prevBtn.hidden = nextBtn.hidden = photos.length < 2 && cards.length < 2;
    prevBtn.onclick = () => photos.length > 1 ? setPhoto(photoIdx - 1) : showProject(modalIndex - 1);
    nextBtn.onclick = () => photos.length > 1 ? setPhoto(photoIdx + 1) : showProject(modalIndex + 1);

    $('#dmCat').textContent = p.type || '';
    $('#dmTitle').textContent = p.name;
    $('#dmMeta').textContent = '📍 ' + (p.loc || '') + `   •   📷 ${photos.length} ảnh công trình`;
    const desc = p.desc && p.desc.trim()
      ? p.desc
      : `Công trình "${p.name}" do HHG tư vấn thiết kế và thi công trọn gói: từ khảo sát hiện trạng, lên phương án 3D, sản xuất đồ gỗ tại xưởng đến lắp đặt hoàn thiện và bàn giao.\n\nBạn muốn một không gian tương tự? Gửi diện tích và phong cách mong muốn – HHG báo giá chi tiết trong 24h, miễn phí.`;
    $('#dmText').innerHTML = esc(desc).split(/\n{2,}/).map(t => '<p>' + t.replace(/\n/g, '<br>') + '</p>').join('');
    const zalo = (H.zaloUrl && H.zaloUrl(c.zalo || c.phone1)) || '#';
    const adminEdit = (H.isAdmin && H.isAdmin())
      ? `<a href="admin/dashboard.html#edit-project-${esc(p.id)}" class="btn btn-ghost">✏️ Sửa / Thêm ảnh</a>`
      : '';
    $('#dmActions').innerHTML =
      `<a href="#contact" class="btn btn-primary" data-quote="${esc(p.name)}">Nhận báo giá công trình tương tự</a>` +
      `<a href="${esc(zalo)}" target="_blank" rel="noopener" class="btn btn-zalo">💬 Chat Zalo</a>` +
      `<a href="tel:${esc((H.digits || (x => x))(c.phone1))}" class="btn btn-ghost">📞 ${esc((H.fmtPhone || (x => x))(c.phone1))}</a>` +
      adminEdit;

    // Render ALL photos of this project in a full grid
    if (photos.length > 1) {
      albumSection.hidden = false;
      albumSection.innerHTML =
        `<div class="dm-album-head"><h4>🖼️ Toàn bộ hình ảnh công trình (${photos.length} ảnh)</h4><span>Bấm vào ảnh để phóng to phía trên</span></div>` +
        `<div class="dm-album-grid">` +
        photos.map((ph, idx) =>
          `<button type="button" class="dm-album-card${idx === 0 ? ' active' : ''}" data-idx="${idx}">` +
          `<img src="${esc(ph.src)}" alt="${esc(ph.caption || p.name)}" loading="lazy" />` +
          (ph.caption ? `<span class="dm-album-cap">${esc(ph.caption)}</span>` : '') +
          `</button>`
        ).join('') +
        `</div>`;
      albumSection.onclick = ev => {
        const b = ev.target.closest('.dm-album-card');
        if (!b) return;
        setPhoto(parseInt(b.dataset.idx, 10));
        panel.scrollTo({ top: 0, behavior: 'smooth' });
      };
    } else {
      albumSection.hidden = true;
      albumSection.innerHTML = '';
    }

    // Remove old thumbs strip if present
    const oldThumbs = $('#dmThumbs');
    if (oldThumbs) oldThumbs.remove();

    setPhoto(0);
    panel.scrollTop = 0;
    modal.classList.remove('is-article');
  }

  function showArticle(id) {
    const data = window.HHG && window.HHG.data;
    const a = data && data.articles ? data.articles.find(x => String(x.id) === String(id)) : null;
    if (!a) { scrollToEl($('#contact')); return false; }
    const fix = H.fixImg || (s => s);
    $('#dmImg').src = fix(a.img); $('#dmImg').alt = a.title;
    $('#dmCat').textContent = a.tag || 'Tư Vấn';
    $('#dmTitle').textContent = a.title;
    const d = new Date(a.date);
    $('#dmMeta').textContent = '🗓 ' + (isNaN(d) ? a.date : d.toLocaleDateString('vi-VN'));
    const body = a.content || a.excerpt || '';
    $('#dmText').innerHTML = esc(body).split(/\n{2,}/).map(t => '<p>' + t.replace(/\n/g, '<br>') + '</p>').join('');
    $('#dmActions').innerHTML = `<a href="#contact" class="btn btn-primary" data-quote="Tư vấn: ${esc(a.title)}" data-service-pick="Tư vấn đầu tư">Đặt lịch tư vấn miễn phí</a>`;
    $('#dmPrev').hidden = $('#dmNext').hidden = true;
    modal.classList.add('is-article');
    return true;
  }

  document.addEventListener('click', e => {
    const card = e.target.closest('#projectsMasonry .pm-card');
    const link = e.target.closest('a[data-project-id]');
    const art = e.target.closest('[data-article-id]');
    if (card || link) {
      e.preventDefault();
      const id = (card || link).dataset.projectId;
      modalList = $$('#projectsMasonry .pm-card').filter(c => !c.classList.contains('hide'));
      let idx = modalList.findIndex(c => c.dataset.projectId === String(id));
      if (idx < 0) { modalList = $$('#projectsMasonry .pm-card'); idx = modalList.findIndex(c => c.dataset.projectId === String(id)); }
      if (idx < 0) return;
      showProject(idx); openModal();
    } else if (art) {
      e.preventDefault();
      if (showArticle(art.dataset.articleId)) openModal();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches && e.target.matches('#projectsMasonry .pm-card')) { e.preventDefault(); e.target.click(); }
    if (!modal.hidden) {
      if (e.key === 'Escape') closeModal();
      if (!modal.classList.contains('is-article')) {
        if (e.key === 'ArrowRight') showProject(modalIndex + 1);
        if (e.key === 'ArrowLeft') showProject(modalIndex - 1);
      }
    }
  });
  modal?.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { closeModal(); return; }
    const q = e.target.closest('[data-quote]');
    if (q) {
      e.preventDefault();
      closeModal();
      const name = q.dataset.quote;
      prefillForm(q.dataset.servicePick || '', name.startsWith('Tư vấn:') ? name : 'Tôi quan tâm công trình: ' + name);
      setTimeout(() => { scrollToEl($('#contact')); setTimeout(() => $('#name')?.focus({ preventScroll: true }), 600); }, 260);
    }
  });
  // Navigation arrows are bound inside showProject so they step through photos of the current project
  // Touch swipe left/right on modal photo for mobile
  const dmMedia = $('.dm-media', modal);
  if (dmMedia) {
    let dmStartX = 0;
    dmMedia.addEventListener('touchstart', e => { dmStartX = e.touches[0].clientX; }, { passive: true });
    dmMedia.addEventListener('touchend', e => {
      const diff = dmStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) (diff > 0 ? $('#dmNext') : $('#dmPrev'))?.click();
    }, { passive: true });
  }

  /* ---------- 12. Lead popup (once every 3 days, after engagement) ---------- */
  const popup = $('#leadPopup');
  const POP_KEY = 'hhg_popup_seen';
  const canPopup = () => {
    try {
      if (localStorage.getItem('hhg_lead_sent')) return false;
      const seen = +localStorage.getItem(POP_KEY) || 0;
      return Date.now() - seen > 3 * 24 * 3600 * 1000;
    } catch (e) { return false; }
  };
  let popupShown = false;
  function showPopup() {
    if (popupShown || !popup || !canPopup() || !modal.hidden) return;
    popupShown = true;
    try { localStorage.setItem(POP_KEY, Date.now()); } catch (e) {}
    popup.hidden = false;
    requestAnimationFrame(() => popup.classList.add('open'));
  }
  function hidePopup() { popup.classList.remove('open'); setTimeout(() => { popup.hidden = true; }, 250); }
  if (popup && canPopup()) {
    setTimeout(showPopup, 45000);
    const onScroll = () => {
      const pct = (window.scrollY + innerHeight) / document.documentElement.scrollHeight;
      if (pct > 0.65) { window.removeEventListener('scroll', onScroll); setTimeout(showPopup, 1500); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY < 5) showPopup(); });
  }
  popup?.addEventListener('click', e => { if (e.target.closest('[data-close-lead]')) hidePopup(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && popup && !popup.hidden) hidePopup(); });
  $('#leadPopupForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, msg = $('.lp-msg', f), btn = $('button', f);
    if (f._honey.value) return;
    if (f.name.value.trim().length < 2) { msg.textContent = 'Vui lòng nhập họ tên.'; f.name.focus(); return; }
    if (!phoneOk(f.phone.value)) { msg.textContent = 'Số điện thoại chưa đúng.'; f.phone.focus(); return; }
    btn.disabled = true; msg.textContent = 'Đang gửi thông tin...';
    try {
      await sendLead({
        name: f.name.value.trim(),
        phone: f.phone.value.trim(),
        service: 'Popup ưu đãi',
        area: '',
        message: 'Đăng ký từ Popup ưu đãi'
      });
      msg.innerHTML = '✅ Đã nhận thông tin! Kỹ sư sẽ liên hệ trong 5 phút. <a href="https://zalo.me/0912263618" target="_blank" rel="noopener" style="color:#0068ff;font-weight:700;text-decoration:underline">Nhắn Zalo ngay</a>';
      f.reset();
    } catch (err) {
      msg.innerHTML = '⚠️ Lỗi mạng – vui lòng gọi <a href="tel:0912263618">091 226 3618</a> hoặc <a href="https://zalo.me/0912263618" target="_blank" rel="noopener">nhắn Zalo</a>.';
    } finally { btn.disabled = false; }
  });

  /* ---------- 13. Partner ticker pause on hover ---------- */
  const partnersTrack = $('#partnersTrack');
  partnersTrack?.addEventListener('mouseenter', () => { partnersTrack.style.animationPlayState = 'paused'; });
  partnersTrack?.addEventListener('mouseleave', () => { partnersTrack.style.animationPlayState = 'running'; });
});
