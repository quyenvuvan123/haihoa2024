/* ===================================================
   HHG Admin Panel – admin.js
   Full CRUD + Image Upload + Gallery + Local/GitHub Publish
   =================================================== */
'use strict';

if (sessionStorage.getItem('hhg_admin_auth') !== 'true') {
  window.location.replace('login.html');
}

const DEFAULT_FAQS = [
  { id: 1, q: 'Chi phí thi công nội thất căn hộ khoảng bao nhiêu?', a: 'Chi phí phụ thuộc diện tích, phong cách và vật liệu lựa chọn. HHG có xưởng sản xuất riêng nên giá luôn cạnh tranh. Gửi diện tích căn hộ cho chúng tôi để nhận báo giá chi tiết từng hạng mục trong 24h – hoàn toàn miễn phí.' },
  { id: 2, q: 'Thời gian thi công mất bao lâu?', a: 'Căn hộ 70–120m² thường hoàn thiện trong 30–45 ngày; biệt thự, showroom từ 60–90 ngày. Tiến độ được ghi rõ trong hợp đồng.' },
  { id: 3, q: 'HHG có tư vấn thiết kế miễn phí không?', a: 'Có. Chúng tôi khảo sát và tư vấn phương án bố trí miễn phí. Khi ký hợp đồng thi công trọn gói, khách hàng được ưu đãi phí thiết kế.' },
  { id: 4, q: 'Chính sách bảo hành như thế nào?', a: 'Đồ gỗ nội thất được bảo hành dài hạn theo hợp đồng, bảo trì trọn đời. Đội ngũ kỹ thuật hỗ trợ nhanh chóng khi có yêu cầu.' },
  { id: 5, q: 'HHG nhận thi công ở khu vực nào?', a: 'Chúng tôi thi công chủ yếu tại Hà Nội và các tỉnh lân cận, đồng thời nhận công trình tại Đà Nẵng và nhiều tỉnh thành khác.' }
];

const IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let state = {
  version: 1,
  company: {},
  hero: {},
  stats: {},
  services: [],
  projects: [],
  testimonials: [],
  faqs: []
};

let editingProjectId = null;
let editingTestimonialId = null;
let editingFaqId = null;
let currentCoverImg = '';
let currentGallery = [];
let pendingDeleteFn = null;

/* ---------- Helpers ---------- */
function toast(msg, type = 'success') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'toast'; }, 3800);
}

function genId(arr) {
  return arr.length ? Math.max(...arr.map(i => +i.id || 0)) + 1 : 1;
}

function openModal(id) { $('#' + id).classList.add('open'); }
function closeModal(id) { $('#' + id).classList.remove('open'); }
window.closeModal = closeModal;

function catLabel(cat) {
  return { 'can-ho': 'Căn Hộ', 'biet-thu': 'Biệt Thự', 'van-phong': 'Văn Phòng', 'thuong-mai': 'Thương Mại' }[cat] || cat;
}

function imgPreviewSrc(src) {
  if (!src) return '../images/hero_interior.jpg';
  if (/^(data:|https?:\/\/|\/)/i.test(src)) return src;
  return '../' + src;
}

function markDraft() {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem('hhg_draft', JSON.stringify(state));
  } catch (e) {
    toast('⚠️ Dung lượng ảnh tạm quá lớn trên trình duyệt – hãy bấm Xuất Bản ngay!', 'error');
  }
  $('#draftPill')?.classList.add('show');
}

function clearDraft() {
  localStorage.removeItem('hhg_draft');
  $('#draftPill')?.classList.remove('show');
}

function compressImage(file, maxW = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Không đọc được ảnh'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Lỗi đọc file'));
    reader.readAsDataURL(file);
  });
}

async function uploadOrKeepDataUrl(dataUrl, baseName) {
  if (!IS_LOCAL || !/^data:image\//i.test(dataUrl)) return dataUrl;
  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: baseName || 'project', dataUrl })
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Upload failed');
  return json.path;
}

/* ---------- Navigation ---------- */
function switchTab(tabId) {
  $$('.tab-panel').forEach(p => p.classList.remove('active'));
  $$('.sb-link').forEach(l => l.classList.remove('active'));
  const panel = $('#tab-' + tabId);
  if (!panel) return;
  panel.classList.add('active');
  const navEl = $('#nav-' + tabId);
  if (navEl) navEl.classList.add('active');
  $('#breadcrumbCurrent').textContent = navEl ? navEl.textContent.trim() : tabId;
  if (tabId === 'company') loadCompanyForm();
  if (tabId === 'hero') loadHeroForm();
  if (tabId === 'about') loadAboutForm();
  if (tabId === 'management') loadManagementForm();
  if (tabId === 'mep') loadMepForm();
  if (tabId === 'stats') loadStatsForm();
  if (tabId === 'services') renderServices();
  if (tabId === 'faqs') renderFaqs();
}
window.switchTab = switchTab;

$$('.sb-link').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); switchTab(link.dataset.tab); });
});

$('#sidebarToggle').addEventListener('click', () => {
  const sb = $('#sidebar'), mc = $('.main-content');
  sb.classList.toggle('collapsed'); sb.classList.toggle('open'); mc.classList.toggle('expanded');
});

$('#logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('hhg_admin_auth');
  sessionStorage.removeItem('hhg_admin_user');
  window.location.replace('login.html');
});

$('#globalSaveBtn').addEventListener('click', async () => {
  if (IS_LOCAL) {
    await saveToLocalServer();
  } else {
    switchTab('publish');
    toast('ℹ️ Nhấn "Xuất Bản Lên GitHub Ngay" để cập nhật cho mọi khách truy cập!');
  }
});

/* ---------- Overview ---------- */
function updateOverviewCounts() {
  const activeProjects = state.projects.filter(p => p.status !== 'hidden').length;
  $('#ov-projects').textContent = activeProjects;
  $('#ov-services').textContent = state.services.length;
  $('#ov-testimonials').textContent = state.testimonials.length;
  $('#ov-faqs').textContent = state.faqs.length;
  $('#badge-projects').textContent = state.projects.length;
  $('#badge-testimonials').textContent = state.testimonials.length;
  $('#badge-faqs').textContent = state.faqs.length;
}

