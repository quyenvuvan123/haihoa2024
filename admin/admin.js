/* ===================================================
   HHG Admin Panel – admin.js
   Full CRUD management for all site content
   =================================================== */

'use strict';

// ── AUTH CHECK ──────────────────────────────────────
if (sessionStorage.getItem('hhg_admin_auth') !== 'true') {
  window.location.replace('login.html');
}

// ── DEFAULT DATA ────────────────────────────────────
const DEFAULT_PROJECTS = [
  { id: 1, name: 'Căn hộ tại Golden Park Dương Đình Nghệ', cat: 'can-ho', type: 'Căn Hộ Cao Cấp', loc: 'Cầu Giấy, Hà Nội', img: 'images/hero_interior.png', badge: '', size: '', status: 'active' },
  { id: 2, name: 'Căn hộ chung cư AMBER RIVERSIDE', cat: 'can-ho', type: 'Chung Cư', loc: 'Hoàng Mai, Hà Nội', img: 'images/project_amber.png', badge: '', size: 'pm-tall', status: 'active' },
  { id: 3, name: 'Nội thất tại Vinhomes Riverside The Harmony', cat: 'biet-thu', type: 'Biệt Thự', loc: 'Long Biên, Hà Nội', img: 'images/project_livingroom.png', badge: '', size: '', status: 'active' },
  { id: 4, name: 'Căn hộ tại chung cư SUNSHINE GARDEN', cat: 'can-ho', type: 'Chung Cư', loc: 'Hai Bà Trưng, Hà Nội', img: 'images/project_sunshine.png', badge: '', size: '', status: 'active' },
  { id: 5, name: 'Căn hộ tại khu Centerpoint, Cầu Giấy', cat: 'can-ho', type: 'Căn Hộ Cao Cấp', loc: 'Cầu Giấy, Hà Nội', img: 'images/project_kitchen.png', badge: 'Nổi Bật', size: 'pm-featured', status: 'active' },
  { id: 6, name: 'Căn hộ tại khu Vinhome Gardenia, Mỹ Đình', cat: 'can-ho', type: 'Căn Hộ', loc: 'Nam Từ Liêm, Hà Nội', img: 'images/project_bedroom.png', badge: '', size: '', status: 'active' },
  { id: 7, name: 'Căn hộ tại khu Tân Hoàng Minh D\'. LE ROI SOLEIL', cat: 'can-ho', type: 'Siêu Cao Cấp', loc: 'Hồ Tây, Hà Nội', img: 'images/hero_interior.png', badge: 'Penthouse', size: 'pm-tall', status: 'active' },
  { id: 8, name: 'Căn hộ cao cấp tại Tòa Center Point', cat: 'can-ho', type: 'Căn Hộ Cao Cấp', loc: 'Cầu Giấy, Hà Nội', img: 'images/project_kitchen.png', badge: '', size: '', status: 'active' },
  { id: 9, name: 'Công trình tại 273 Đội Cấn – Ba Đình – Hà Nội', cat: 'van-phong', type: 'Văn Phòng', loc: 'Ba Đình, Hà Nội', img: 'images/project_office.png', badge: '', size: '', status: 'active' },
  { id: 10, name: 'Căn hộ tại Hoàng Thành Tower – 114 Mai Hắc Đế', cat: 'can-ho', type: 'Căn Hộ', loc: 'Hai Bà Trưng, Hà Nội', img: 'images/project_livingroom.png', badge: '', size: '', status: 'active' },
  { id: 11, name: 'Tòa nhà Văn phòng và căn hộ cho thuê đường Trần Đăng Ninh', cat: 'van-phong', type: 'Văn Phòng & Căn Hộ', loc: 'Cầu Giấy, Hà Nội', img: 'images/project_danang.png', badge: '', size: 'pm-tall', status: 'active' },
  { id: 12, name: 'Chuỗi quán gà rán – Hàn Quốc tại khu Imperia Nguyễn Tuân', cat: 'thuong-mai', type: 'F&B / Thương Mại', loc: 'Thanh Xuân, Hà Nội', img: 'images/project_mep.png', badge: '', size: '', status: 'active' },
  { id: 13, name: 'Căn hộ tại khu Thăng Long Garden Hai Bà Trưng', cat: 'can-ho', type: 'Căn Hộ', loc: 'Hai Bà Trưng, Hà Nội', img: 'images/project_bedroom.png', badge: '', size: '', status: 'active' },
  { id: 14, name: 'Phòng trưng bày Cigar tại Hà Nội', cat: 'thuong-mai', type: 'Showroom', loc: 'Hoàn Kiếm, Hà Nội', img: 'images/project_cigar.png', badge: '', size: '', status: 'active' },
  { id: 15, name: 'Căn hộ cho thuê ở Hồ Tây Hà Nội', cat: 'can-ho', type: 'Căn Hộ Dịch Vụ', loc: 'Tây Hồ, Hà Nội', img: 'images/project_amber.png', badge: '', size: '', status: 'active' },
  { id: 16, name: 'Nội thất căn hộ tại khu Seasons Avenue Thanh Xuân', cat: 'can-ho', type: 'Chung Cư', loc: 'Thanh Xuân, Hà Nội', img: 'images/project_sunshine.png', badge: '', size: 'pm-tall', status: 'active' },
  { id: 17, name: 'Tòa căn hộ dịch vụ đường Hồ Nghinh, Đà Nẵng', cat: 'can-ho', type: 'Căn Hộ Dịch Vụ', loc: 'Sơn Trà, Đà Nẵng', img: 'images/project_danang.png', badge: '', size: '', status: 'active' },
  { id: 18, name: 'Tòa karaoke Quan Hoa Cầu Giấy', cat: 'thuong-mai', type: 'Giải Trí', loc: 'Cầu Giấy, Hà Nội', img: 'images/project_karaoke.png', badge: '', size: '', status: 'active' },
  { id: 19, name: 'Thiết kế ý tưởng cá nhân hóa xe siêu sang', cat: 'thuong-mai', type: 'Thiết Kế Đặc Biệt', loc: 'Hà Nội', img: 'images/project_office.png', badge: '', size: '', status: 'active' },
  { id: 20, name: 'Căn biệt thự đảo Ecopark Grand the Island', cat: 'biet-thu', type: 'Biệt Thự Đảo', loc: 'Ecopark, Hưng Yên', img: 'images/project_ecopark.png', badge: 'Biệt Thự Đảo', size: 'pm-tall', status: 'active' },
  { id: 21, name: 'Căn hộ khu Ngoại Giao Đoàn Hồ Tây', cat: 'can-ho', type: 'Căn Hộ Cao Cấp', loc: 'Tây Hồ, Hà Nội', img: 'images/project_amber.png', badge: 'Ngoại Giao Đoàn', size: 'pm-featured', status: 'active' }
];

