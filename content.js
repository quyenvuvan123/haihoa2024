/* ===================================================
   HHG – content.js
   Loads data/content.json (published by Admin Panel)
   and renders all editable sections of the homepage.
   Admin-only controls are shown ONLY when logged in.
   =================================================== */
(function () {
  'use strict';

  const CAT_LABELS = { 'can-ho': 'Căn Hộ', 'biet-thu': 'Biệt Thự', 'thuong-mai': 'Thương Mại', 'van-phong': 'Văn Phòng' };
  const VIEW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const isAdmin = () => sessionStorage.getItem('hhg_admin_auth') === 'true';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const fixImg = (src) => {
    src = String(src || '');
    return /^images\/[\w-]+\.png$/i.test(src) ? src.replace(/\.png$/i, '.jpg') : src;
  };

  const digits = (p) => String(p || '').replace(/[^\d+]/g, '');
  const fmtPhone = (p) => {
    const d = digits(p);
    return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : (p || '');
  };
  const zaloUrl = (z) => {
    z = String(z || '').trim();
    if (!z) return '';
    return /^https?:\/\//i.test(z) ? z : 'https://zalo.me/' + digits(z);
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function renderCompany(c) {
    if (!c) return;
    $$('.js-phone1').forEach(a => { a.href = 'tel:' + digits(c.phone1); if (!a.dataset.keepText) a.textContent = fmtPhone(c.phone1); });
    $$('.js-phone2').forEach(a => {
      if (!c.phone2) { (a.closest('.js-phone2-wrap') || a).style.display = 'none'; return; }
      (a.closest('.js-phone2-wrap') || a).style.display = '';
      a.href = 'tel:' + digits(c.phone2); a.textContent = fmtPhone(c.phone2);
    });
    $$('.js-phone1-href').forEach(a => { a.href = 'tel:' + digits(c.phone1); });
    $$('.js-email').forEach(a => { a.href = 'mailto:' + c.email; a.textContent = c.email; });
    $$('.js-address').forEach(el => { el.textContent = c.address; });
    $$('.js-factory').forEach(el => {
      if (!c.factory) { (el.closest('li') || el).style.display = 'none'; return; }
      (el.closest('li') || el).style.display = '';
      el.textContent = c.factory;
    });
    $$('.js-website').forEach(el => { el.textContent = c.website; });
    $$('.js-slogan').forEach(el => { el.textContent = c.slogan; });
    $$('.js-desc').forEach(el => { el.textContent = c.desc; });
    $$('.js-company-name').forEach(el => { el.textContent = c.name; });
    const z = zaloUrl(c.zalo || c.phone1);
    $$('.js-zalo').forEach(a => { a.href = z; });
    $$('.js-facebook').forEach(a => { if (c.facebook) { a.href = c.facebook; a.style.display = ''; } else a.style.display = 'none'; });
    $$('.js-youtube').forEach(a => { if (c.youtube) { a.href = c.youtube; a.style.display = ''; } else a.style.display = 'none'; });
    const year = $('#copyYear');
    if (year) year.textContent = new Date().getFullYear();
  }

  function renderHero(h) {
    if (!h) return;
    const eyebrow = $('.hero-eyebrow'), title = $('.hero-title'), sub = $('.hero-subtitle');
    if (eyebrow && h.eyebrow != null) eyebrow.textContent = h.eyebrow;
    if (title && (h.title || h.accent)) title.innerHTML = esc(h.title) + '<br /><span class="hero-accent">' + esc(h.accent) + '</span>';
    if (sub && h.subtitle != null) sub.textContent = h.subtitle;
    const btns = $$('.hero-actions .btn');
    if (btns[0] && h.btn1) btns[0].textContent = h.btn1;
    if (btns[1] && h.btn2) btns[1].textContent = h.btn2;

    if (Array.isArray(h.trust)) {
      const ul = $('.hero-trust');
      if (ul) {
        ul.style.display = h.trust.length ? '' : 'none';
        ul.innerHTML = h.trust.map(t => `<li>✔ ${esc(t)}</li>`).join('');
      }
    }
    if (Array.isArray(h.slides) && h.slides.length) {
      const wrap = $('.hero-slides');
      const dots = $('.hero-dots');
      if (wrap) {
        wrap.innerHTML = h.slides.map((src, i) =>
          `<div class="hero-slide${i === 0 ? ' active' : ''}" style="background-image:url('${esc(fixImg(src))}')"></div>`
        ).join('');
      }
      if (dots) {
        dots.style.display = h.slides.length > 1 ? '' : 'none';
        dots.innerHTML = h.slides.map((_, i) =>
          `<button class="dot${i === 0 ? ' active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
        ).join('');
      }
    }

    const banner = $('#urgencyBanner');
    if (banner) {
      banner.style.display = h.urgencyShow === false ? 'none' : '';
      const month = new Date().getMonth() + 1;
      const txt = $('#urgencyMsg');
      if (txt && h.urgencyText) txt.textContent = String(h.urgencyText).replace(/\{thang\}/gi, month);
      const cta = $('.urgency-cta', banner);
      if (cta && h.urgencyCta) cta.textContent = h.urgencyCta;
    }
  }

  function renderAbout(a) {
    const sec = $('#about');
    if (!sec || !a) return;
    sec.style.display = a.show === false ? 'none' : '';
    const img = $('.about-img', sec);
    if (img && a.img) img.src = fixImg(a.img);
    const bNum = $('.badge-num', sec), bTxt = $('.badge-text', sec);
    if (bNum && a.badgeNum != null) bNum.textContent = a.badgeNum;
    if (bTxt && a.badgeText != null) bTxt.innerHTML = esc(a.badgeText).replace(/\n/g, '<br />');
    const eb = $('.section-eyebrow', sec), tt = $('.section-title', sec);
    if (eb && a.eyebrow != null) eb.textContent = a.eyebrow;
    if (tt && (a.title || a.accent)) tt.innerHTML = esc(a.title) + '<br /><span class="accent">' + esc(a.accent) + '</span>';

    const content = $('.about-content', sec);
    if (content && Array.isArray(a.paragraphs)) {
      $$('.about-text', content).forEach(el => el.remove());
      const feat = $('.about-features', content);
      a.paragraphs.filter(p => String(p || '').trim()).forEach(p => {
        const el = document.createElement('p');
        el.className = 'about-text';
        el.textContent = p;
        content.insertBefore(el, feat);
      });
    }
    const ul = $('.about-features', sec);
    if (ul && Array.isArray(a.features)) {
      ul.innerHTML = a.features.map(f =>
        `<li class="feature-item"><div class="feature-icon">✦</div><div><strong>${esc(f.title)}</strong><p>${esc(f.desc)}</p></div></li>`
      ).join('');
    }
    const cta = $('.about-content .btn-primary', sec);
    if (cta && a.ctaText) cta.textContent = a.ctaText;
  }

  function renderManagement(m) {
    const sec = $('#management');
    if (!sec || !m) return;
    sec.style.display = m.show === false ? 'none' : '';
    const img = $('.svc-detail-media img', sec);
    if (img && m.img) img.src = fixImg(m.img);
    const chip = $('.svc-detail-chip', sec);
    if (chip) { chip.style.display = m.chip ? '' : 'none'; chip.textContent = m.chip || ''; }
    const eb = $('.section-eyebrow', sec), tt = $('.section-title', sec), desc = $('.about-text', sec);
    if (eb && m.eyebrow != null) eb.textContent = m.eyebrow;
    if (tt && (m.title || m.accent)) tt.innerHTML = esc(m.title) + ' <span class="accent">' + esc(m.accent) + '</span>';
    if (desc && m.desc != null) desc.textContent = m.desc;
    const ul = $('.check-list', sec);
    if (ul && Array.isArray(m.items)) {
      ul.innerHTML = m.items.map(it =>
        `<li><strong>${esc(it.title)}</strong>${it.desc ? ' ' + esc(it.desc) : ''}</li>`
      ).join('');
    }
    const cta = $('.svc-detail-actions .btn-primary', sec);
    if (cta && m.ctaText) cta.textContent = m.ctaText;
    const call = $('.svc-detail-actions .btn-ghost', sec);
    if (call && m.callText) call.textContent = m.callText;
  }

  function renderMep(m) {
    const sec = $('#mep');
    if (!sec || !m) return;
    sec.style.display = m.show === false ? 'none' : '';
    const img = $('.svc-detail-media img', sec);
    if (img && m.img) img.src = fixImg(m.img);
    const chip = $('.svc-detail-chip', sec);
    if (chip) { chip.style.display = m.chip ? '' : 'none'; chip.textContent = m.chip || ''; }
    const eb = $('.section-eyebrow', sec), tt = $('.section-title', sec), desc = $('.about-text', sec);
    if (eb && m.eyebrow != null) eb.textContent = m.eyebrow;
    if (tt && (m.title || m.accent)) tt.innerHTML = esc(m.title) + ' <span class="accent">' + esc(m.accent) + '</span>';
    if (desc && m.desc != null) desc.textContent = m.desc;
    const grid = $('.mep-grid', sec);
    if (grid && Array.isArray(m.items)) {
      grid.innerHTML = m.items.map(it =>
        `<div class="mep-item"><span>${esc(it.icon || '⚡')}</span><strong>${esc(it.title)}</strong><small>${esc(it.desc)}</small></div>`
      ).join('');
    }
    const cta = $('.svc-detail-actions .btn-primary', sec);
    if (cta && m.ctaText) cta.textContent = m.ctaText;
  }

  function mountSectionEditButtons() {
    if (!isAdmin()) return;
    const map = [
      ['#home', 'hero', '✏️ Sửa Hero & Slide'],
      ['#about', 'about', '✏️ Sửa Về Chúng Tôi'],
      ['#management', 'management', '✏️ Sửa Quản Lý Dự Án'],
      ['#mep', 'mep', '✏️ Sửa Cơ Điện ME']
    ];
    map.forEach(([sel, tab, label]) => {
      const sec = $(sel);
      if (!sec || $('.sec-adm-edit', sec)) return;
      sec.style.position = sec.style.position || 'relative';
      const a = document.createElement('a');
      a.href = `admin/dashboard.html#tab-${tab}`;
      a.className = 'sec-adm-edit';
      a.textContent = label;
      sec.appendChild(a);
    });
  }

  function renderStats(s) {
    if (!s) return;
    const keys = ['projects', 'years', 'clients', 'team'];
    $$('.stat-item').forEach((item, i) => {
      const k = keys[i];
      if (!k || s[k] == null) return;
      item.dataset.target = s[k];
      const num = $('.stat-number', item);
      if (num) num.textContent = s[k];
      const label = $('.stat-label', item);
      if (label && s[k + 'Label']) label.textContent = s[k + 'Label'];
    });
  }

  function renderServices(list) {
    if (!Array.isArray(list)) return;
    $$('.service-card').forEach((card, i) => {
      const s = list[i];
      if (!s) { card.style.display = 'none'; return; }
      card.style.display = '';
      const t = $('.service-title', card), d = $('.service-desc', card), l = $('.service-link', card);
      if (t) t.textContent = s.title;
      if (d) d.textContent = s.desc;
      if (l) {
        if (s.link) l.setAttribute('href', s.link);
        if (s.linkText) l.innerHTML = esc(s.linkText) + ' <span>→</span>';
      }
    });
  }

  function projectCard(p) {
    const cls = ['pm-card', p.size || ''].filter(Boolean).join(' ');
    const badge = p.badge ? `<span class="pm-badge">${esc(p.badge)}</span>` : '';
    const galleryCount = Array.isArray(p.gallery) ? p.gallery.length : 0;
    const photoCount = galleryCount > 0 ? `<span class="pm-photo-count">📷 ${galleryCount + 1}</span>` : '';
    const adminBtns = isAdmin()
      ? `<div class="pm-admin-tools">` +
        `<a href="admin/dashboard.html#edit-project-${esc(p.id)}" class="pm-adm-btn" title="Sửa công trình & thêm ảnh" onclick="event.stopPropagation()">✏️ Sửa</a>` +
        `</div>`
      : '';
    return `<article class="${esc(cls)}" data-cat="${esc(p.cat)}" data-project-id="${esc(p.id)}" tabindex="0" role="button" aria-label="Xem công trình ${esc(p.name)}">` +
      `<div class="pm-img-wrap"><img src="${esc(fixImg(p.img))}" alt="${esc(p.name)}" class="pm-img" loading="lazy" decoding="async" width="600" height="600"/>${badge}${photoCount}${adminBtns}` +
      `<div class="pm-overlay"><span class="pm-view-btn">${VIEW_ICON}</span></div></div>` +
      `<div class="pm-info"><span class="pm-cat">${esc(p.type || CAT_LABELS[p.cat] || '')}</span>` +
      `<h3 class="pm-title">${esc(p.name)}</h3>` +
      `<div class="pm-footer"><span class="pm-loc">📍 ${esc(p.loc)}</span><span class="pm-cta">Xem chi tiết →</span></div></div></article>`;
  }

  function renderProjects(list) {
    const grid = $('#projectsMasonry');
    if (!grid || !Array.isArray(list)) return;
    const active = list.filter(p => p.status !== 'hidden');
    grid.innerHTML = active.map(projectCard).join('');

    const setCount = (id, label, n) => {
      const b = document.getElementById(id);
      if (b) b.innerHTML = esc(label) + ' <span class="filter-count">' + n + '</span>';
    };
    setCount('filter-all', 'Tất Cả', active.length);
    Object.keys(CAT_LABELS).forEach(cat => {
      const n = active.filter(p => p.cat === cat).length;
      setCount('filter-' + cat, CAT_LABELS[cat], n);
      const b = document.getElementById('filter-' + cat);
      if (b) b.style.display = n ? '' : 'none';
    });
    $$('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));

    const footer = $('#footerProjects');
    if (footer) {
      const picks = active.filter(p => p.badge || p.size === 'pm-featured').concat(active).filter((p, i, a) => a.indexOf(p) === i).slice(0, 5);
      footer.innerHTML = picks.map(p => `<li><a href="#projects" data-project-id="${esc(p.id)}">${esc(p.name)}</a></li>`).join('');
    }
  }

  function renderTestimonials(list) {
    const track = $('#testimonialTrack');
    if (!track || !Array.isArray(list) || !list.length) return;
    const initials = (n) => String(n || '').trim().split(/\s+/).filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
    track.innerHTML = list.map(t => `<div class="testimonial-card">` +
      `<div class="testimonial-stars">${'★'.repeat(Math.max(1, Math.min(5, +t.stars || 5)))}</div>` +
      `<p class="testimonial-text">"${esc(t.text)}"</p>` +
      `<div class="testimonial-author"><div class="author-avatar">${esc(initials(t.name))}</div>` +
      `<div><strong>${esc(t.name)}</strong><span>${esc(t.role)}</span></div></div></div>`).join('');
  }

  function renderFaqs(list) {
    const wrap = $('.faq-wrap');
    if (!wrap || !Array.isArray(list) || !list.length) return;
    const header = $('.section-header', wrap);
    wrap.innerHTML = '';
    if (header) wrap.appendChild(header);
    list.forEach((f, i) => {
      const det = document.createElement('details');
      det.className = 'faq-item';
      if (i === 0) det.open = true;
      det.innerHTML = `<summary>${esc(f.q)}</summary><p>${esc(f.a)}</p>`;
      wrap.appendChild(det);
    });
  }

  function mountAdminBar(hasDraft) {
    if (!isAdmin() || $('#hhgAdminBar')) return;
    const user = sessionStorage.getItem('hhg_admin_user') || 'admin';
    const bar = document.createElement('div');
    bar.id = 'hhgAdminBar';
    bar.className = 'admin-live-bar';
    bar.innerHTML =
      `<div class="container alb-inner">` +
      `<div class="alb-left"><span class="alb-dot"></span><strong>Chế độ Admin (${esc(user)})</strong>` +
      (hasDraft ? `<span class="alb-draft-tag">Có bản nháp chưa xuất bản</span>` : '') +
      `</div>` +
      `<div class="alb-actions">` +
      `<a href="admin/dashboard.html" class="alb-btn alb-primary">⚙️ Bảng Quản Trị</a>` +
      `<a href="admin/dashboard.html#add-project" class="alb-btn">➕ Thêm Công Trình</a>` +
      `<a href="admin/dashboard.html#publish" class="alb-btn alb-pub">🚀 Xuất Bản</a>` +
      `<button type="button" class="alb-btn alb-out" id="albLogout">Đăng xuất</button>` +
      `</div></div>`;
    document.body.prepend(bar);
    $('#albLogout').addEventListener('click', () => {
      sessionStorage.removeItem('hhg_admin_auth');
      sessionStorage.removeItem('hhg_admin_user');
      location.reload();
    });
  }

  function renderAll(data, hasDraft) {
    window.HHG = window.HHG || {};
    window.HHG.data = data;
    try { renderCompany(data.company); } catch (e) { console.warn(e); }
    try { renderHero(data.hero); } catch (e) { console.warn(e); }
    try { renderAbout(data.about); } catch (e) { console.warn(e); }
    try { renderManagement(data.management); } catch (e) { console.warn(e); }
    try { renderMep(data.mep); } catch (e) { console.warn(e); }
    try { renderStats(data.stats); } catch (e) { console.warn(e); }
    try { renderServices(data.services); } catch (e) { console.warn(e); }
    try { renderProjects(data.projects); } catch (e) { console.warn(e); }
    try { renderTestimonials(data.testimonials); } catch (e) { console.warn(e); }
    try { renderFaqs(data.faqs); } catch (e) { console.warn(e); }
    mountAdminBar(hasDraft);
    mountSectionEditButtons();
    document.dispatchEvent(new CustomEvent('hhg:rendered', { detail: data }));
  }

  // Secret keyboard shortcut for Admin: Ctrl + Shift + A
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      e.preventDefault();
      location.href = isAdmin() ? 'admin/dashboard.html' : 'admin/login.html';
    }
  });

  window.HHG = window.HHG || {};
  window.HHG.esc = esc;
  window.HHG.fixImg = fixImg;
  window.HHG.fmtPhone = fmtPhone;
  window.HHG.zaloUrl = zaloUrl;
  window.HHG.digits = digits;
  window.HHG.isAdmin = isAdmin;

  // If logged-in Admin has an unpublished draft, show it to Admin only
  if (isAdmin()) {
    try {
      const draft = JSON.parse(localStorage.getItem('hhg_draft') || 'null');
      if (draft) {
        const run = () => renderAll(draft, true);
        document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
        return;
      }
    } catch (e) {}
  }

  fetch('data/content.json?v=' + Date.now(), { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => {
      document.readyState === 'loading'
        ? document.addEventListener('DOMContentLoaded', () => renderAll(data, false))
        : renderAll(data, false);
    })
    .catch(err => {
      console.info('[HHG] Using built-in content:', err.message);
      document.addEventListener('DOMContentLoaded', () => mountAdminBar(false));
      document.dispatchEvent(new CustomEvent('hhg:rendered', { detail: null }));
    });
})();