/* ---------- Projects CRUD + Image Upload + Gallery ---------- */
function renderProjectsTable(filter = '') {
  const tbody = $('#projectsTbody');
  const q = filter.toLowerCase();
  const filtered = state.projects.filter(p =>
    String(p.name).toLowerCase().includes(q) || String(p.loc).toLowerCase().includes(q)
  );
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div>🔍</div><p>Không tìm thấy công trình nào</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((p, i) => {
    const gCount = Array.isArray(p.gallery) ? p.gallery.length : 0;
    return `<tr>
      <td>${i + 1}</td>
      <td class="td-name">${esc(p.name)}${gCount ? ` <small style="color:#60a5fa">(+${gCount} ảnh)</small>` : ''}</td>
      <td><span class="cat-badge">${esc(catLabel(p.cat))}</span></td>
      <td>📍 ${esc(p.loc)}</td>
      <td><img src="${esc(imgPreviewSrc(p.img))}" class="td-img" alt="" onerror="this.style.opacity=0.3" /></td>
      <td><span class="status-badge ${p.status !== 'hidden' ? 'active' : 'hidden'}">${p.status !== 'hidden' ? '✅ Hiển thị' : '🚫 Ẩn'}</span></td>
      <td>
        <div class="action-btns">
          <button class="act-btn toggle" onclick="toggleProjectStatus(${p.id})" title="${p.status !== 'hidden' ? 'Ẩn' : 'Hiện'}">👁️</button>
          <button class="act-btn edit" onclick="editProject(${p.id})" title="Chỉnh sửa & Thêm ảnh">✏️</button>
          <button class="act-btn del" onclick="deleteItem('project', ${p.id})" title="Xoá">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

$('#projectSearch').addEventListener('input', e => renderProjectsTable(e.target.value));

function normalizeGalItem(item) {
  return typeof item === 'string' ? { src: item, caption: '' } : { src: item.src || '', caption: item.caption || '' };
}

function renderGalleryPreview() {
  const box = $('#pm-gallery-preview');
  const cnt = $('#pm-gallery-count');
  if (cnt) cnt.textContent = currentGallery.length;
  if (!currentGallery.length) {
    box.innerHTML = '<small style="color:rgba(255,255,255,0.45);grid-column:1/-1">Chưa có ảnh bổ sung. Chọn hoặc kéo thả nhiều ảnh vào khung xanh phía trên.</small>';
    return;
  }
  box.innerHTML = currentGallery.map((raw, idx) => {
    const item = normalizeGalItem(raw);
    return `<div class="gal-item">` +
      `<div class="gal-thumb">` +
      `<img src="${esc(imgPreviewSrc(item.src))}" alt="" />` +
      `<button type="button" class="gal-del" onclick="removeGalleryImg(${idx})" title="Xoá ảnh này">✕</button>` +
      `<div class="gal-tools">` +
      `<span>` +
      (idx > 0 ? `<button type="button" class="gal-mini" onclick="moveGalleryImg(${idx},-1)" title="Chuyển trái">◀</button>` : '') +
      (idx < currentGallery.length - 1 ? `<button type="button" class="gal-mini" onclick="moveGalleryImg(${idx},1)" title="Chuyển phải">▶</button>` : '') +
      `</span>` +
      `<button type="button" class="gal-mini" onclick="setAsCover(${idx})" title="Đặt làm ảnh đại diện">⭐</button>` +
      `</div></div>` +
      `<input type="text" class="gal-cap" value="${esc(item.caption)}" placeholder="Chú thích (VD: Phòng khách)" oninput="updateGalCaption(${idx}, this.value)" />` +
      `</div>`;
  }).join('');
}

window.removeGalleryImg = function (idx) {
  currentGallery.splice(idx, 1);
  renderGalleryPreview();
};
window.moveGalleryImg = function (idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= currentGallery.length) return;
  [currentGallery[idx], currentGallery[next]] = [currentGallery[next], currentGallery[idx]];
  renderGalleryPreview();
};
window.setAsCover = function (idx) {
  const item = normalizeGalItem(currentGallery[idx]);
  if (!item.src) return;
  const oldCover = currentCoverImg;
  updateCoverPreview(item.src);
  currentGallery.splice(idx, 1);
  if (oldCover && oldCover !== item.src) currentGallery.unshift({ src: oldCover, caption: '' });
  renderGalleryPreview();
  toast('⭐ Đã đặt làm ảnh đại diện!');
};
window.updateGalCaption = function (idx, val) {
  const item = normalizeGalItem(currentGallery[idx]);
  item.caption = val;
  currentGallery[idx] = item;
};

function updateCoverPreview(src) {
  currentCoverImg = src;
  $('#pm-img-preview').src = imgPreviewSrc(src);
}

$('#pm-img').addEventListener('change', e => {
  $('#pm-img-custom').value = '';
  updateCoverPreview(e.target.value);
});
$('#pm-img-custom').addEventListener('input', e => {
  const v = e.target.value.trim();
  if (v) updateCoverPreview(v);
});

$('#pm-img-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    toast('⏳ Đang tối ưu ảnh...', 'success');
    const dataUrl = await compressImage(file);
    const saved = await uploadOrKeepDataUrl(dataUrl, file.name);
    $('#pm-img-custom').value = saved.startsWith('data:') ? '' : saved;
    updateCoverPreview(saved);
    toast('✅ Đã tải ảnh đại diện!');
  } catch (err) {
    toast('⚠️ ' + err.message, 'error');
  }
  e.target.value = '';
});

async function handleGalleryFiles(fileList) {
  const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  toast(`⏳ Đang xử lý ${files.length} ảnh...`, 'success');
  let added = 0;
  for (const file of files) {
    try {
      const dataUrl = await compressImage(file);
      const saved = await uploadOrKeepDataUrl(dataUrl, file.name);
      currentGallery.push({ src: saved, caption: '' });
      added++;
    } catch (err) {
      toast('⚠️ Lỗi ảnh ' + file.name, 'error');
    }
  }
  renderGalleryPreview();
  if (added) toast(`✅ Đã thêm ${added} ảnh vào album công trình!`);
}

$('#pm-gallery-files').addEventListener('change', async e => {
  await handleGalleryFiles(e.target.files);
  e.target.value = '';
});

const dropZone = $('#pm-drop-zone');
if (dropZone) {
  ['dragenter', 'dragover'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add('dragover'); }));
  ['dragleave', 'drop'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove('dragover'); }));
  dropZone.addEventListener('drop', e => handleGalleryFiles(e.dataTransfer.files));
}

function openAddProject() {
  switchTab('projects');
  editingProjectId = null;
  $('#projectModalTitle').textContent = 'Thêm Công Trình Mới';
  ['pm-id', 'pm-name', 'pm-type', 'pm-loc', 'pm-desc', 'pm-badge', 'pm-img-custom'].forEach(id => $('#' + id).value = '');
  $('#pm-cat').value = 'can-ho';
  $('#pm-img').value = 'images/hero_interior.jpg';
  $('#pm-size').value = '';
  $('#pm-status').value = 'active';
  currentGallery = [];
  updateCoverPreview('images/hero_interior.jpg');
  renderGalleryPreview();
  openModal('projectModal');
}
window.openAddProject = openAddProject;
$('#addProjectBtn').addEventListener('click', openAddProject);

window.editProject = function (id) {
  const p = state.projects.find(x => String(x.id) === String(id));
  if (!p) return;
  editingProjectId = p.id;
  $('#projectModalTitle').textContent = 'Chỉnh Sửa Công Trình';
  $('#pm-id').value = p.id;
  $('#pm-name').value = p.name || '';
  $('#pm-cat').value = p.cat || 'can-ho';
  $('#pm-type').value = p.type || '';
  $('#pm-loc').value = p.loc || '';
  $('#pm-desc').value = p.desc || '';
  $('#pm-badge').value = p.badge || '';
  $('#pm-size').value = p.size || '';
  $('#pm-status').value = p.status || 'active';

  const img = p.img || 'images/hero_interior.jpg';
  const sel = $('#pm-img');
  const hasOpt = Array.from(sel.options).some(o => o.value === img);
  if (hasOpt) {
    sel.value = img;
    $('#pm-img-custom').value = '';
  } else {
    $('#pm-img-custom').value = img.startsWith('data:') ? '' : img;
  }
  updateCoverPreview(img);
  currentGallery = Array.isArray(p.gallery) ? p.gallery.map(normalizeGalItem) : [];
  renderGalleryPreview();
  openModal('projectModal');
};

window.toggleProjectStatus = function (id) {
  const p = state.projects.find(x => x.id === id);
  if (!p) return;
  p.status = p.status === 'hidden' ? 'active' : 'hidden';
  markDraft();
  renderProjectsTable($('#projectSearch').value);
  updateOverviewCounts();
  toast(`${p.status !== 'hidden' ? '✅ Đã hiển thị' : '🚫 Đã ẩn'}: ${p.name}`);
  if (IS_LOCAL) saveToLocalServer(true);
};

$('#saveProjectBtn').addEventListener('click', async () => {
  const name = $('#pm-name').value.trim();
  if (!name) { toast('⚠️ Vui lòng nhập tên công trình!', 'error'); return; }

  const customImg = $('#pm-img-custom').value.trim();
  const img = currentCoverImg || customImg || $('#pm-img').value;

  const data = {
    name,
    cat: $('#pm-cat').value,
    type: $('#pm-type').value.trim() || catLabel($('#pm-cat').value),
    loc: $('#pm-loc').value.trim() || 'Hà Nội',
    desc: $('#pm-desc').value.trim(),
    badge: $('#pm-badge').value.trim(),
    img,
    gallery: currentGallery.slice(),
    size: $('#pm-size').value,
    status: $('#pm-status').value
  };

  if (editingProjectId) {
    const idx = state.projects.findIndex(p => p.id === editingProjectId);
    state.projects[idx] = { ...state.projects[idx], ...data };
    toast('✅ Đã cập nhật công trình!');
  } else {
    state.projects.unshift({ id: genId(state.projects), ...data });
    toast('✅ Đã thêm công trình mới lên đầu danh sách!');
  }

  markDraft();
  renderProjectsTable($('#projectSearch').value);
  updateOverviewCounts();
  closeModal('projectModal');
  if (IS_LOCAL) await saveToLocalServer(true);
});

/* ---------- Services ---------- */
function renderServices() {
  const editor = $('#servicesEditor');
  editor.innerHTML = state.services.map((s, i) => `
    <div class="svc-edit-card">
      <h4>📦 Dịch vụ #${i + 1}: ${esc(s.title)}</h4>
      <div class="fg"><label>Tên Dịch Vụ</label><input type="text" value="${esc(s.title)}" onchange="updateService(${i}, 'title', this.value)" /></div>
      <div class="fg"><label>Mô Tả</label><textarea rows="3" onchange="updateService(${i}, 'desc', this.value)">${esc(s.desc)}</textarea></div>
    </div>
  `).join('');
}
window.updateService = function (idx, field, value) {
  if (!state.services[idx]) return;
  state.services[idx][field] = value;
  markDraft();
  if (IS_LOCAL) saveToLocalServer(true);
};

/* ---------- Testimonials ---------- */
function renderTestimonialsGrid() {
  const grid = $('#testimonialsGrid');
  if (!state.testimonials.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div>💬</div><p>Chưa có đánh giá nào</p></div>`;
    return;
  }
  grid.innerHTML = state.testimonials.map(t => `
    <div class="tm-card">
      <div class="tm-card-stars">${'⭐'.repeat(Math.max(1, Math.min(5, +t.stars || 5)))}</div>
      <div class="tm-card-text">"${esc(t.text)}"</div>
      <div class="tm-card-author">${esc(t.name)}</div>
      <div class="tm-card-role">${esc(t.role)}</div>
      <div class="tm-card-actions">
        <button class="act-btn edit" onclick="editTestimonial(${t.id})">✏️ Sửa</button>
        <button class="act-btn del" onclick="deleteItem('testimonial', ${t.id})">🗑️ Xoá</button>
      </div>
    </div>
  `).join('');
}

$('#addTestimonialBtn').addEventListener('click', () => {
  editingTestimonialId = null;
  $('#testModalTitle').textContent = 'Thêm Đánh Giá';
  ['tm-id', 'tm-name', 'tm-role', 'tm-text'].forEach(id => $('#' + id).value = '');
  $('#tm-stars').value = '5';
  openModal('testimonialModal');
});

window.editTestimonial = function (id) {
  const t = state.testimonials.find(x => x.id === id);
  if (!t) return;
  editingTestimonialId = id;
  $('#testModalTitle').textContent = 'Chỉnh Sửa Đánh Giá';
  $('#tm-id').value = id;
  $('#tm-name').value = t.name;
  $('#tm-role').value = t.role;
  $('#tm-text').value = t.text;
  $('#tm-stars').value = t.stars || 5;
  openModal('testimonialModal');
};

$('#saveTestimonialBtn').addEventListener('click', async () => {
  const name = $('#tm-name').value.trim(), text = $('#tm-text').value.trim();
  if (!name || !text) { toast('⚠️ Vui lòng nhập đầy đủ thông tin!', 'error'); return; }
  const data = { name, role: $('#tm-role').value.trim(), text, stars: parseInt($('#tm-stars').value, 10) };
  if (editingTestimonialId) {
    const idx = state.testimonials.findIndex(t => t.id === editingTestimonialId);
    state.testimonials[idx] = { ...state.testimonials[idx], ...data };
    toast('✅ Đã cập nhật đánh giá!');
  } else {
    state.testimonials.push({ id: genId(state.testimonials), ...data });
    toast('✅ Đã thêm đánh giá mới!');
  }
  markDraft(); renderTestimonialsGrid(); updateOverviewCounts(); closeModal('testimonialModal');
  if (IS_LOCAL) await saveToLocalServer(true);
});

/* ---------- FAQs ---------- */
function renderFaqs() {
  const box = $('#faqsList');
  if (!state.faqs.length) {
    box.innerHTML = `<div class="empty-state"><div>❓</div><p>Chưa có câu hỏi nào</p></div>`;
    return;
  }
  box.innerHTML = state.faqs.map(f => `
    <div class="faq-admin-card">
      <div class="faq-admin-head">
        <strong>${esc(f.q)}</strong>
        <div class="action-btns">
          <button class="act-btn edit" onclick="editFaq(${f.id})">✏️</button>
          <button class="act-btn del" onclick="deleteItem('faq', ${f.id})">🗑️</button>
        </div>
      </div>
      <div class="faq-admin-body">${esc(f.a)}</div>
    </div>
  `).join('');
}

$('#addFaqBtn').addEventListener('click', () => {
  editingFaqId = null;
  $('#faqModalTitle').textContent = 'Thêm Câu Hỏi';
  $('#fq-q').value = ''; $('#fq-a').value = '';
  openModal('faqModal');
});

window.editFaq = function (id) {
  const f = state.faqs.find(x => x.id === id);
  if (!f) return;
  editingFaqId = id;
  $('#faqModalTitle').textContent = 'Chỉnh Sửa Câu Hỏi';
  $('#fq-q').value = f.q; $('#fq-a').value = f.a;
  openModal('faqModal');
};

$('#saveFaqBtn').addEventListener('click', async () => {
  const q = $('#fq-q').value.trim(), a = $('#fq-a').value.trim();
  if (!q || !a) { toast('⚠️ Nhập đủ câu hỏi và câu trả lời!', 'error'); return; }
  if (editingFaqId) {
    const idx = state.faqs.findIndex(x => x.id === editingFaqId);
    state.faqs[idx] = { ...state.faqs[idx], q, a };
    toast('✅ Đã cập nhật câu hỏi!');
  } else {
    state.faqs.push({ id: genId(state.faqs), q, a });
    toast('✅ Đã thêm câu hỏi mới!');
  }
  markDraft(); renderFaqs(); updateOverviewCounts(); closeModal('faqModal');
  if (IS_LOCAL) await saveToLocalServer(true);
});

/* ---------- Company / Hero / Stats ---------- */
function loadCompanyForm() {
  const c = state.company || {};
  $('#cmp-name').value = c.name || '';
  $('#cmp-website').value = c.website || '';
  $('#cmp-phone1').value = c.phone1 || '';
  $('#cmp-phone2').value = c.phone2 || '';
  $('#cmp-zalo').value = c.zalo || c.phone1 || '';
  $('#cmp-email').value = c.email || '';
  $('#cmp-facebook').value = c.facebook || '';
  $('#cmp-youtube').value = c.youtube || '';
  $('#cmp-address').value = c.address || '';
  $('#cmp-factory').value = c.factory || '';
  $('#cmp-slogan').value = c.slogan || '';
  $('#cmp-desc').value = c.desc || '';
}
window.saveCompany = async function () {
  const email = $('#cmp-email').value.trim();
  state.company = {
    ...state.company,
    name: $('#cmp-name').value.trim(),
    website: $('#cmp-website').value.trim(),
    phone1: $('#cmp-phone1').value.trim(),
    phone2: $('#cmp-phone2').value.trim(),
    zalo: $('#cmp-zalo').value.trim(),
    email,
    leadEmail: email,
    facebook: $('#cmp-facebook').value.trim(),
    youtube: $('#cmp-youtube').value.trim(),
    address: $('#cmp-address').value.trim(),
    factory: $('#cmp-factory').value.trim(),
    slogan: $('#cmp-slogan').value.trim(),
    desc: $('#cmp-desc').value.trim()
  };
  markDraft();
  toast('✅ Đã lưu thông tin công ty!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

/* ---------- Hero (with Trust bullets & Slide images) ---------- */
let heroTrustDraft = [];
let heroSlidesDraft = [];

function renderHeroTrust() {
  const box = $('#heroTrustList');
  if (!box) return;
  box.innerHTML = heroTrustDraft.map((t, i) => `
    <div class="dyn-row">
      <div class="dyn-row-fields">
        <input type="text" value="${esc(t)}" placeholder="VD: Khảo sát & tư vấn miễn phí" oninput="heroTrustDraft[${i}]=this.value" />
      </div>
      <button type="button" class="dyn-del" onclick="heroTrustDraft.splice(${i},1);renderHeroTrust()" title="Xoá">✕</button>
    </div>
  `).join('');
}
window.addHeroTrust = function () { heroTrustDraft.push(''); renderHeroTrust(); };

function renderHeroSlides() {
  const box = $('#heroSlidesGrid');
  if (!box) return;
  if (!heroSlidesDraft.length) {
    box.innerHTML = '<small style="color:rgba(255,255,255,0.45);grid-column:1/-1">Chưa có ảnh slide. Bấm nút xanh phía trên để tải ảnh.</small>';
    return;
  }
  box.innerHTML = heroSlidesDraft.map((src, i) => `
    <div class="gal-item">
      <div class="gal-thumb">
        <img src="${esc(imgPreviewSrc(src))}" alt="" />
        <button type="button" class="gal-del" onclick="heroSlidesDraft.splice(${i},1);renderHeroSlides()" title="Xoá slide">✕</button>
        <div class="gal-tools">
          <span>
            ${i > 0 ? `<button type="button" class="gal-mini" onclick="moveHeroSlide(${i},-1)">◀</button>` : ''}
            ${i < heroSlidesDraft.length - 1 ? `<button type="button" class="gal-mini" onclick="moveHeroSlide(${i},1)">▶</button>` : ''}
          </span>
          <span class="gal-mini" style="pointer-events:none">#${i + 1}</span>
        </div>
      </div>
    </div>
  `).join('');
}
window.moveHeroSlide = function (i, dir) {
  const n = i + dir;
  if (n < 0 || n >= heroSlidesDraft.length) return;
  [heroSlidesDraft[i], heroSlidesDraft[n]] = [heroSlidesDraft[n], heroSlidesDraft[i]];
  renderHeroSlides();
};

$('#hero-slides-file')?.addEventListener('change', async e => {
  const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  toast(`⏳ Đang xử lý ${files.length} ảnh slide...`);
  for (const f of files) {
    try {
      const dataUrl = await compressImage(f, 1600, 0.84);
      const saved = await uploadOrKeepDataUrl(dataUrl, 'hero_' + f.name);
      heroSlidesDraft.push(saved);
    } catch (err) { toast('⚠️ ' + err.message, 'error'); }
  }
  renderHeroSlides();
  toast('✅ Đã thêm ảnh vào slide đầu trang!');
  e.target.value = '';
});

function loadHeroForm() {
  const h = state.hero || {};
  $('#hero-eyebrow').value = h.eyebrow || '';
  $('#hero-title').value = h.title || '';
  $('#hero-accent').value = h.accent || '';
  $('#hero-subtitle').value = h.subtitle || '';
  $('#hero-btn1').value = h.btn1 || '';
  $('#hero-btn2').value = h.btn2 || '';
  $('#urgency-text').value = h.urgencyText || '';
  $('#urgency-cta').value = h.urgencyCta || '';
  $('#urgency-show').checked = h.urgencyShow !== false;
  heroTrustDraft = Array.isArray(h.trust) ? h.trust.slice() : ['Khảo sát & tư vấn miễn phí', 'Báo giá chi tiết trong 24h', 'Xưởng sản xuất riêng – giá tận gốc'];
  heroSlidesDraft = Array.isArray(h.slides) ? h.slides.slice() : ['images/hero_interior.jpg', 'images/project_livingroom.jpg', 'images/project_bedroom.jpg'];
  renderHeroTrust();
  renderHeroSlides();
}
window.saveHero = async function () {
  state.hero = {
    eyebrow: $('#hero-eyebrow').value.trim(),
    title: $('#hero-title').value.trim(),
    accent: $('#hero-accent').value.trim(),
    subtitle: $('#hero-subtitle').value.trim(),
    btn1: $('#hero-btn1').value.trim(),
    btn2: $('#hero-btn2').value.trim(),
    trust: heroTrustDraft.map(s => String(s || '').trim()).filter(Boolean),
    slides: heroSlidesDraft.slice(),
    urgencyText: $('#urgency-text').value.trim(),
    urgencyCta: $('#urgency-cta').value.trim(),
    urgencyShow: $('#urgency-show').checked
  };
  markDraft();
  toast('✅ Đã lưu Hero, Slide & Banner!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

/* ---------- Single Image Upload Binder ---------- */
function bindSingleImgUpload(fileSel, inputSel, previewSel, prefix) {
  const inp = $(inputSel), prev = $(previewSel);
  inp?.addEventListener('input', () => { if (inp.value.trim()) prev.src = imgPreviewSrc(inp.value.trim()); });
  $(fileSel)?.addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      toast('⏳ Đang tối ưu ảnh...');
      const dataUrl = await compressImage(f, 1400, 0.82);
      const saved = await uploadOrKeepDataUrl(dataUrl, prefix + '_' + f.name);
      inp.value = saved;
      prev.src = imgPreviewSrc(saved);
      toast('✅ Đã tải ảnh lên!');
    } catch (err) { toast('⚠️ ' + err.message, 'error'); }
    e.target.value = '';
  });
}
bindSingleImgUpload('#ab-img-file', '#ab-img', '#ab-img-preview', 'about');
bindSingleImgUpload('#mg-img-file', '#mg-img', '#mg-img-preview', 'mgmt');
bindSingleImgUpload('#mep-img-file', '#mep-img', '#mep-img-preview', 'mep');

/* ---------- About Editor ---------- */
let aboutParasDraft = [];
let aboutFeatsDraft = [];

function renderAboutParas() {
  const box = $('#aboutParaList');
  if (!box) return;
  box.innerHTML = aboutParasDraft.map((p, i) => `
    <div class="dyn-row">
      <div class="dyn-row-fields">
        <textarea rows="3" placeholder="Đoạn văn giới thiệu..." oninput="aboutParasDraft[${i}]=this.value">${esc(p)}</textarea>
      </div>
      <button type="button" class="dyn-del" onclick="aboutParasDraft.splice(${i},1);renderAboutParas()" title="Xoá">✕</button>
    </div>
  `).join('');
}
window.addAboutPara = function () { aboutParasDraft.push(''); renderAboutParas(); };

function renderAboutFeats() {
  const box = $('#aboutFeatList');
  if (!box) return;
  box.innerHTML = aboutFeatsDraft.map((f, i) => `
    <div class="dyn-row">
      <div class="dyn-row-fields cols-2">
        <input type="text" value="${esc(f.title)}" placeholder="Tiêu đề điểm mạnh" oninput="aboutFeatsDraft[${i}].title=this.value" />
        <input type="text" value="${esc(f.desc)}" placeholder="Mô tả ngắn" oninput="aboutFeatsDraft[${i}].desc=this.value" />
      </div>
      <button type="button" class="dyn-del" onclick="aboutFeatsDraft.splice(${i},1);renderAboutFeats()" title="Xoá">✕</button>
    </div>
  `).join('');
}
window.addAboutFeat = function () { aboutFeatsDraft.push({ title: '', desc: '' }); renderAboutFeats(); };

function loadAboutForm() {
  const a = state.about || {};
  $('#ab-show').checked = a.show !== false;
  $('#ab-eyebrow').value = a.eyebrow || 'Về Chúng Tôi';
  $('#ab-title').value = a.title || 'CÔNG TY CP';
  $('#ab-accent').value = a.accent || 'HÀI HÒA VIỆT NAM';
  $('#ab-badge-num').value = a.badgeNum || '10+';
  $('#ab-badge-text').value = a.badgeText || 'Năm Kinh Nghiệm';
  $('#ab-img').value = a.img || 'images/project_livingroom.jpg';
  $('#ab-img-preview').src = imgPreviewSrc($('#ab-img').value);
  $('#ab-cta').value = a.ctaText || 'Liên Hệ Tư Vấn';
  aboutParasDraft = Array.isArray(a.paragraphs) ? a.paragraphs.slice() : [];
  aboutFeatsDraft = Array.isArray(a.features) ? a.features.map(x => ({ ...x })) : [];
  renderAboutParas();
  renderAboutFeats();
}
window.saveAbout = async function () {
  state.about = {
    show: $('#ab-show').checked,
    eyebrow: $('#ab-eyebrow').value.trim(),
    title: $('#ab-title').value.trim(),
    accent: $('#ab-accent').value.trim(),
    badgeNum: $('#ab-badge-num').value.trim(),
    badgeText: $('#ab-badge-text').value.trim(),
    img: $('#ab-img').value.trim(),
    paragraphs: aboutParasDraft.map(s => String(s || '').trim()).filter(Boolean),
    features: aboutFeatsDraft.filter(x => x.title.trim() || x.desc.trim()),
    ctaText: $('#ab-cta').value.trim()
  };
  markDraft();
  toast('✅ Đã lưu mục Về Chúng Tôi!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

/* ---------- Management Editor ---------- */
let mgItemsDraft = [];
function renderMgItems() {
  const box = $('#mgItemsList');
  if (!box) return;
  box.innerHTML = mgItemsDraft.map((it, i) => `
    <div class="dyn-row">
      <div class="dyn-row-fields cols-2">
        <input type="text" value="${esc(it.title)}" placeholder="Phần in đậm (VD: Lập kế hoạch & dự toán)" oninput="mgItemsDraft[${i}].title=this.value" />
        <input type="text" value="${esc(it.desc)}" placeholder="Mô tả tiếp theo" oninput="mgItemsDraft[${i}].desc=this.value" />
      </div>
      <button type="button" class="dyn-del" onclick="mgItemsDraft.splice(${i},1);renderMgItems()" title="Xoá">✕</button>
    </div>
  `).join('');
}
window.addMgItem = function () { mgItemsDraft.push({ title: '', desc: '' }); renderMgItems(); };

function loadManagementForm() {
  const m = state.management || {};
  $('#mg-show').checked = m.show !== false;
  $('#mg-eyebrow').value = m.eyebrow || 'Dịch Vụ';
  $('#mg-title').value = m.title || 'TƯ VẤN';
  $('#mg-accent').value = m.accent || 'QUẢN LÝ DỰ ÁN';
  $('#mg-desc').value = m.desc || '';
  $('#mg-img').value = m.img || 'images/project_office.jpg';
  $('#mg-img-preview').src = imgPreviewSrc($('#mg-img').value);
  $('#mg-chip').value = m.chip || '';
  $('#mg-cta').value = m.ctaText || 'Tư Vấn Dự Án Của Tôi';
  $('#mg-call').value = m.callText || '📞 Gọi Chuyên Gia';
  mgItemsDraft = Array.isArray(m.items) ? m.items.map(x => ({ ...x })) : [];
  renderMgItems();
}
window.saveManagement = async function () {
  state.management = {
    show: $('#mg-show').checked,
    eyebrow: $('#mg-eyebrow').value.trim(),
    title: $('#mg-title').value.trim(),
    accent: $('#mg-accent').value.trim(),
    desc: $('#mg-desc').value.trim(),
    img: $('#mg-img').value.trim(),
    chip: $('#mg-chip').value.trim(),
    items: mgItemsDraft.filter(x => x.title.trim() || x.desc.trim()),
    ctaText: $('#mg-cta').value.trim(),
    callText: $('#mg-call').value.trim()
  };
  markDraft();
  toast('✅ Đã lưu mục Tư Vấn Quản Lý Dự Án!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

/* ---------- MEP Editor ---------- */
let mepItemsDraft = [];
function renderMepItems() {
  const box = $('#mepItemsList');
  if (!box) return;
  box.innerHTML = mepItemsDraft.map((it, i) => `
    <div class="dyn-row">
      <div class="dyn-row-fields cols-3">
        <input type="text" value="${esc(it.icon)}" placeholder="⚡" oninput="mepItemsDraft[${i}].icon=this.value" />
        <input type="text" value="${esc(it.title)}" placeholder="Tên hệ thống" oninput="mepItemsDraft[${i}].title=this.value" />
        <input type="text" value="${esc(it.desc)}" placeholder="Mô tả chi tiết" oninput="mepItemsDraft[${i}].desc=this.value" />
      </div>
      <button type="button" class="dyn-del" onclick="mepItemsDraft.splice(${i},1);renderMepItems()" title="Xoá">✕</button>
    </div>
  `).join('');
}
window.addMepItem = function () { mepItemsDraft.push({ icon: '⚡', title: '', desc: '' }); renderMepItems(); };

function loadMepForm() {
  const m = state.mep || {};
  $('#mep-show').checked = m.show !== false;
  $('#mep-eyebrow').value = m.eyebrow || 'Dịch Vụ';
  $('#mep-title').value = m.title || 'THI CÔNG';
  $('#mep-accent').value = m.accent || 'CƠ ĐIỆN ME';
  $('#mep-desc').value = m.desc || '';
  $('#mep-img').value = m.img || 'images/project_mep.jpg';
  $('#mep-img-preview').src = imgPreviewSrc($('#mep-img').value);
  $('#mep-chip').value = m.chip || '';
  $('#mep-cta').value = m.ctaText || 'Nhận Báo Giá ME';
  mepItemsDraft = Array.isArray(m.items) ? m.items.map(x => ({ ...x })) : [];
  renderMepItems();
}
window.saveMep = async function () {
  state.mep = {
    show: $('#mep-show').checked,
    eyebrow: $('#mep-eyebrow').value.trim(),
    title: $('#mep-title').value.trim(),
    accent: $('#mep-accent').value.trim(),
    desc: $('#mep-desc').value.trim(),
    img: $('#mep-img').value.trim(),
    chip: $('#mep-chip').value.trim(),
    items: mepItemsDraft.filter(x => x.title.trim() || x.desc.trim()),
    ctaText: $('#mep-cta').value.trim()
  };
  markDraft();
  toast('✅ Đã lưu mục Thi Công Cơ Điện ME!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

function loadStatsForm() {
  const s = state.stats || {};
  $('#stat-projects').value = s.projects ?? 200;
  $('#stat-projects-label').value = s.projectsLabel || '';
  $('#stat-years').value = s.years ?? 10;
  $('#stat-years-label').value = s.yearsLabel || '';
  $('#stat-clients').value = s.clients ?? 500;
  $('#stat-clients-label').value = s.clientsLabel || '';
  $('#stat-team').value = s.team ?? 50;
  $('#stat-team-label').value = s.teamLabel || '';
}
window.saveStats = async function () {
  state.stats = {
    projects: +$('#stat-projects').value,
    projectsLabel: $('#stat-projects-label').value.trim(),
    years: +$('#stat-years').value,
    yearsLabel: $('#stat-years-label').value.trim(),
    clients: +$('#stat-clients').value,
    clientsLabel: $('#stat-clients-label').value.trim(),
    team: +$('#stat-team').value,
    teamLabel: $('#stat-team-label').value.trim()
  };
  markDraft();
  toast('✅ Đã lưu số liệu thống kê!');
  if (IS_LOCAL) await saveToLocalServer(true);
};

/* ---------- Delete ---------- */
window.deleteItem = function (type, id) {
  const names = {
    project: state.projects.find(p => p.id === id)?.name,
    testimonial: state.testimonials.find(t => t.id === id)?.name,
    faq: state.faqs.find(f => f.id === id)?.q
  };
  $('#confirmMsg').textContent = `Bạn có chắc muốn xoá "${names[type] || ''}"? Hành động này không thể hoàn tác!`;
  pendingDeleteFn = async () => {
    if (type === 'project') { state.projects = state.projects.filter(p => p.id !== id); renderProjectsTable($('#projectSearch').value); }
    if (type === 'testimonial') { state.testimonials = state.testimonials.filter(t => t.id === id); renderTestimonialsGrid(); }
    if (type === 'faq') { state.faqs = state.faqs.filter(f => f.id !== id); renderFaqs(); }
    markDraft(); updateOverviewCounts(); closeModal('confirmModal');
    toast('🗑️ Đã xoá thành công!');
    if (IS_LOCAL) await saveToLocalServer(true);
  };
  openModal('confirmModal');
};
$('#confirmDeleteBtn').addEventListener('click', () => {
  if (pendingDeleteFn) { pendingDeleteFn(); pendingDeleteFn = null; }
});

/* ---------- Local Save & GitHub Publish ---------- */
async function saveToLocalServer(silent = false) {
  const statusEl = $('#localSaveStatus');
  try {
    const res = await fetch('/api/save-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state)
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Lỗi lưu file');
    clearDraft();
    if (statusEl) statusEl.innerHTML = '✅ Đã lưu trực tiếp vào <code>data/content.json</code>! Nhấn F5 bên trang chủ để xem ngay.';
    if (!silent) toast('✅ Đã lưu trực tiếp vào dự án!');
  } catch (err) {
    if (statusEl) statusEl.textContent = '⚠️ ' + err.message;
    if (!silent) toast('⚠️ ' + err.message, 'error');
  }
}

$('#btnLocalSave')?.addEventListener('click', () => saveToLocalServer(false));

$('#btnLocalGitPush')?.addEventListener('click', async () => {
  const statusEl = $('#localSaveStatus');
  const btn = $('#btnLocalGitPush');
  btn.disabled = true;
  statusEl.textContent = '⏳ Đang lưu nội dung và đẩy toàn bộ ảnh lên GitHub...';
  try {
    await saveToLocalServer(true);
    const res = await fetch('/api/git-push', { method: 'POST' });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Lỗi Git push');
    statusEl.innerHTML = '✅ <strong>Đã đẩy thành công lên GitHub (haihoa2024)!</strong> Trang web online sẽ tự cập nhật sau ~1 phút.';
    toast('🚀 Đã đẩy lên GitHub thành công!');
  } catch (err) {
    statusEl.textContent = '⚠️ Lỗi đẩy lên GitHub: ' + err.message;
    toast('⚠️ ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
});

async function ghPutFile(repo, branch, token, path, base64Content, message) {
  const url = `https://api.github.com/repos/${repo}/contents/${path}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
  let sha;
  const getRes = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) { const j = await getRes.json(); sha = j.sha; }
  const putRes = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ message, content: base64Content, branch, ...(sha ? { sha } : {}) })
  });
  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || 'GitHub API HTTP ' + putRes.status);
  }
}

$('#btnGithubPublish')?.addEventListener('click', async () => {
  const repo = $('#gh-repo').value.trim();
  const branch = $('#gh-branch').value.trim() || 'main';
  const token = $('#gh-token').value.trim();
  const status = $('#ghPublishStatus');
  const btn = $('#btnGithubPublish');
  if (!repo || !token) {
    status.textContent = '⚠️ Vui lòng nhập GitHub Repo và Personal Access Token.';
    return;
  }
  localStorage.setItem('hhg_gh_repo', repo);
  localStorage.setItem('hhg_gh_branch', branch);
  localStorage.setItem('hhg_gh_token', token);

  btn.disabled = true;
  status.textContent = '⏳ Đang kiểm tra và tải ảnh mới lên GitHub...';
  try {
    // Upload any base64 images to images/ on GitHub first
    let imgCount = 0;
    for (const p of state.projects) {
      if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(p.img || '')) {
        const b64 = p.img.split(',')[1];
        const fname = `images/proj_${p.id}_${Date.now()}_${++imgCount}.jpg`;
        await ghPutFile(repo, branch, token, fname, b64, `Admin: thêm ảnh ${p.name}`);
        p.img = fname;
      }
      if (Array.isArray(p.gallery)) {
        for (let i = 0; i < p.gallery.length; i++) {
          const g = p.gallery[i];
          const src = typeof g === 'string' ? g : (g && g.src);
          if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(src || '')) {
            const b64 = src.split(',')[1];
            const fname = `images/proj_${p.id}_g${i}_${Date.now()}_${++imgCount}.jpg`;
            await ghPutFile(repo, branch, token, fname, b64, `Admin: thêm ảnh album ${p.name}`);
            p.gallery[i] = typeof g === 'string' ? fname : { ...g, src: fname };
          }
        }
      }
    }
    // Upload any base64 images from hero slides & sections to images/ on GitHub
    const uploadIfB64 = async (val, prefix) => {
      if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val || '')) return val;
      const fname = `images/${prefix}_${Date.now()}_${++imgCount}.jpg`;
      await ghPutFile(repo, branch, token, fname, val.split(',')[1], `Admin: thêm ảnh ${prefix}`);
      return fname;
    };
    if (state.hero && Array.isArray(state.hero.slides)) {
      for (let i = 0; i < state.hero.slides.length; i++) {
        state.hero.slides[i] = await uploadIfB64(state.hero.slides[i], 'hero_slide');
      }
    }
    if (state.about && state.about.img) state.about.img = await uploadIfB64(state.about.img, 'about');
    if (state.management && state.management.img) state.management.img = await uploadIfB64(state.management.img, 'management');
    if (state.mep && state.mep.img) state.mep.img = await uploadIfB64(state.mep.img, 'mep');

    status.textContent = '⏳ Đang cập nhật data/content.json lên GitHub...';
    state.updatedAt = new Date().toISOString();
    const jsonBytes = new TextEncoder().encode(JSON.stringify(state, null, 2));
    let bin = '';
    jsonBytes.forEach(b => bin += String.fromCharCode(b));
    await ghPutFile(repo, branch, token, 'data/content.json', btoa(bin), 'Admin: cập nhật nội dung website');
    clearDraft();
    status.innerHTML = '✅ <strong>Xuất bản thành công!</strong> Website online sẽ tự cập nhật sau khoảng 1 phút.';
    toast('🚀 Đã xuất bản lên GitHub thành công!');
  } catch (err) {
    status.textContent = '⚠️ Lỗi xuất bản: ' + err.message;
    toast('⚠️ Lỗi xuất bản: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
});

$('#btnDownloadJson')?.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'content.json';
  a.click();
});

window.discardDraft = function () {
  if (!confirm('Huỷ các thay đổi nháp và tải lại dữ liệu đang phát hành?')) return;
  clearDraft();
  location.reload();
};

$$('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
});

/* ---------- Init ---------- */
async function init() {
  const user = sessionStorage.getItem('hhg_admin_user') || 'admin';
  const loginTime = sessionStorage.getItem('hhg_admin_login_time');
  $('#adminName').textContent = user;
  $('#welcomeName').textContent = user;
  if (loginTime) {
    $('#loginTime').textContent = new Date(loginTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }
  if (IS_LOCAL) $('#localSaveCard').style.display = '';

  // Restore saved GitHub settings
  if (localStorage.getItem('hhg_gh_repo')) $('#gh-repo').value = localStorage.getItem('hhg_gh_repo');
  if (localStorage.getItem('hhg_gh_branch')) $('#gh-branch').value = localStorage.getItem('hhg_gh_branch');
  if (localStorage.getItem('hhg_gh_token')) $('#gh-token').value = localStorage.getItem('hhg_gh_token');

  // Load published content.json first, then overlay admin draft if any
  try {
    const res = await fetch('../data/content.json?v=' + Date.now(), { cache: 'no-store' });
    if (res.ok) state = await res.json();
  } catch (e) { console.warn('Load content.json failed:', e); }

  const draft = localStorage.getItem('hhg_draft');
  if (draft) {
    try {
      state = JSON.parse(draft);
      $('#draftPill')?.classList.add('show');
    } catch (e) {}
  }

  state.projects = Array.isArray(state.projects) ? state.projects : [];
  state.services = Array.isArray(state.services) ? state.services : [];
  state.testimonials = Array.isArray(state.testimonials) ? state.testimonials : [];
  state.faqs = Array.isArray(state.faqs) && state.faqs.length ? state.faqs : DEFAULT_FAQS.slice();

  updateOverviewCounts();
  renderProjectsTable();
  renderTestimonialsGrid();
  renderFaqs();

  // Handle deep-links from homepage Admin Bar / project cards / section edit buttons
  const hash = location.hash;
  if (hash === '#add-project') {
    openAddProject();
  } else if (hash === '#publish') {
    switchTab('publish');
  } else if (hash.startsWith('#tab-')) {
    switchTab(hash.replace('#tab-', ''));
  } else if (hash.startsWith('#edit-project-')) {
    const id = hash.replace('#edit-project-', '');
    switchTab('projects');
    editProject(id);
  }
}

init();