const DEFAULT_ARTICLES = [
  { id: 1, title: 'Kinh nghiệm chọn nội thất cho căn hộ cao cấp tại Hà Nội', date: '2024-06-01', tag: 'Nội Thất', excerpt: 'Những lưu ý quan trọng khi lựa chọn và thi công nội thất cho căn hộ cao cấp...', img: 'images/project_kitchen.png' },
  { id: 2, title: 'Phong cách thiết kế Indochine trong không gian sống hiện đại', date: '2024-05-15', tag: 'Thiết Kế', excerpt: 'Phong cách Indochine là sự kết hợp hài hòa giữa vẻ đẹp truyền thống Đông Dương...', img: 'images/project_livingroom.png' },
  { id: 3, title: 'Vật liệu hoàn thiện xu hướng 2024: Đá, Gỗ Tự Nhiên và Kim Loại', date: '2024-04-20', tag: 'Vật Liệu', excerpt: 'Năm 2024 chứng kiến sự trở lại mạnh mẽ của các vật liệu tự nhiên trong thiết kế...', img: 'images/project_office.png' },
  { id: 4, title: 'Tối ưu chi phí thi công nội thất: Bí quyết từ chuyên gia HHG', date: '2024-03-10', tag: 'Tư Vấn', excerpt: 'Làm thế nào để có không gian nội thất cao cấp với chi phí hợp lý nhất...', img: 'images/project_mep.png' }
];

const DEFAULT_TESTIMONIALS = [
  { id: 1, name: 'Anh Nguyễn Quang Minh', role: 'Căn hộ Golden Park, Hà Nội', text: 'HHG đã hoàn thiện căn hộ của tôi vượt xa mong đợi. Đội ngũ chuyên nghiệp, đúng tiến độ và chất lượng hoàn hảo. Tôi sẽ tiếp tục tin tưởng HHG cho các dự án tiếp theo!', stars: 5 },
  { id: 2, name: 'Chị Trần Thị Hoa', role: 'Biệt thự Vinhomes Riverside', text: 'Sau 3 tháng thi công, tôi nhận được một không gian sống như mơ. HHG không chỉ là đơn vị thi công mà còn là đối tác tin cậy, lắng nghe và tư vấn tận tâm.', stars: 5 },
  { id: 3, name: 'Ông Lê Văn Hùng', role: 'Showroom Cigar, Hoàn Kiếm', text: 'Phòng trưng bày của tôi được khách hàng khen ngợi liên tục từ khi HHG hoàn thiện. Chuyên môn cao, gu thẩm mỹ tốt, đáng tin tưởng cho mọi dự án cao cấp.', stars: 5 }
];

const DEFAULT_COMPANY = {
  name: 'Công Ty Cổ Phần Hài Hòa Việt Nam',
  website: 'haihoavn.com',
  phone1: '0912263618',
  phone2: '0916868811',
  email: 'haihoagroup@gmail.com',
  facebook: 'https://facebook.com/haihoavn',
  address: 'Số 6 Ngõ 66 Cầu Giấy, Hà Nội',
  factory: 'Khu Công Nghiệp Phú Nghĩa, Chương Mỹ, Hà Nội',
  slogan: 'Uy tín – Sáng tạo – Tận tâm trong từng công trình',
  desc: 'HHG là đơn vị hàng đầu trong lĩnh vực thiết kế và thi công nội thất cao cấp tại Việt Nam với hơn 10 năm kinh nghiệm và 200+ công trình hoàn thành.'
};

const DEFAULT_HERO = {
  eyebrow: 'Thiết Kế & Thi Công Nội Thất Cao Cấp',
  title: 'KIẾN TẠO',
  accent: 'KHÔNG GIAN SỐNG',
  subtitle: 'Hơn 10 năm kinh nghiệm – 200+ công trình hoàn thành – Uy tín số 1 tại Hà Nội',
  btn1: 'Xem Công Trình',
  btn2: 'Nhận Báo Giá',
  urgencyText: '🔥 Ưu đãi tháng 6: Tư vấn thiết kế MIỄN PHÍ + Chiết khấu 5% cho hợp đồng ký trong tháng!',
  urgencyCta: 'Nhận Ưu Đãi Ngay',
  urgencyShow: true
};

const DEFAULT_STATS = {
  projects: 200, projectsLabel: 'Dự Án Hoàn Thành',
  years: 10, yearsLabel: 'Năm Kinh Nghiệm',
  clients: 98, clientsLabel: '% Khách Hàng Hài Lòng',
  team: 50, teamLabel: 'Chuyên Gia Lành Nghề'
};

// ── STATE ────────────────────────────────────────────
let projects = JSON.parse(localStorage.getItem('hhg_projects')) || DEFAULT_PROJECTS;
let articles = JSON.parse(localStorage.getItem('hhg_articles')) || DEFAULT_ARTICLES;
let testimonials = JSON.parse(localStorage.getItem('hhg_testimonials')) || DEFAULT_TESTIMONIALS;
let company = JSON.parse(localStorage.getItem('hhg_company')) || DEFAULT_COMPANY;
let hero = JSON.parse(localStorage.getItem('hhg_hero')) || DEFAULT_HERO;
let stats = JSON.parse(localStorage.getItem('hhg_stats')) || DEFAULT_STATS;

let editingProjectId = null;
let editingArticleId = null;
let editingTestimonialId = null;
let pendingDeleteFn = null;

// ── HELPERS ──────────────────────────────────────────
function save() {
  localStorage.setItem('hhg_projects', JSON.stringify(projects));
  localStorage.setItem('hhg_articles', JSON.stringify(articles));
  localStorage.setItem('hhg_testimonials', JSON.stringify(testimonials));
  localStorage.setItem('hhg_company', JSON.stringify(company));
  localStorage.setItem('hhg_hero', JSON.stringify(hero));
  localStorage.setItem('hhg_stats', JSON.stringify(stats));
}

function toast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'toast'; }, 3500);
}

function genId(arr) {
  return arr.length ? Math.max(...arr.map(i => i.id)) + 1 : 1;
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function catLabel(cat) {
  return { 'can-ho': 'Căn Hộ', 'biet-thu': 'Biệt Thự', 'van-phong': 'Văn Phòng', 'thuong-mai': 'Thương Mại' }[cat] || cat;
}

// ── SIDEBAR NAVIGATION ───────────────────────────────
function switchTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  const navEl = document.getElementById('nav-' + tabId);
  if (navEl) navEl.classList.add('active');
  document.getElementById('breadcrumbCurrent').textContent = navEl ? navEl.textContent.trim() : tabId;
  if (tabId === 'company') loadCompanyForm();
  if (tabId === 'hero') loadHeroForm();
  if (tabId === 'stats') loadStatsForm();
  if (tabId === 'services') renderServices();
}

document.querySelectorAll('.sb-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    switchTab(link.dataset.tab);
  });
});

// Sidebar toggle
document.getElementById('sidebarToggle').addEventListener('click', () => {
  const sb = document.getElementById('sidebar');
  const mc = document.querySelector('.main-content');
  sb.classList.toggle('collapsed');
  sb.classList.toggle('open');
  mc.classList.toggle('expanded');
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('hhg_admin_auth');
  window.location.replace('login.html');
});

// Global save
document.getElementById('globalSaveBtn').addEventListener('click', () => {
  save();
  toast('✅ Đã lưu tất cả và đồng bộ với trang web!', 'success');
});

// ── INIT UI ──────────────────────────────────────────
function initUI() {
  const user = sessionStorage.getItem('hhg_admin_user') || 'admin';
  const loginTime = sessionStorage.getItem('hhg_admin_login_time');
  document.getElementById('adminName').textContent = user;
  document.getElementById('welcomeName').textContent = user;
  if (loginTime) {
    const d = new Date(loginTime);
    document.getElementById('loginTime').textContent = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }
  updateOverviewCounts();
  renderProjectsTable();
  renderArticlesTable();
  renderTestimonialsGrid();
}

function updateOverviewCounts() {
  const activeProjects = projects.filter(p => p.status === 'active').length;
  document.getElementById('ov-projects').textContent = activeProjects;
  document.getElementById('ov-articles').textContent = articles.length;
  document.getElementById('ov-testimonials').textContent = testimonials.length;
  document.getElementById('badge-projects').textContent = projects.length;
  document.getElementById('badge-articles').textContent = articles.length;
  document.getElementById('badge-testimonials').textContent = testimonials.length;
}

// ── PROJECTS TABLE ───────────────────────────────────
function renderProjectsTable(filter = '') {
  const tbody = document.getElementById('projectsTbody');
  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase()) ||
    p.loc.toLowerCase().includes(filter.toLowerCase())
  );

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div>🔍</div><p>Không tìm thấy dự án nào</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="td-name">${p.name}</td>
      <td><span class="cat-badge">${catLabel(p.cat)}</span></td>
      <td>📍 ${p.loc}</td>
      <td><img src="../${p.img}" class="td-img" alt="" onerror="this.style.opacity=0.3" /></td>
      <td><span class="status-badge ${p.status}">${p.status === 'active' ? '✅ Hiển thị' : '🚫 Ẩn'}</span></td>
      <td>
        <div class="action-btns">
          <button class="act-btn toggle" onclick="toggleProjectStatus(${p.id})" title="${p.status === 'active' ? 'Ẩn' : 'Hiện'}">👁️</button>
          <button class="act-btn edit" onclick="editProject(${p.id})" title="Chỉnh sửa">✏️</button>
          <button class="act-btn del" onclick="deleteItem('project', ${p.id})" title="Xoá">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

document.getElementById('projectSearch').addEventListener('input', e => {
  renderProjectsTable(e.target.value);
});

document.getElementById('addProjectBtn').addEventListener('click', () => {
  editingProjectId = null;
  document.getElementById('projectModalTitle').textContent = 'Thêm Dự Án Mới';
  ['pm-id','pm-name','pm-type','pm-loc','pm-badge','pm-img-custom'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('pm-cat').value = 'can-ho';
  document.getElementById('pm-img').value = 'images/hero_interior.png';
  document.getElementById('pm-size').value = '';
  document.getElementById('pm-status').value = 'active';
  openModal('projectModal');
});

function editProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  editingProjectId = id;
  document.getElementById('projectModalTitle').textContent = 'Chỉnh Sửa Dự Án';
  document.getElementById('pm-id').value = id;
  document.getElementById('pm-name').value = p.name;
  document.getElementById('pm-cat').value = p.cat;
  document.getElementById('pm-type').value = p.type;
  document.getElementById('pm-loc').value = p.loc;
  document.getElementById('pm-badge').value = p.badge || '';
  document.getElementById('pm-img').value = p.img;
  document.getElementById('pm-img-custom').value = '';
  document.getElementById('pm-size').value = p.size || '';
  document.getElementById('pm-status').value = p.status;
  openModal('projectModal');
}

function toggleProjectStatus(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  p.status = p.status === 'active' ? 'hidden' : 'active';
  save();
  renderProjectsTable(document.getElementById('projectSearch').value);
  updateOverviewCounts();
  toast(`${p.status === 'active' ? '✅ Đã hiển thị' : '🚫 Đã ẩn'}: ${p.name}`);
}

document.getElementById('saveProjectBtn').addEventListener('click', () => {
  const name = document.getElementById('pm-name').value.trim();
  if (!name) { toast('⚠️ Vui lòng nhập tên dự án!', 'error'); return; }

  const customImg = document.getElementById('pm-img-custom').value.trim();
  const img = customImg || document.getElementById('pm-img').value;

  const data = {
    name,
    cat: document.getElementById('pm-cat').value,
    type: document.getElementById('pm-type').value.trim() || catLabel(document.getElementById('pm-cat').value),
    loc: document.getElementById('pm-loc').value.trim() || 'Hà Nội',
    badge: document.getElementById('pm-badge').value.trim(),
    img,
    size: document.getElementById('pm-size').value,
    status: document.getElementById('pm-status').value
  };

  if (editingProjectId) {
    const idx = projects.findIndex(p => p.id === editingProjectId);
    projects[idx] = { ...projects[idx], ...data };
    toast('✅ Đã cập nhật dự án!');
  } else {
    projects.push({ id: genId(projects), ...data });
    toast('✅ Đã thêm dự án mới!');
  }

  save();
  renderProjectsTable(document.getElementById('projectSearch').value);
  updateOverviewCounts();
  closeModal('projectModal');
});

// ── ARTICLES TABLE ───────────────────────────────────
function renderArticlesTable() {
  const tbody = document.getElementById('articlesTbody');
  if (!articles.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div>📰</div><p>Chưa có bài viết nào</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = articles.map((a, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="td-name">${a.title}</td>
      <td>${new Date(a.date).toLocaleDateString('vi-VN')}</td>
      <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-muted);font-size:0.8rem">${a.excerpt}</td>
      <td>
        <div class="action-btns">
          <button class="act-btn edit" onclick="editArticle(${a.id})" title="Chỉnh sửa">✏️</button>
          <button class="act-btn del" onclick="deleteItem('article', ${a.id})" title="Xoá">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

document.getElementById('addArticleBtn').addEventListener('click', () => {
  editingArticleId = null;
  document.getElementById('articleModalTitle').textContent = 'Thêm Bài Viết';
  ['am-id','am-title','am-tag','am-excerpt'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('am-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('am-img').value = 'images/project_office.png';
  openModal('articleModal');
});

function editArticle(id) {
  const a = articles.find(x => x.id === id);
  if (!a) return;
  editingArticleId = id;
  document.getElementById('articleModalTitle').textContent = 'Chỉnh Sửa Bài Viết';
  document.getElementById('am-id').value = id;
  document.getElementById('am-title').value = a.title;
  document.getElementById('am-date').value = a.date;
  document.getElementById('am-tag').value = a.tag;
  document.getElementById('am-excerpt').value = a.excerpt;
  document.getElementById('am-img').value = a.img;
  openModal('articleModal');
}

document.getElementById('saveArticleBtn').addEventListener('click', () => {
  const title = document.getElementById('am-title').value.trim();
  if (!title) { toast('⚠️ Vui lòng nhập tiêu đề!', 'error'); return; }

  const data = {
    title,
    date: document.getElementById('am-date').value,
    tag: document.getElementById('am-tag').value.trim(),
    excerpt: document.getElementById('am-excerpt').value.trim(),
    img: document.getElementById('am-img').value
  };

  if (editingArticleId) {
    const idx = articles.findIndex(a => a.id === editingArticleId);
    articles[idx] = { ...articles[idx], ...data };
    toast('✅ Đã cập nhật bài viết!');
  } else {
    articles.push({ id: genId(articles), ...data });
    toast('✅ Đã thêm bài viết mới!');
  }

  save();
  renderArticlesTable();
  updateOverviewCounts();
  closeModal('articleModal');
});

// ── TESTIMONIALS ─────────────────────────────────────
function renderTestimonialsGrid() {
  const grid = document.getElementById('testimonialsGrid');
  if (!testimonials.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div>💬</div><p>Chưa có đánh giá nào</p></div>`;
    return;
  }
  grid.innerHTML = testimonials.map(t => `
    <div class="tm-card">
      <div class="tm-card-stars">${'⭐'.repeat(t.stars)}</div>
      <div class="tm-card-text">"${t.text}"</div>
      <div class="tm-card-author">${t.name}</div>
      <div class="tm-card-role">${t.role}</div>
      <div class="tm-card-actions">
        <button class="act-btn edit" onclick="editTestimonial(${t.id})" title="Chỉnh sửa">✏️ Sửa</button>
        <button class="act-btn del" onclick="deleteItem('testimonial', ${t.id})" title="Xoá">🗑️ Xoá</button>
      </div>
    </div>
  `).join('');
}

document.getElementById('addTestimonialBtn').addEventListener('click', () => {
  editingTestimonialId = null;
  document.getElementById('testModalTitle').textContent = 'Thêm Đánh Giá';
  ['tm-id','tm-name','tm-role','tm-text'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('tm-stars').value = '5';
  openModal('testimonialModal');
});

function editTestimonial(id) {
  const t = testimonials.find(x => x.id === id);
  if (!t) return;
  editingTestimonialId = id;
  document.getElementById('testModalTitle').textContent = 'Chỉnh Sửa Đánh Giá';
  document.getElementById('tm-id').value = id;
  document.getElementById('tm-name').value = t.name;
  document.getElementById('tm-role').value = t.role;
  document.getElementById('tm-text').value = t.text;
  document.getElementById('tm-stars').value = t.stars;
  openModal('testimonialModal');
}

document.getElementById('saveTestimonialBtn').addEventListener('click', () => {
  const name = document.getElementById('tm-name').value.trim();
  const text = document.getElementById('tm-text').value.trim();
  if (!name || !text) { toast('⚠️ Vui lòng nhập đầy đủ thông tin!', 'error'); return; }

  const data = {
    name,
    role: document.getElementById('tm-role').value.trim(),
    text,
    stars: parseInt(document.getElementById('tm-stars').value)
  };

  if (editingTestimonialId) {
    const idx = testimonials.findIndex(t => t.id === editingTestimonialId);
    testimonials[idx] = { ...testimonials[idx], ...data };
    toast('✅ Đã cập nhật đánh giá!');
  } else {
    testimonials.push({ id: genId(testimonials), ...data });
    toast('✅ Đã thêm đánh giá mới!');
  }

  save();
  renderTestimonialsGrid();
  updateOverviewCounts();
  closeModal('testimonialModal');
});

// ── SERVICES EDITOR ──────────────────────────────────
const DEFAULT_SERVICES = [
  { id: 1, icon: '🏠', title: 'Thiết Kế & Thi Công Nội Thất', desc: 'Thiết kế và thi công nội thất cao cấp theo phong cách hiện đại, cổ điển, Indochine...', link: 'noi-that' },
  { id: 2, icon: '📋', title: 'Tư Vấn Quản Lý Dự Án', desc: 'Dịch vụ tư vấn và quản lý dự án xây dựng toàn diện, đảm bảo tiến độ và chất lượng.', link: 'quan-ly' },
  { id: 3, icon: '⚡', title: 'Thi Công Cơ Điện ME', desc: 'Thiết kế và thi công hệ thống cơ điện MEP (điện, nước, HVAC, PCCC) theo tiêu chuẩn cao nhất.', link: 'mep' },
  { id: 4, icon: '📈', title: 'Tư Vấn Đầu Tư', desc: 'Tư vấn đầu tư bất động sản, phân tích thị trường, định giá tài sản và lên kế hoạch đầu tư hiệu quả.', link: 'dau-tu' }
];

let services = JSON.parse(localStorage.getItem('hhg_services')) || DEFAULT_SERVICES;

function renderServices() {
  const editor = document.getElementById('servicesEditor');
  editor.innerHTML = services.map(s => `
    <div class="svc-edit-card">
      <h4>${s.icon} ${s.title}</h4>
      <div class="fg"><label>Tên Dịch Vụ</label><input type="text" value="${s.title}" onchange="updateService(${s.id}, 'title', this.value)" /></div>
      <div class="fg"><label>Mô Tả</label><textarea rows="3" onchange="updateService(${s.id}, 'desc', this.value)">${s.desc}</textarea></div>
    </div>
  `).join('');
}

function updateService(id, field, value) {
  const idx = services.findIndex(s => s.id === id);
  if (idx !== -1) { services[idx][field] = value; localStorage.setItem('hhg_services', JSON.stringify(services)); }
}

// ── COMPANY FORM ─────────────────────────────────────
function loadCompanyForm() {
  const c = company;
  document.getElementById('cmp-name').value = c.name;
  document.getElementById('cmp-website').value = c.website;
  document.getElementById('cmp-phone1').value = c.phone1;
  document.getElementById('cmp-phone2').value = c.phone2;
  document.getElementById('cmp-email').value = c.email;
  document.getElementById('cmp-facebook').value = c.facebook;
  document.getElementById('cmp-address').value = c.address;
  document.getElementById('cmp-factory').value = c.factory;
  document.getElementById('cmp-slogan').value = c.slogan;
  document.getElementById('cmp-desc').value = c.desc;
}

function saveCompany() {
  company = {
    name: document.getElementById('cmp-name').value,
    website: document.getElementById('cmp-website').value,
    phone1: document.getElementById('cmp-phone1').value,
    phone2: document.getElementById('cmp-phone2').value,
    email: document.getElementById('cmp-email').value,
    facebook: document.getElementById('cmp-facebook').value,
    address: document.getElementById('cmp-address').value,
    factory: document.getElementById('cmp-factory').value,
    slogan: document.getElementById('cmp-slogan').value,
    desc: document.getElementById('cmp-desc').value
  };
  save();
  toast('✅ Đã lưu thông tin công ty!');
}

// ── HERO FORM ────────────────────────────────────────
function loadHeroForm() {
  const h = hero;
  document.getElementById('hero-eyebrow').value = h.eyebrow;
  document.getElementById('hero-title').value = h.title;
  document.getElementById('hero-accent').value = h.accent;
  document.getElementById('hero-subtitle').value = h.subtitle;
  document.getElementById('hero-btn1').value = h.btn1;
  document.getElementById('hero-btn2').value = h.btn2;
  document.getElementById('urgency-text').value = h.urgencyText;
  document.getElementById('urgency-cta').value = h.urgencyCta;
  document.getElementById('urgency-show').checked = h.urgencyShow;
}

function saveHero() {
  hero = {
    eyebrow: document.getElementById('hero-eyebrow').value,
    title: document.getElementById('hero-title').value,
    accent: document.getElementById('hero-accent').value,
    subtitle: document.getElementById('hero-subtitle').value,
    btn1: document.getElementById('hero-btn1').value,
    btn2: document.getElementById('hero-btn2').value,
    urgencyText: document.getElementById('urgency-text').value,
    urgencyCta: document.getElementById('urgency-cta').value,
    urgencyShow: document.getElementById('urgency-show').checked
  };
  save();
  toast('✅ Đã lưu cài đặt Hero & Banner!');
}

// ── STATS FORM ───────────────────────────────────────
function loadStatsForm() {
  document.getElementById('stat-projects').value = stats.projects;
  document.getElementById('stat-projects-label').value = stats.projectsLabel;
  document.getElementById('stat-years').value = stats.years;
  document.getElementById('stat-years-label').value = stats.yearsLabel;
  document.getElementById('stat-clients').value = stats.clients;
  document.getElementById('stat-clients-label').value = stats.clientsLabel;
  document.getElementById('stat-team').value = stats.team;
  document.getElementById('stat-team-label').value = stats.teamLabel;
}

function saveStats() {
  stats = {
    projects: +document.getElementById('stat-projects').value,
    projectsLabel: document.getElementById('stat-projects-label').value,
    years: +document.getElementById('stat-years').value,
    yearsLabel: document.getElementById('stat-years-label').value,
    clients: +document.getElementById('stat-clients').value,
    clientsLabel: document.getElementById('stat-clients-label').value,
    team: +document.getElementById('stat-team').value,
    teamLabel: document.getElementById('stat-team-label').value
  };
  save();
  toast('✅ Đã lưu số liệu thống kê!');
}

// ── DELETE ───────────────────────────────────────────
function deleteItem(type, id) {
  const names = {
    project: projects.find(p => p.id === id)?.name,
    article: articles.find(a => a.id === id)?.title,
    testimonial: testimonials.find(t => t.id === id)?.name
  };
  document.getElementById('confirmMsg').textContent =
    `Bạn có chắc muốn xoá "${names[type]}"? Hành động này không thể hoàn tác!`;
  pendingDeleteFn = () => {
    if (type === 'project') { projects = projects.filter(p => p.id !== id); renderProjectsTable(); }
    if (type === 'article') { articles = articles.filter(a => a.id !== id); renderArticlesTable(); }
    if (type === 'testimonial') { testimonials = testimonials.filter(t => t.id !== id); renderTestimonialsGrid(); }
    save();
    updateOverviewCounts();
    toast(`🗑️ Đã xoá thành công!`, 'success');
    closeModal('confirmModal');
  };
  openModal('confirmModal');
}

document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
  if (pendingDeleteFn) { pendingDeleteFn(); pendingDeleteFn = null; }
});

// ── RESET ────────────────────────────────────────────
function resetAllData() {
  if (!confirm('⚠️ Khôi phục toàn bộ dữ liệu gốc? Tất cả thay đổi sẽ bị mất!')) return;
  projects = [...DEFAULT_PROJECTS];
  articles = [...DEFAULT_ARTICLES];
  testimonials = [...DEFAULT_TESTIMONIALS];
  company = { ...DEFAULT_COMPANY };
  hero = { ...DEFAULT_HERO };
  stats = { ...DEFAULT_STATS };
  save();
  renderProjectsTable();
  renderArticlesTable();
  renderTestimonialsGrid();
  updateOverviewCounts();
  toast('✅ Đã khôi phục dữ liệu gốc!');
}

// ── CLOSE MODAL ON OVERLAY CLICK ────────────────────
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ── INIT ─────────────────────────────────────────────
initUI();
