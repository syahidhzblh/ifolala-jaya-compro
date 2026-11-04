/**
 * ============================================================================
 * IFOLALA JAYA — INTERACTIVE SIDEBAR ADMIN STUDIO (CLIENT LOGIC)
 * ============================================================================
 * Fitur Interaktif:
 * 1. Sidebar Navigation dengan Live Counter Badges & Mobile Drawer
 * 2. Master-Detail Studio untuk Layanan (6 Layanan) & Portofolio Proyek
 * 3. Interactive Tag Chips Input (Material Layanan & Wilayah Cakupan)
 * 4. Expandable Accordion Editor untuk FAQ
 * 5. Floating Unsaved Changes Action Bar + Keyboard Shortcut (Ctrl+S)
 */

const SERVICE_KEYS = ['canopy', 'kusen', 'partisi', 'balkon', 'railing', 'pagar'];
const SERVICE_DEFAULT_NAMES = {
  canopy: 'Canopy Carport & Teras',
  kusen: 'Kusen Aluminium',
  partisi: 'Partisi & Pintu Aluminium',
  balkon: 'Balkon Minimalis & Kaca',
  railing: 'Railing Tangga Custom',
  pagar: 'Pagar & Gerbang Rumah'
};

let cmsState = null;
let savedSnapshot = null;
let csrfToken = '';
let isServerMode = true;
let isDirty = false;

// UI Interactive Selection States
let activeServiceKey = 'canopy';
let activeProjectIndex = 0;
let activeFaqIndex = 0;
let activeLibFilter = 'all';
let libSearchQuery = '';

let pickerState = {
  mode: 'single',
  selected: [],
  onApply: null
};

// --- Security & Path Helpers ---
function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveImgUrl(relPath) {
  const clean = String(relPath || '').trim();
  if (!clean) return '';
  if (location.protocol === 'file:') {
    return `../${encodeURI(clean)}`;
  }
  return `/${encodeURI(clean.replace(/^\/+/, ''))}`;
}

function showToast(msg, isError = false) {
  const el = document.getElementById('cms-toast');
  if (!el) return;
  el.textContent = msg;
  el.style.backgroundColor = isError ? '#ef4444' : '#25d366';
  el.style.color = isError ? '#ffffff' : '#051b0d';
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

function markDirty() {
  isDirty = true;
  const pill = document.getElementById('cms-status-pill');
  if (pill) {
    pill.textContent = 'Belum Disimpan';
    pill.classList.add('dirty');
  }
  document.getElementById('sidebar-status-dot')?.classList.add('dirty');
  document.getElementById('unsaved-bar')?.classList.add('visible');

  try {
    localStorage.setItem('ifolala_image_config_override', JSON.stringify(cmsState));
  } catch (e) { }

  updateStatusBar();
}

function markClean() {
  isDirty = false;
  savedSnapshot = JSON.parse(JSON.stringify(cmsState));
  const pill = document.getElementById('cms-status-pill');
  if (pill) {
    pill.textContent = 'Tersinkronisasi';
    pill.classList.remove('dirty');
  }
  document.getElementById('sidebar-status-dot')?.classList.remove('dirty');
  document.getElementById('unsaved-bar')?.classList.remove('visible');

  try {
    localStorage.removeItem('ifolala_image_config_override');
  } catch (e) { }

  updateStatusBar();
}

// ============================================================================
// 1. BOOTSTRAP & AUTHENTICATION
// ============================================================================

async function bootCms() {
  if (location.protocol === 'file:') {
    isServerMode = false;
    cmsState = JSON.parse(JSON.stringify(window.IFOLALA_IMAGES || window.IFOLALA_IMAGES_DEFAULT));
    savedSnapshot = JSON.parse(JSON.stringify(cmsState));
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('cms-app').style.display = 'grid';
    document.getElementById('cms-mode-note').textContent = 'Mode File Lokal (Offline)';
    renderAllPanels();
    return;
  }

  try {
    const meRes = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const meData = await meRes.json();

    if (meData.authenticated) {
      csrfToken = meData.csrfToken;
      const secUser = document.getElementById('sec-username');
      if (secUser) secUser.value = meData.username || 'admin';
      await loadServerContent();
      showCmsApp();
    } else {
      showLoginScreen();
    }
  } catch (err) {
    isServerMode = false;
    cmsState = JSON.parse(JSON.stringify(window.IFOLALA_IMAGES || window.IFOLALA_IMAGES_DEFAULT));
    savedSnapshot = JSON.parse(JSON.stringify(cmsState));
    showCmsApp();
  }
}

async function loadServerContent() {
  const res = await fetch('/api/content', { cache: 'no-store' });
  cmsState = await res.json();
  savedSnapshot = JSON.parse(JSON.stringify(cmsState));
}

function showLoginScreen() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('cms-app').style.display = 'none';
}

function showCmsApp() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('cms-app').style.display = 'grid';
  renderAllPanels();
}

// Login Handler
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errBox = document.getElementById('login-error-box');
  const submitBtn = document.getElementById('login-submit-btn');
  errBox.style.display = 'none';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memverifikasi...';

  try {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();

    if (!res.ok) {
      errBox.textContent = data.error || 'Login gagal.';
      errBox.style.display = 'block';
      return;
    }

    csrfToken = data.csrfToken;
    document.getElementById('sec-username').value = data.username || 'admin';
    document.getElementById('login-password').value = '';
    await loadServerContent();
    showCmsApp();
    showToast(`Selamat datang di Studio CMS, ${data.username}!`);
  } catch (err) {
    errBox.textContent = 'Gagal menghubungi server CMS.';
    errBox.style.display = 'block';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Masuk ke Studio CMS';
  }
});

// Logout Handler
document.getElementById('btn-logout')?.addEventListener('click', async () => {
  if (isServerMode) {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  }
  csrfToken = '';
  showLoginScreen();
});

// Save & Discard Handlers + Ctrl+S Shortcut
document.getElementById('btn-save-cms')?.addEventListener('click', () => {
  saveCmsToServer();
});

document.getElementById('btn-discard-changes')?.addEventListener('click', () => {
  if (!savedSnapshot) return;
  cmsState = JSON.parse(JSON.stringify(savedSnapshot));
  markClean();
  renderAllPanels();
  showToast('Perubahan dibatalkan, kembali ke data terakhir.');
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    saveCmsToServer();
  }
});

async function saveCmsToServer() {
  if (!isServerMode) {
    downloadJsonBackup();
    return;
  }

  const btn = document.getElementById('btn-save-cms');
  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken
      },
      credentials: 'same-origin',
      body: JSON.stringify(cmsState)
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Gagal menyimpan perubahan.', true);
      if (res.status === 401) showLoginScreen();
      return;
    }
    cmsState.lastUpdated = data.lastUpdated;
    markClean();
    renderOverviewPanel();
    showToast('Seluruh perubahan berhasil disimpan ke Server!');
  } catch (err) {
    showToast('Gagal menyimpan ke server: ' + err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = origText;
  }
}

// ============================================================================
// 2. SIDEBAR NAVIGATION & LIVE COUNTERS
// ============================================================================

window.switchToTab = function (tabId) {
  const targetBtn = document.querySelector(`.sidebar-link[data-tab="${tabId}"]`);
  if (targetBtn) targetBtn.click();
};

function setMobileSidebar(open) {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (open) {
    sidebar?.classList.add('open');
    backdrop?.classList.add('active');
    document.body.classList.add('sidebar-locked');
  } else {
    sidebar?.classList.remove('open');
    backdrop?.classList.remove('active');
    document.body.classList.remove('sidebar-locked');
  }
}

document.querySelectorAll('.sidebar-link[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-link').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.cms-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const tabId = btn.getAttribute('data-tab');
    const title = btn.getAttribute('data-title') || btn.textContent.trim();

    document.getElementById(tabId)?.classList.add('active');
    const breadcrumbEl = document.getElementById('topbar-current-title');
    if (breadcrumbEl) breadcrumbEl.textContent = title;

    // Close mobile sidebar if open
    setMobileSidebar(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
  const isOpen = document.getElementById('app-sidebar')?.classList.contains('open');
  setMobileSidebar(!isOpen);
});

document.getElementById('sidebar-close-btn')?.addEventListener('click', () => {
  setMobileSidebar(false);
});

document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
  setMobileSidebar(false);
});

function computeUsageMap() {
  const map = new Map();
  const add = (src, label) => {
    if (!src) return;
    if (!map.has(src)) map.set(src, []);
    const arr = map.get(src);
    if (!arr.includes(label)) arr.push(label);
  };

  if (cmsState.site?.hero?.src) add(cmsState.site.hero.src, 'Hero Utama');
  if (cmsState.site?.workshop?.src) add(cmsState.site.workshop.src, 'Foto Bengkel');

  SERVICE_KEYS.forEach(k => {
    const svc = cmsState.services?.[k];
    if (!svc) return;
    const title = svc.title || SERVICE_DEFAULT_NAMES[k];
    if (svc.cover) add(svc.cover, `Sampul: ${title}`);
    (svc.gallery || []).forEach(g => add(g, `Galeri: ${title}`));
  });

  (cmsState.projects || []).forEach(p => {
    if (p.image) add(p.image, `Sampul: ${p.title}`);
    (p.gallery || []).forEach(g => add(g, `Proyek: ${p.title}`));
  });

  return map;
}

function updateStatusBar() {
  if (!cmsState) return;
  const usageMap = computeUsageMap();
  const totalMedia = (cmsState.library || []).length;
  let usedMedia = 0;
  (cmsState.library || []).forEach(m => {
    if ((usageMap.get(m.src) || []).length > 0) usedMedia++;
  });
  const unusedMedia = totalMedia - usedMedia;

  const svcCount = Object.keys(cmsState.services || {}).length;
  const projCount = (cmsState.projects || []).length;
  const faqCount = (cmsState.faqs || []).length;

  // Top KPI Strip
  const elUsed = document.getElementById('stat-media-used');
  const elTotal = document.getElementById('stat-media-total');
  const elUnused = document.getElementById('stat-media-unused');
  const elProj = document.getElementById('stat-projects-count');
  const elSvc = document.getElementById('stat-services-count');
  const elWa = document.getElementById('stat-wa-display');
  const elUpdated = document.getElementById('stat-last-updated');

  if (elUsed) elUsed.textContent = usedMedia;
  if (elTotal) elTotal.textContent = totalMedia;
  if (elUnused) elUnused.textContent = unusedMedia;
  if (elProj) elProj.textContent = projCount;
  if (elSvc) elSvc.textContent = svcCount;
  if (elWa) elWa.textContent = cmsState.contact?.phoneDisplay || cmsState.contact?.waNumber || '-';
  if (elUpdated) elUpdated.textContent = cmsState.lastUpdated || '-';

  // Sidebar Live Badges
  const navSvc = document.getElementById('nav-count-services');
  const navProj = document.getElementById('nav-count-projects');
  const navMedia = document.getElementById('nav-count-media');
  const navFaqs = document.getElementById('nav-count-faqs');

  if (navSvc) navSvc.textContent = svcCount;
  if (navProj) navProj.textContent = projCount;
  if (navMedia) navMedia.textContent = totalMedia;
  if (navFaqs) navFaqs.textContent = faqCount;
}

// ============================================================================
// 3. PANEL 0: OVERVIEW & UNUSED PHOTOS STRIP
// ============================================================================

function renderOverviewPanel() {
  updateStatusBar();
  const strip = document.getElementById('overview-unused-strip');
  if (!strip || !cmsState) return;

  const usageMap = computeUsageMap();
  const unusedList = (cmsState.library || []).filter(item => !(usageMap.get(item.src)?.length));

  const findingEl = document.getElementById('overview-finding-line');
  if (findingEl) {
    findingEl.textContent = unusedList.length > 0
      ? `Terdapat ${unusedList.length} foto dokumentasi WhatsApp di folder images/ yang belum dipasang ke galeri Layanan atau Portofolio.`
      : `Seluruh ${cmsState.library?.length || 0} foto di pustaka sudah terhubung ke Layanan atau Portofolio.`;
  }

  if (unusedList.length === 0) {
    strip.innerHTML = `<div style="grid-column: 1 / -1; color: var(--ink-muted); font-size: 13px; padding: 12px 0;">Semua foto di pustaka sudah digunakan di website.</div>`;
    return;
  }

  strip.innerHTML = unusedList.slice(0, 12).map(item => `
    <div class="gallery-thumb" style="height: 88px; cursor: pointer;"
      title="Klik untuk memperbesar & pasang: ${escapeHtml(item.label)}"
      onclick="openLightbox('${escapeHtml(item.src)}', '${escapeHtml(item.label)}')">
      <img src="${resolveImgUrl(item.src)}" alt="${escapeHtml(item.label)}" loading="lazy">
      <span class="gallery-thumb-num">${escapeHtml(item.label.slice(-10))}</span>
    </div>
  `).join('');
}

// ============================================================================
// 4. PANEL 1: INTERACTIVE SERVICES STUDIO (MASTER-DETAIL)
// ============================================================================

function renderServicesPanel() {
  const selectorStrip = document.getElementById('service-selector-strip');
  const studioContainer = document.getElementById('active-service-studio');
  if (!selectorStrip || !studioContainer || !cmsState.services) return;

  if (!cmsState.services[activeServiceKey]) {
    activeServiceKey = SERVICE_KEYS[0];
  }

  // 4.1 Render Top 6-Service Selector Cards
  selectorStrip.innerHTML = SERVICE_KEYS.map(key => {
    const svc = cmsState.services[key] || {};
    const galCount = Array.isArray(svc.gallery) ? svc.gallery.length : 1;
    const isActive = key === activeServiceKey;
    return `
      <button type="button" class="service-tab-card ${isActive ? 'active' : ''}" onclick="selectActiveService('${key}')">
        <img class="service-tab-thumb" src="${resolveImgUrl(svc.cover)}" alt="">
        <div class="service-tab-info">
          <div class="service-tab-name">${escapeHtml(svc.title || SERVICE_DEFAULT_NAMES[key])}</div>
          <div class="service-tab-meta">${galCount} foto galeri</div>
        </div>
      </button>
    `;
  }).join('');

  // 4.2 Render Focused Split Studio for Active Service
  const key = activeServiceKey;
  const svc = cmsState.services[key] || {};
  const gallery = Array.isArray(svc.gallery) && svc.gallery.length ? svc.gallery : [svc.cover];
  const tags = Array.isArray(svc.tags) ? svc.tags : [];
  const specs = Array.isArray(svc.specs) ? svc.specs : [];

  studioContainer.innerHTML = `
    <div class="studio-split">
      <!-- Left Column: Content, Tags & Specs -->
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Informasi Layanan — ${escapeHtml(svc.title)}</div>
            <div class="cms-card-sub">ID: <code>${escapeHtml(key)}</code></div>
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label>Judul Layanan</label>
            <input type="text" value="${escapeHtml(svc.title)}" oninput="updateServiceField('${key}', 'title', this.value)">
          </div>
          <div class="field">
            <label>Kategori</label>
            <input type="text" value="${escapeHtml(svc.badge)}" oninput="updateServiceField('${key}', 'badge', this.value)">
          </div>
        </div>

        <div class="field">
          <label>Deskripsi Singkat (Kartu Beranda)</label>
          <textarea rows="2" oninput="updateServiceField('${key}', 'shortDesc', this.value)">${escapeHtml(svc.shortDesc || '')}</textarea>
        </div>

        <div class="field">
          <label>Deskripsi Lengkap (Pop-up Modal)</label>
          <textarea rows="3" oninput="updateServiceField('${key}', 'desc', this.value)">${escapeHtml(svc.desc || '')}</textarea>
        </div>

        <!-- Interactive Tag Chips -->
        <div class="field">
          <label>Material Pilihan (Tekan Enter untuk menambah)</label>
          <div class="chips-box">
            ${tags.map((t, tIdx) => `
              <span class="tag-chip">
                <span>${escapeHtml(t)}</span>
                <button type="button" title="Hapus tag" onclick="removeServiceTagChip('${key}', ${tIdx})">&times;</button>
              </span>
            `).join('')}
            <input type="text" class="chip-add-input" placeholder="+ Tambah material (Enter)..."
              onkeydown="handleAddServiceTagChip(event, '${key}')">
          </div>
        </div>

        <!-- Specs Table Editor -->
        <div class="specs-editor">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:12px; font-weight:600; color:var(--ink-secondary);">Spesifikasi Teknis (${specs.length})</span>
            <button type="button" class="btn btn-sm" onclick="addServiceSpec('${key}')">+ Tambah Baris</button>
          </div>
          ${specs.map((sp, sIdx) => `
            <div class="spec-edit-row">
              <input type="text" placeholder="Label (mis: Atap)" value="${escapeHtml(sp.label)}" oninput="updateServiceSpec('${key}', ${sIdx}, 'label', this.value)">
              <input type="text" placeholder="Nilai spesifikasi" value="${escapeHtml(sp.val)}" oninput="updateServiceSpec('${key}', ${sIdx}, 'val', this.value)">
              <button type="button" class="mini-btn" title="Hapus baris" onclick="removeServiceSpec('${key}', ${sIdx})">&times;</button>
            </div>
          `).join('')}
        </div>

        <div class="field">
          <label>Pesan WhatsApp Default</label>
          <textarea rows="2" oninput="updateServiceField('${key}', 'waMessage', this.value)">${escapeHtml(svc.waMessage || '')}</textarea>
        </div>
      </div>

      <!-- Right Column: Visual Cover & Multi-Photo Gallery Studio -->
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Galeri Dokumentasi</div>
            <div class="cms-card-sub">Foto sampul dan daftar slide foto</div>
          </div>
          <button type="button" class="btn btn-sm" onclick="pickServiceCover('${key}')">
            Ganti Sampul
          </button>
        </div>

        <div class="cover-box" style="height: 240px;">
          <img src="${resolveImgUrl(svc.cover)}" alt="${escapeHtml(svc.title)}">
          <div class="cover-caption">Sampul Aktif: ${escapeHtml(svc.cover)}</div>
        </div>

        <div class="gallery-editor">
          <div class="gallery-editor-head">
            <span>Galeri Slide Pop-up (${gallery.length} Foto)</span>
            <button type="button" class="btn btn-sm btn-primary" onclick="pickServiceGallery('${key}')">
              + Pilih / Tambah Foto Galeri
            </button>
          </div>
          <div class="gallery-strip">
            ${gallery.map((imgSrc, gIdx) => `
              <div class="gallery-thumb" title="${escapeHtml(imgSrc)}">
                <img src="${resolveImgUrl(imgSrc)}" alt="" loading="lazy">
                <span class="gallery-thumb-num">#${gIdx + 1}</span>
                <div class="gallery-thumb-actions">
                  ${gIdx > 0 ? `<button type="button" class="mini-btn" title="Geser Kiri" onclick="moveServiceGallery('${key}', ${gIdx}, -1)">&larr;</button>` : ''}
                  ${gIdx < gallery.length - 1 ? `<button type="button" class="mini-btn" title="Geser Kanan" onclick="moveServiceGallery('${key}', ${gIdx}, 1)">&rarr;</button>` : ''}
                  <button type="button" class="mini-btn" title="Jadikan Sampul Kartu" onclick="setServiceCover('${key}', '${escapeHtml(imgSrc)}')">&starf;</button>
                  ${gallery.length > 1 ? `<button type="button" class="mini-btn" title="Hapus dari Galeri" onclick="removeServiceGallery('${key}', ${gIdx})">&times;</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

window.selectActiveService = function (key) {
  activeServiceKey = key;
  renderServicesPanel();
};

window.updateServiceField = function (key, field, value) {
  cmsState.services[key][field] = value;
  markDirty();
  if (field === 'title') {
    const activeTabName = document.querySelector(`.service-tab-card.active .service-tab-name`);
    if (activeTabName) activeTabName.textContent = value;
  }
};

window.handleAddServiceTagChip = function (e, key) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const val = e.target.value.replace(/,/g, '').trim();
    if (!val) return;
    if (!Array.isArray(cmsState.services[key].tags)) cmsState.services[key].tags = [];
    if (!cmsState.services[key].tags.includes(val)) {
      cmsState.services[key].tags.push(val);
      markDirty();
      renderServicesPanel();
    } else {
      e.target.value = '';
    }
  }
};

window.removeServiceTagChip = function (key, idx) {
  cmsState.services[key].tags.splice(idx, 1);
  markDirty();
  renderServicesPanel();
};

window.updateServiceSpec = function (key, idx, field, val) {
  cmsState.services[key].specs[idx][field] = val;
  markDirty();
};

window.addServiceSpec = function (key) {
  if (!Array.isArray(cmsState.services[key].specs)) cmsState.services[key].specs = [];
  cmsState.services[key].specs.push({ label: 'Spesifikasi Baru', val: 'Detail spesifikasi' });
  markDirty();
  renderServicesPanel();
};

window.removeServiceSpec = function (key, idx) {
  cmsState.services[key].specs.splice(idx, 1);
  markDirty();
  renderServicesPanel();
};

window.pickServiceCover = function (key) {
  const svc = cmsState.services[key];
  openPhotoPicker({
    mode: 'single',
    title: `Pilih Foto Sampul — ${svc.title}`,
    selected: [svc.cover],
    onApply: (arr) => {
      if (!arr.length) return;
      svc.cover = arr[0];
      if (!svc.gallery.includes(svc.cover)) svc.gallery.unshift(svc.cover);
      markDirty();
      renderServicesPanel();
    }
  });
};

window.pickServiceGallery = function (key) {
  const svc = cmsState.services[key];
  openPhotoPicker({
    mode: 'multiple',
    title: `Pilih Galeri Foto — ${svc.title}`,
    selected: [...(svc.gallery || [svc.cover])],
    onApply: (arr) => {
      if (!arr.length) return;
      svc.gallery = arr;
      if (!arr.includes(svc.cover)) svc.cover = arr[0];
      markDirty();
      renderServicesPanel();
    }
  });
};

window.moveServiceGallery = function (key, idx, dir) {
  const g = cmsState.services[key].gallery;
  const target = idx + dir;
  if (target < 0 || target >= g.length) return;
  [g[idx], g[target]] = [g[target], g[idx]];
  markDirty();
  renderServicesPanel();
};

window.setServiceCover = function (key, src) {
  cmsState.services[key].cover = src;
  markDirty();
  renderServicesPanel();
  showToast('Foto sampul layanan diperbarui!');
};

window.removeServiceGallery = function (key, idx) {
  const svc = cmsState.services[key];
  if (svc.gallery.length <= 1) return;
  svc.gallery.splice(idx, 1);
  if (!svc.gallery.includes(svc.cover)) svc.cover = svc.gallery[0];
  markDirty();
  renderServicesPanel();
};

// ============================================================================
// 5. PANEL 2: INTERACTIVE PORTFOLIO STUDIO (CARDS GRID + SPLIT EDITOR)
// ============================================================================

function renderPortfolioPanel() {
  const cardsGrid = document.getElementById('portfolio-cards-grid');
  const studioContainer = document.getElementById('active-project-studio');
  if (!cardsGrid || !studioContainer) return;

  const projects = cmsState.projects || [];
  if (activeProjectIndex >= projects.length) {
    activeProjectIndex = Math.max(0, projects.length - 1);
  }

  // 5.1 Render Visual Project Summary Cards
  cardsGrid.innerHTML = projects.map((proj, idx) => {
    const galCount = Array.isArray(proj.gallery) ? proj.gallery.length : 1;
    const isActive = idx === activeProjectIndex;
    return `
      <div class="proj-summary-card ${isActive ? 'active' : ''}" onclick="selectActiveProject(${idx})">
        <div class="proj-summary-media">
          <img src="${resolveImgUrl(proj.image)}" alt="${escapeHtml(proj.title)}" loading="lazy">
          <div class="proj-summary-badges">
            <span class="pill-tag">${escapeHtml(proj.categoryLabel || proj.category)}</span>
            <span class="pill-tag">${galCount} Foto</span>
          </div>
        </div>
        <div class="proj-summary-body">
          <div class="proj-summary-title">#${idx + 1} — ${escapeHtml(proj.title)}</div>
          <div class="proj-summary-loc">${escapeHtml(proj.location)}</div>
          <div class="proj-summary-desc">${escapeHtml(proj.shortDesc || '')}</div>
        </div>
        <div class="proj-summary-foot" onclick="event.stopPropagation();">
          <span style="font-size:11.5px; color:var(--ink-muted);">Filter: <code>${escapeHtml(proj.category)}</code></span>
          <div style="display:flex; gap:4px;">
            ${idx > 0 ? `<button type="button" class="mini-btn" title="Geser Kiri" onclick="moveProjectOrder(${idx}, -1)">&larr;</button>` : ''}
            ${idx < projects.length - 1 ? `<button type="button" class="mini-btn" title="Geser Kanan" onclick="moveProjectOrder(${idx}, 1)">&rarr;</button>` : ''}
            <button type="button" class="btn btn-sm" onclick="selectActiveProject(${idx}, true)">Edit Detail</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // 5.2 Render Focused Project Editor for Active Project
  const proj = projects[activeProjectIndex];
  if (!proj) {
    studioContainer.innerHTML = '';
    return;
  }

  const pIdx = activeProjectIndex;
  const gallery = Array.isArray(proj.gallery) && proj.gallery.length ? proj.gallery : [proj.image];
  const specs = Array.isArray(proj.specs) ? proj.specs : [];

  studioContainer.innerHTML = `
    <div class="studio-split">
      <!-- Left: Project Info & Specs -->
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Detail Proyek — ${escapeHtml(proj.title)}</div>
            <div class="cms-card-sub">Informasi lokasi, kategori, dan deskripsi</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" onclick="deleteProject(${pIdx})">
            Hapus Proyek
          </button>
        </div>

        <div class="form-row">
          <div class="field">
            <label>Nama Proyek</label>
            <input type="text" value="${escapeHtml(proj.title)}" oninput="updateProjectField(${pIdx}, 'title', this.value)">
          </div>
          <div class="field">
            <label>Lokasi Proyek</label>
            <input type="text" value="${escapeHtml(proj.location)}" oninput="updateProjectField(${pIdx}, 'location', this.value)">
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label>Kategori Tab</label>
            <select onchange="updateProjectField(${pIdx}, 'category', this.value)">
              ${['canopy', 'pagar', 'aluminium', 'railing', 'institusi', 'perumahan'].map(cat => `
                <option value="${cat}" ${proj.category === cat ? 'selected' : ''}>${cat.toUpperCase()}</option>
              `).join('')}
            </select>
          </div>
          <div class="field">
            <label>Label Badge Kartu</label>
            <input type="text" value="${escapeHtml(proj.categoryLabel)}" oninput="updateProjectField(${pIdx}, 'categoryLabel', this.value)">
          </div>
        </div>

        <div class="field">
          <label>Ringkasan Singkat (Grid Portofolio)</label>
          <textarea rows="2" oninput="updateProjectField(${pIdx}, 'shortDesc', this.value)">${escapeHtml(proj.shortDesc || '')}</textarea>
        </div>

        <div class="field">
          <label>Deskripsi Lengkap (Pop-up Modal)</label>
          <textarea rows="3" oninput="updateProjectField(${pIdx}, 'fullDesc', this.value)">${escapeHtml(proj.fullDesc || '')}</textarea>
        </div>

        <!-- Specs Table -->
        <div class="specs-editor">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:12px; font-weight:600; color:var(--ink-secondary);">Spesifikasi Proyek (${specs.length})</span>
            <button type="button" class="btn btn-sm" onclick="addProjectSpec(${pIdx})">+ Tambah Baris</button>
          </div>
          ${specs.map((sp, sIdx) => `
            <div class="spec-edit-row">
              <input type="text" placeholder="Label" value="${escapeHtml(sp.label)}" oninput="updateProjectSpec(${pIdx}, ${sIdx}, 'label', this.value)">
              <input type="text" placeholder="Nilai" value="${escapeHtml(sp.val)}" oninput="updateProjectSpec(${pIdx}, ${sIdx}, 'val', this.value)">
              <button type="button" class="mini-btn" onclick="removeProjectSpec(${pIdx}, ${sIdx})">&times;</button>
            </div>
          `).join('')}
        </div>

        <div class="field">
          <label>Pesan WhatsApp Default</label>
          <textarea rows="2" oninput="updateProjectField(${pIdx}, 'waMessage', this.value)">${escapeHtml(proj.waMessage || '')}</textarea>
        </div>
      </div>

      <!-- Right: Project Cover & Multi-Photo Gallery Studio -->
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Galeri Dokumentasi</div>
            <div class="cms-card-sub">${gallery.length} foto terpasang</div>
          </div>
          <button type="button" class="btn btn-sm" onclick="pickProjectCover(${pIdx})">
            Ganti Sampul
          </button>
        </div>

        <div class="cover-box" style="height: 240px;">
          <img src="${resolveImgUrl(proj.image)}" alt="${escapeHtml(proj.title)}">
          <div class="cover-caption">Sampul: ${escapeHtml(proj.image)}</div>
        </div>

        <div class="gallery-editor">
          <div class="gallery-editor-head">
            <span>Galeri Slide Proyek (${gallery.length} Foto)</span>
            <button type="button" class="btn btn-sm btn-primary" onclick="pickProjectGallery(${pIdx})">
              + Pilih / Tambah Foto Proyek
            </button>
          </div>
          <div class="gallery-strip">
            ${gallery.map((imgSrc, gIdx) => `
              <div class="gallery-thumb" title="${escapeHtml(imgSrc)}">
                <img src="${resolveImgUrl(imgSrc)}" alt="" loading="lazy">
                <span class="gallery-thumb-num">#${gIdx + 1}</span>
                <div class="gallery-thumb-actions">
                  ${gIdx > 0 ? `<button type="button" class="mini-btn" onclick="moveProjectGallery(${pIdx}, ${gIdx}, -1)">&larr;</button>` : ''}
                  ${gIdx < gallery.length - 1 ? `<button type="button" class="mini-btn" onclick="moveProjectGallery(${pIdx}, ${gIdx}, 1)">&rarr;</button>` : ''}
                  <button type="button" class="mini-btn" title="Jadikan Sampul" onclick="setProjectCover(${pIdx}, '${escapeHtml(imgSrc)}')">&starf;</button>
                  ${gallery.length > 1 ? `<button type="button" class="mini-btn" onclick="removeProjectGallery(${pIdx}, ${gIdx})">&times;</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

window.selectActiveProject = function (idx, scrollToStudio = false) {
  activeProjectIndex = idx;
  renderPortfolioPanel();
  if (scrollToStudio) {
    document.getElementById('active-project-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.updateProjectField = function (pIdx, field, val) {
  cmsState.projects[pIdx][field] = val;
  markDirty();
  // Update summary card live without losing input focus
  const activeCard = document.querySelectorAll('.proj-summary-card')[pIdx];
  if (activeCard) {
    if (field === 'title') {
      const t = activeCard.querySelector('.proj-summary-title');
      if (t) t.textContent = `#${pIdx + 1} — ${val}`;
    } else if (field === 'location') {
      const l = activeCard.querySelector('.proj-summary-loc');
      if (l) l.textContent = val;
    } else if (field === 'shortDesc') {
      const d = activeCard.querySelector('.proj-summary-desc');
      if (d) d.textContent = val;
    } else if (field === 'category') {
      renderPortfolioPanel();
    }
  }
};

window.moveProjectOrder = function (pIdx, dir) {
  const arr = cmsState.projects;
  const target = pIdx + dir;
  if (target < 0 || target >= arr.length) return;
  [arr[pIdx], arr[target]] = [arr[target], arr[pIdx]];
  activeProjectIndex = target;
  markDirty();
  renderPortfolioPanel();
};

window.deleteProject = function (pIdx) {
  const proj = cmsState.projects[pIdx];
  if (!confirm(`Hapus proyek "${proj.title}" dari portofolio?`)) return;
  cmsState.projects.splice(pIdx, 1);
  activeProjectIndex = Math.max(0, pIdx - 1);
  markDirty();
  renderPortfolioPanel();
};

window.addProjectSpec = function (pIdx) {
  if (!Array.isArray(cmsState.projects[pIdx].specs)) cmsState.projects[pIdx].specs = [];
  cmsState.projects[pIdx].specs.push({ label: 'Parameter', val: 'Detail' });
  markDirty();
  renderPortfolioPanel();
};

window.updateProjectSpec = function (pIdx, sIdx, field, val) {
  cmsState.projects[pIdx].specs[sIdx][field] = val;
  markDirty();
};

window.removeProjectSpec = function (pIdx, sIdx) {
  cmsState.projects[pIdx].specs.splice(sIdx, 1);
  markDirty();
  renderPortfolioPanel();
};

window.pickProjectCover = function (pIdx) {
  const proj = cmsState.projects[pIdx];
  openPhotoPicker({
    mode: 'single',
    title: `Pilih Sampul — ${proj.title}`,
    selected: [proj.image],
    onApply: (arr) => {
      if (!arr.length) return;
      proj.image = arr[0];
      if (!proj.gallery.includes(proj.image)) proj.gallery.unshift(proj.image);
      markDirty();
      renderPortfolioPanel();
    }
  });
};

window.pickProjectGallery = function (pIdx) {
  const proj = cmsState.projects[pIdx];
  openPhotoPicker({
    mode: 'multiple',
    title: `Pilih Galeri Foto — ${proj.title}`,
    selected: [...(proj.gallery || [proj.image])],
    onApply: (arr) => {
      if (!arr.length) return;
      proj.gallery = arr;
      if (!arr.includes(proj.image)) proj.image = arr[0];
      markDirty();
      renderPortfolioPanel();
    }
  });
};

window.moveProjectGallery = function (pIdx, gIdx, dir) {
  const g = cmsState.projects[pIdx].gallery;
  const target = gIdx + dir;
  if (target < 0 || target >= g.length) return;
  [g[gIdx], g[target]] = [g[target], g[gIdx]];
  markDirty();
  renderPortfolioPanel();
};

window.setProjectCover = function (pIdx, src) {
  cmsState.projects[pIdx].image = src;
  markDirty();
  renderPortfolioPanel();
  showToast('Foto sampul proyek diperbarui!');
};

window.removeProjectGallery = function (pIdx, gIdx) {
  const proj = cmsState.projects[pIdx];
  if (proj.gallery.length <= 1) return;
  proj.gallery.splice(gIdx, 1);
  if (!proj.gallery.includes(proj.image)) proj.image = proj.gallery[0];
  markDirty();
  renderPortfolioPanel();
};

window.triggerAddProject = function () {
  openPhotoPicker({
    mode: 'multiple',
    title: 'Pilih Foto untuk Proyek Portofolio Baru',
    selected: [],
    onApply: (selectedArr) => {
      const cover = selectedArr[0] || 'assets/images/canopy.jpg';
      const gallery = selectedArr.length ? selectedArr : [cover];
      cmsState.projects.unshift({
        id: 'proyek-' + Date.now().toString().slice(-5),
        title: 'Proyek Konstruksi Baru',
        category: 'canopy',
        categoryLabel: 'Hunian Pribadi',
        location: 'Tangerang, Banten',
        image: cover,
        gallery,
        shortDesc: 'Dokumentasi pengerjaan fabrikasi dan instalasi konstruksi las oleh tim Ifolala Jaya.',
        fullDesc: 'Pengerjaan konstruksi dengan material berkualitas tinggi sesuai spesifikasi yang disepakati bersama klien.',
        specs: [
          { label: 'Layanan', val: 'Konstruksi & Bengkel Las Custom' },
          { label: 'Lokasi', val: 'Tangerang & Jabodetabek' },
          { label: 'Material', val: 'Besi Hollow Galvanis / Aluminium SNI' },
          { label: 'Status Proyek', val: 'Selesai 100%' }
        ],
        waMessage: 'Halo Ifolala Jaya, saya tertarik dengan proyek di portofolio Anda dan ingin berkonsultasi.'
      });
      activeProjectIndex = 0;
      markDirty();
      renderPortfolioPanel();
      showToast('Proyek baru dibuat dan siap diedit!');
    }
  });
};

document.getElementById('btn-add-project')?.addEventListener('click', window.triggerAddProject);

// ============================================================================
// 6. PANEL 3: PUSTAKA MEDIA, GAMBAR UTAMA & UPLOAD FOTO BARU
// ============================================================================

function renderMediaPanel() {
  const siteGrid = document.getElementById('site-images-grid');
  if (siteGrid && cmsState.site) {
    const slots = [
      { key: 'hero', title: 'Gambar Latar Hero Utama', sub: 'Latar belakang penuh bagian atas halaman.' },
      { key: 'workshop', title: 'Foto Bengkel / Tentang Kami', sub: 'Tampil mendampingi narasi sejarah bengkel.' }
    ];
    siteGrid.innerHTML = slots.map(s => {
      const item = cmsState.site[s.key] || { src: '', alt: '' };
      return `
        <div class="cms-card">
          <div class="cms-card-head">
            <div>
              <div class="cms-card-title">${s.title}</div>
              <div class="cms-card-sub">${s.sub}</div>
            </div>
            <button type="button" class="btn btn-sm btn-primary" onclick="pickSiteImage('${s.key}', '${s.title}')">
              Ganti Foto
            </button>
          </div>
          <div class="cover-box" style="height: 190px;">
            <img src="${resolveImgUrl(item.src)}" alt="${escapeHtml(item.alt)}">
            <div class="cover-caption">${escapeHtml(item.src)}</div>
          </div>
          <div class="field">
            <label>Alt Text SEO</label>
            <input type="text" value="${escapeHtml(item.alt)}" oninput="updateSiteImageAlt('${s.key}', this.value)">
          </div>
        </div>
      `;
    }).join('');
  }

  renderLibraryGrid();
}

function renderLibraryGrid() {
  const grid = document.getElementById('library-editor-grid');
  if (!grid) return;

  const usageMap = computeUsageMap();
  const list = (cmsState.library || []).filter(item => {
    const usages = usageMap.get(item.src) || [];
    const used = usages.length > 0;
    if (activeLibFilter === 'used' && !used) return false;
    if (activeLibFilter === 'unused' && used) return false;
    if (activeLibFilter === 'images' && item.folder !== 'images') return false;
    if (activeLibFilter === 'assets/images' && item.folder !== 'assets/images') return false;
    if (libSearchQuery) {
      const q = libSearchQuery.toLowerCase();
      if (!(item.label || '').toLowerCase().includes(q) && !(item.src || '').toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  grid.innerHTML = list.map(item => {
    const usages = usageMap.get(item.src) || [];
    const isUsed = usages.length > 0;
    const canDelete = item.folder === 'images' && !isUsed;

    return `
      <div class="lib-card ${isUsed ? 'is-used' : ''}">
        <div class="lib-thumb" onclick="openLightbox('${escapeHtml(item.src)}', '${escapeHtml(item.label)}')">
          <img src="${resolveImgUrl(item.src)}" alt="${escapeHtml(item.label)}" loading="lazy">
          <span class="lib-badge-left">${escapeHtml(item.folder)}</span>
          <span class="lib-badge-right ${isUsed ? 'used' : 'unused'}">
            ${isUsed ? `Dipakai (${usages.length})` : 'Belum Dipakai'}
          </span>
        </div>
        <div class="lib-body">
          <div class="field">
            <input type="text" value="${escapeHtml(item.label)}" title="Ubah nama/catatan foto"
              onchange="updateMediaLabel('${escapeHtml(item.id)}', this.value)">
          </div>
          <div style="font-size:11px; color:var(--ink-muted); font-family:monospace; word-break:break-all;">
            ${item.sizeKB ? `${item.sizeKB} KB • ` : ''}${escapeHtml(item.src)}
          </div>
          <div class="lib-usages">
            ${isUsed
        ? usages.map(u => `<span class="usage-chip">${escapeHtml(u)}</span>`).join('')
        : `<span class="cms-card-sub">Siap dipasang ke Layanan / Proyek</span>`
      }
          </div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            <button type="button" class="btn btn-sm" style="flex:1;"
              onclick="openLightbox('${escapeHtml(item.src)}', '${escapeHtml(item.label)}')">
              Pasang
            </button>
            ${canDelete ? `
              <button type="button" class="btn btn-sm btn-danger" title="Hapus file dari server"
                onclick="deleteMediaFile('${escapeHtml(item.src)}')">
                Hapus
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

window.pickSiteImage = function (key, title) {
  openPhotoPicker({
    mode: 'single',
    title: `Pilih ${title}`,
    selected: [cmsState.site[key]?.src],
    onApply: (arr) => {
      if (!arr.length) return;
      cmsState.site[key].src = arr[0];
      markDirty();
      renderMediaPanel();
    }
  });
};

window.updateSiteImageAlt = function (key, val) {
  cmsState.site[key].alt = val;
  markDirty();
};

window.updateMediaLabel = function (id, label) {
  const item = (cmsState.library || []).find(i => i.id === id);
  if (item) {
    item.label = label;
    markDirty();
  }
};

window.deleteMediaFile = async function (src) {
  if (!confirm(`Hapus permanen file foto "${src}" dari disk server?`)) return;
  if (!isServerMode) {
    cmsState.library = cmsState.library.filter(i => i.src !== src);
    markDirty();
    renderLibraryGrid();
    return;
  }

  try {
    const res = await fetch('/api/media', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken
      },
      credentials: 'same-origin',
      body: JSON.stringify({ src })
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Gagal menghapus file.', true);
      return;
    }
    cmsState.library = cmsState.library.filter(i => i.src !== src);
    renderOverviewPanel();
    renderLibraryGrid();
    showToast('Foto berhasil dihapus dari server.');
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message, true);
  }
};

// Drag & Drop Upload
const dropzone = document.getElementById('upload-dropzone');
const fileInput = document.getElementById('upload-file-input');

if (dropzone) {
  ['dragenter', 'dragover'].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    const files = e.dataTransfer?.files;
    if (files?.length) handleUploadFiles(files);
  });
}

fileInput?.addEventListener('change', (e) => {
  if (e.target.files?.length) {
    handleUploadFiles(e.target.files);
    e.target.value = '';
  }
});

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleUploadFiles(fileList) {
  if (!isServerMode) {
    alert('Jalankan server Node.js (`npm start`) terlebih dahulu untuk meng-upload file langsung ke server.');
    return;
  }

  const progEl = document.getElementById('upload-progress-text');
  const files = Array.from(fileList);
  let successCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    progEl.textContent = `Meng-upload (${i + 1}/${files.length}): ${file.name}...`;
    try {
      const dataBase64 = await readFileAsDataURL(file);
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          filename: file.name,
          label: file.name.replace(/\.[^.]+$/, ''),
          folder: 'images',
          dataBase64
        })
      });
      const result = await res.json();
      if (res.ok && result.media) {
        cmsState.library.unshift(result.media);
        successCount++;
      } else {
        showToast(result.error || `Gagal upload ${file.name}`, true);
      }
    } catch (err) {
      showToast(`Error upload ${file.name}: ${err.message}`, true);
    }
  }

  progEl.textContent = successCount > 0
    ? `${successCount} foto baru berhasil di-upload ke folder images/!`
    : '';
  renderOverviewPanel();
  renderLibraryGrid();
  if (successCount > 0) {
    showToast(`${successCount} foto baru berhasil di-upload!`);
  }
}

document.getElementById('btn-sync-disk')?.addEventListener('click', async () => {
  if (!isServerMode) return;
  try {
    const res = await fetch('/api/media/sync', {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      credentials: 'same-origin'
    });
    const result = await res.json();
    if (res.ok && result.data) {
      cmsState = result.data;
      savedSnapshot = JSON.parse(JSON.stringify(cmsState));
      renderAllPanels();
      showToast(`Sinkronisasi selesai (${result.total} foto, +${result.added} baru).`);
    }
  } catch (err) {
    showToast('Gagal sinkronisasi disk.', true);
  }
});

document.querySelectorAll('[data-lib-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-lib-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeLibFilter = btn.getAttribute('data-lib-filter');
    renderLibraryGrid();
  });
});

document.getElementById('lib-search-input')?.addEventListener('input', (e) => {
  libSearchQuery = e.target.value.trim();
  renderLibraryGrid();
});

// ============================================================================
// 7. PANEL 4: PROFIL BISNIS, HERO, TENTANG KAMI & STATISTIK
// ============================================================================

function renderProfilePanel() {
  const container = document.getElementById('profile-editor-container');
  if (!container || !cmsState.profile) return;

  const p = cmsState.profile;
  const stats = Array.isArray(p.stats) ? p.stats : [];
  const about = p.about || {};
  const pillars = Array.isArray(about.pillars) ? about.pillars : [];

  container.innerHTML = `
    <div class="grid-2" style="margin-bottom: 20px;">
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Identitas Brand &amp; Teks Hero</div>
            <div class="cms-card-sub">Nama bisnis dan teks pengantar beranda</div>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label>Nama Bisnis</label>
            <input type="text" value="${escapeHtml(p.businessName)}" oninput="cmsState.profile.businessName = this.value; markDirty();">
          </div>
          <div class="field">
            <label>Label Berdiri (Header)</label>
            <input type="text" value="${escapeHtml(p.brandMeta)}" oninput="cmsState.profile.brandMeta = this.value; markDirty();">
          </div>
        </div>
        <div class="field">
          <label>Judul Hero (Huruf Besar)</label>
          <input type="text" value="${escapeHtml(p.heroTitle)}" oninput="cmsState.profile.heroTitle = this.value; markDirty();">
        </div>
        <div class="field">
          <label>Sub-Headline Hero</label>
          <textarea rows="3" oninput="cmsState.profile.heroStatement = this.value; markDirty();">${escapeHtml(p.heroStatement)}</textarea>
        </div>
        <div class="field">
          <label>Bio Singkat Footer</label>
          <textarea rows="3" oninput="cmsState.profile.footerBio = this.value; markDirty();">${escapeHtml(p.footerBio)}</textarea>
        </div>
      </div>

      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Tentang Kami</div>
            <div class="cms-card-sub">Profil dan sejarah bengkel las</div>
          </div>
        </div>
        <div class="field">
          <label>Judul Seksi</label>
          <input type="text" value="${escapeHtml(about.title)}" oninput="cmsState.profile.about.title = this.value; markDirty();">
        </div>
        <div class="field">
          <label>Paragraf Pembuka</label>
          <textarea rows="2" oninput="cmsState.profile.about.lead = this.value; markDirty();">${escapeHtml(about.lead)}</textarea>
        </div>
        <div class="field">
          <label>Paragraf Isi 1</label>
          <textarea rows="3" oninput="cmsState.profile.about.paragraph1 = this.value; markDirty();">${escapeHtml(about.paragraph1)}</textarea>
        </div>
        <div class="field">
          <label>Paragraf Isi 2</label>
          <textarea rows="3" oninput="cmsState.profile.about.paragraph2 = this.value; markDirty();">${escapeHtml(about.paragraph2)}</textarea>
        </div>
      </div>
    </div>

    <div class="cms-card" style="margin-bottom: 20px;">
      <div class="cms-card-head">
        <div>
          <div class="cms-card-title">Statistik Pengalaman</div>
          <div class="cms-card-sub">Angka pencapaian di bawah Hero</div>
        </div>
      </div>
      <div class="grid-4">
        ${stats.map((st, idx) => `
          <div style="background:var(--bg); border:1px solid var(--border); border-radius:var(--radius); padding:14px; display:flex; flex-direction:column; gap:10px; min-width:0;">
            <div style="display:grid; grid-template-columns:1.4fr 1fr; gap:10px;">
              <div class="field">
                <label>Angka</label>
                <input type="number" value="${Number(st.value)}" oninput="cmsState.profile.stats[${idx}].value = Number(this.value); markDirty();">
              </div>
              <div class="field">
                <label>Simbol (+ / %)</label>
                <input type="text" value="${escapeHtml(st.suffix)}" oninput="cmsState.profile.stats[${idx}].suffix = this.value; markDirty();">
              </div>
            </div>
            <div class="field">
              <label>Judul Statistik</label>
              <input type="text" value="${escapeHtml(st.title)}" oninput="cmsState.profile.stats[${idx}].title = this.value; markDirty();">
            </div>
            <div class="field">
              <label>Catatan Keterangan</label>
              <input type="text" value="${escapeHtml(st.note)}" oninput="cmsState.profile.stats[${idx}].note = this.value; markDirty();">
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="cms-card">
      <div class="cms-card-head">
        <div>
          <div class="cms-card-title">Pilar Keunggulan</div>
          <div class="cms-card-sub">Poin keunggulan dan komitmen mutu pengerjaan</div>
        </div>
      </div>
      <div class="grid-4">
        ${pillars.map((pil, idx) => `
          <div style="background:var(--bg); border:1px solid var(--border); border-radius:var(--radius); padding:14px; display:flex; flex-direction:column; gap:10px; min-width:0;">
            <div class="field">
              <label>Judul Pilar #${idx + 1}</label>
              <input type="text" value="${escapeHtml(pil.name)}" oninput="cmsState.profile.about.pillars[${idx}].name = this.value; markDirty();">
            </div>
            <div class="field">
              <label>Deskripsi Pilar</label>
              <textarea rows="2" oninput="cmsState.profile.about.pillars[${idx}].desc = this.value; markDirty();">${escapeHtml(pil.desc)}</textarea>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  refreshTypoPreview(typo.displayFont, typo.bodyFont);
}

// ============================================================================
// 8. PANEL 5: KONTAK, WHATSAPP & INTERACTIVE AREA CHIPS
// ============================================================================

function renderContactPanel() {
  const container = document.getElementById('contact-editor-container');
  if (!container || !cmsState.contact) return;

  const c = cmsState.contact;
  const areas = Array.isArray(c.areas) ? c.areas : [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Kontak &amp; WhatsApp</div>
            <div class="cms-card-sub">Nomor tujuan tombol konsultasi dan estimasi</div>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label>WhatsApp (Format Internasional: 628...)</label>
            <input type="text" value="${escapeHtml(c.waNumber)}" placeholder="6281382443328"
              oninput="cmsState.contact.waNumber = this.value.replace(/[^0-9]/g, ''); markDirty();">
          </div>
          <div class="field">
            <label>Tampilan Nomor di Website</label>
            <input type="text" value="${escapeHtml(c.phoneDisplay)}" placeholder="0813-8244-3328"
              oninput="cmsState.contact.phoneDisplay = this.value; markDirty();">
          </div>
        </div>
        <div class="field">
          <label>Label Pemilik / Kontak</label>
          <input type="text" value="${escapeHtml(c.ownerLabel)}" oninput="cmsState.contact.ownerLabel = this.value; markDirty();">
        </div>
        <div class="field">
          <label>Catatan Kontak</label>
          <input type="text" value="${escapeHtml(c.ownerNote)}" oninput="cmsState.contact.ownerNote = this.value; markDirty();">
        </div>
        <div class="field">
          <label>Pesan WhatsApp Default</label>
          <textarea rows="3" oninput="cmsState.contact.defaultWaMessage = this.value; markDirty();">${escapeHtml(c.defaultWaMessage)}</textarea>
        </div>
      </div>

      <div class="cms-card">
        <div class="cms-card-head">
          <div>
            <div class="cms-card-title">Jam Kerja &amp; Wilayah</div>
            <div class="cms-card-sub">Jadwal operasional dan daftar area layanan</div>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label>Jam Operasional</label>
            <input type="text" value="${escapeHtml(c.hoursDisplay)}" oninput="cmsState.contact.hoursDisplay = this.value; markDirty();">
          </div>
          <div class="field">
            <label>Label Hari Kerja</label>
            <input type="text" value="${escapeHtml(c.hoursLabel)}" oninput="cmsState.contact.hoursLabel = this.value; markDirty();">
          </div>
        </div>
        <div class="field">
          <label>Catatan Jadwal Survei</label>
          <input type="text" value="${escapeHtml(c.hoursNote)}" oninput="cmsState.contact.hoursNote = this.value; markDirty();">
        </div>
        <div class="field">
          <label>Wilayah Layanan (Tekan Enter untuk menambah)</label>
          <div class="chips-box">
            ${areas.map((area, aIdx) => `
              <span class="tag-chip">
                <span>${escapeHtml(area)}</span>
                <button type="button" title="Hapus wilayah" onclick="removeContactAreaChip(${aIdx})">&times;</button>
              </span>
            `).join('')}
            <input type="text" class="chip-add-input" placeholder="+ Tambah wilayah (Enter)..."
              onkeydown="handleAddContactAreaChip(event)">
          </div>
        </div>
      </div>
    </div>
  `;
}

window.handleAddContactAreaChip = function (e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const val = e.target.value.replace(/,/g, '').trim();
    if (!val) return;
    if (!Array.isArray(cmsState.contact.areas)) cmsState.contact.areas = [];
    if (!cmsState.contact.areas.includes(val)) {
      cmsState.contact.areas.push(val);
      markDirty();
      renderContactPanel();
    } else {
      e.target.value = '';
    }
  }
};

window.removeContactAreaChip = function (idx) {
  cmsState.contact.areas.splice(idx, 1);
  markDirty();
  renderContactPanel();
};

// ============================================================================
// 9. PANEL 6: EXPANDABLE FAQ ACCORDION
// ============================================================================

function renderFaqPanel() {
  const listEl = document.getElementById('faq-editor-grid');
  if (!listEl) return;
  const faqs = cmsState.faqs || [];

  listEl.innerHTML = faqs.map((item, idx) => {
    const isOpen = idx === activeFaqIndex;
    return `
      <div class="faq-acc-item ${isOpen ? 'open' : ''}">
        <div class="faq-acc-head" onclick="toggleFaqAccordion(${idx})">
          <div class="faq-acc-title">#${idx + 1} — ${escapeHtml(item.question)}</div>
          <div style="display:flex; gap:6px; align-items:center;" onclick="event.stopPropagation();">
            ${idx > 0 ? `<button type="button" class="mini-btn" title="Naikkan" onclick="moveFaq(${idx}, -1)">&uarr;</button>` : ''}
            ${idx < faqs.length - 1 ? `<button type="button" class="mini-btn" title="Turunkan" onclick="moveFaq(${idx}, 1)">&darr;</button>` : ''}
            <button type="button" class="btn btn-sm" onclick="toggleFaqAccordion(${idx})">${isOpen ? 'Tutup' : 'Edit'}</button>
            <button type="button" class="btn btn-sm btn-danger" onclick="deleteFaq(${idx})">Hapus</button>
          </div>
        </div>
        <div class="faq-acc-body">
          <div class="field">
            <label>Pertanyaan</label>
            <input type="text" value="${escapeHtml(item.question)}" oninput="updateFaqQuestion(${idx}, this.value)">
          </div>
          <div class="field">
            <label>Jawaban Penjelasan</label>
            <textarea rows="4" oninput="cmsState.faqs[${idx}].answer = this.value; markDirty();">${escapeHtml(item.answer)}</textarea>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

window.toggleFaqAccordion = function (idx) {
  activeFaqIndex = activeFaqIndex === idx ? -1 : idx;
  renderFaqPanel();
};

window.updateFaqQuestion = function (idx, val) {
  cmsState.faqs[idx].question = val;
  markDirty();
  const titleEl = document.querySelectorAll('.faq-acc-item')[idx]?.querySelector('.faq-acc-title');
  if (titleEl) titleEl.textContent = `#${idx + 1} — ${val}`;
};

window.moveFaq = function (idx, dir) {
  const arr = cmsState.faqs;
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  activeFaqIndex = target;
  markDirty();
  renderFaqPanel();
};

window.deleteFaq = function (idx) {
  if (!confirm('Hapus pertanyaan FAQ ini?')) return;
  cmsState.faqs.splice(idx, 1);
  activeFaqIndex = Math.max(0, idx - 1);
  markDirty();
  renderFaqPanel();
};

document.getElementById('btn-add-faq')?.addEventListener('click', () => {
  if (!Array.isArray(cmsState.faqs)) cmsState.faqs = [];
  cmsState.faqs.push({
    question: 'Pertanyaan baru seputar layanan Ifolala Jaya?',
    answer: 'Jawaban penjelasan lengkap untuk calon pelanggan.'
  });
  activeFaqIndex = cmsState.faqs.length - 1;
  markDirty();
  renderFaqPanel();
  showToast('Pertanyaan FAQ baru ditambahkan!');
});

// ============================================================================
// 10. PANEL 7: KEAMANAN & BACKUP
// ============================================================================

document.getElementById('change-password-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isServerMode) {
    alert('Fitur ganti password membutuhkan server Node.js (`npm start`) yang aktif.');
    return;
  }

  const newUsername = document.getElementById('sec-username').value.trim();
  const currentPassword = document.getElementById('sec-current-pass').value;
  const newPassword = document.getElementById('sec-new-pass').value;

  try {
    const res = await fetch('/api/auth/password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken
      },
      credentials: 'same-origin',
      body: JSON.stringify({ newUsername, currentPassword, newPassword })
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Gagal mengganti password.', true);
      return;
    }
    document.getElementById('sec-current-pass').value = '';
    document.getElementById('sec-new-pass').value = '';
    showToast('Username & Password Admin berhasil diperbarui!');
  } catch (err) {
    showToast('Gagal menghubungi server: ' + err.message, true);
  }
});

function downloadJsonBackup() {
  const blob = new Blob([JSON.stringify(cmsState, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ifolala-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File backup JSON berhasil diunduh!');
}

document.getElementById('btn-export-json')?.addEventListener('click', downloadJsonBackup);

document.getElementById('import-json-input')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.site || !parsed.services || !Array.isArray(parsed.projects)) {
        alert('File JSON tidak memiliki struktur CMS Ifolala Jaya yang valid.');
        return;
      }
      cmsState = parsed;
      markDirty();
      renderAllPanels();
      showToast('Data JSON berhasil diimpor! Tekan Ctrl+S atau Simpan Perubahan.');
    } catch (err) {
      alert('Gagal membaca file JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// ============================================================================
// 11. PHOTO PICKER MODAL & LIGHTBOX
// ============================================================================

function openPhotoPicker({ mode, title, selected, onApply }) {
  pickerState = {
    mode,
    selected: Array.isArray(selected) ? [...selected] : [],
    onApply
  };
  document.getElementById('picker-modal-title').textContent = title || 'Pilih Foto';
  document.getElementById('picker-modal-sub').textContent = mode === 'multiple'
    ? 'Klik beberapa foto untuk memilih/membatalkan. Angka menunjukkan urutan slide galeri.'
    : 'Klik satu foto untuk memilihnya sebagai gambar sampul.';
  renderPickerItems();
  document.getElementById('photo-picker-modal').classList.add('active');
}

function closePhotoPicker() {
  document.getElementById('photo-picker-modal').classList.remove('active');
}

function renderPickerItems() {
  const folderFilter = document.getElementById('picker-folder-select').value;
  const usageMap = computeUsageMap();
  const grid = document.getElementById('picker-items-grid');

  const items = (cmsState.library || []).filter(item => {
    if (folderFilter === 'unused') return !(usageMap.get(item.src)?.length);
    if (folderFilter === 'images') return item.folder === 'images';
    if (folderFilter === 'assets/images') return item.folder === 'assets/images';
    return true;
  });

  grid.innerHTML = items.map(item => {
    const idx = pickerState.selected.indexOf(item.src);
    const isSelected = idx !== -1;
    return `
      <div class="picker-item ${isSelected ? 'selected' : ''}" onclick="togglePickerSelection('${escapeHtml(item.src)}')">
        <img src="${resolveImgUrl(item.src)}" alt="${escapeHtml(item.label)}" loading="lazy">
        <span class="picker-check">${pickerState.mode === 'multiple' ? (idx + 1) : '✓'}</span>
        <div class="picker-caption" title="${escapeHtml(item.label)}">${escapeHtml(item.label)}</div>
      </div>
    `;
  }).join('');

  document.getElementById('picker-count-info').textContent = `${pickerState.selected.length} foto dipilih`;
}

window.togglePickerSelection = function (src) {
  if (pickerState.mode === 'single') {
    pickerState.selected = [src];
  } else {
    const idx = pickerState.selected.indexOf(src);
    if (idx >= 0) {
      pickerState.selected.splice(idx, 1);
    } else {
      pickerState.selected.push(src);
    }
  }
  renderPickerItems();
};

document.getElementById('picker-folder-select')?.addEventListener('change', renderPickerItems);
document.getElementById('picker-close-btn')?.addEventListener('click', closePhotoPicker);
document.getElementById('picker-cancel-btn')?.addEventListener('click', closePhotoPicker);
document.getElementById('picker-apply-btn')?.addEventListener('click', () => {
  if (typeof pickerState.onApply === 'function') {
    pickerState.onApply(pickerState.selected);
  }
  closePhotoPicker();
});

// Lightbox & Quick Assign
window.openLightbox = function (src, label) {
  document.getElementById('lightbox-title').textContent = label || 'Preview Foto';
  document.getElementById('lightbox-img').src = resolveImgUrl(src);
  document.getElementById('lightbox-path').textContent = src;

  const actions = document.getElementById('lightbox-actions');
  actions.innerHTML = `
    <select id="quick-assign-select" style="background:var(--surface); border:1px solid var(--border); padding:7px 10px; font-size:13px; border-radius:4px;">
      <option value="">-- Pasang Foto Ini Ke... --</option>
      <optgroup label="Galeri Layanan">
        ${SERVICE_KEYS.map(k => `<option value="svc:${k}">+ Galeri Layanan: ${escapeHtml(cmsState.services[k]?.title || k)}</option>`).join('')}
      </optgroup>
      <optgroup label="Galeri Proyek Portofolio">
        ${(cmsState.projects || []).map((p, idx) => `<option value="proj:${idx}">+ Galeri Proyek: ${escapeHtml(p.title)}</option>`).join('')}
      </optgroup>
    </select>
    <button type="button" class="btn btn-sm btn-primary" onclick="executeQuickAssign('${escapeHtml(src)}')">
      Pasang
    </button>
  `;

  document.getElementById('lightbox-modal').classList.add('active');
};

document.getElementById('lightbox-close-btn')?.addEventListener('click', () => {
  document.getElementById('lightbox-modal').classList.remove('active');
});

window.executeQuickAssign = function (src) {
  const val = document.getElementById('quick-assign-select').value;
  if (!val) return;
  const [kind, targetKey] = val.split(':');
  if (kind === 'svc') {
    const svc = cmsState.services[targetKey];
    if (svc && !svc.gallery.includes(src)) {
      svc.gallery.push(src);
      markDirty();
      renderAllPanels();
      showToast(`Ditambahkan ke galeri ${svc.title}!`);
    }
  } else if (kind === 'proj') {
    const proj = cmsState.projects[Number(targetKey)];
    if (proj && !proj.gallery.includes(src)) {
      proj.gallery.push(src);
      markDirty();
      renderAllPanels();
      showToast(`Ditambahkan ke galeri proyek ${proj.title}!`);
    }
  }
  document.getElementById('lightbox-modal').classList.remove('active');
};

// ============================================================================
// 8. PANEL 7: PENGATURAN TAMPILAN & TIPOGRAFI
// ============================================================================

window.applyTypoPreset = function (presetKey) {
  if (!cmsState.site) cmsState.site = {};
  if (!cmsState.site.typography) cmsState.site.typography = {};

  const presets = {
    anton_work: { display: 'Anton', body: 'Work Sans', headlineScale: '1', bodySize: '17px' },
    montserrat_jakarta: { display: 'Montserrat', body: 'Plus Jakarta Sans', headlineScale: '1', bodySize: '16px' },
    oswald_inter: { display: 'Oswald', body: 'Inter', headlineScale: '1.05', bodySize: '16px' },
    bebas_roboto: { display: 'Bebas Neue', body: 'Roboto', headlineScale: '1.1', bodySize: '16px' },
    jakarta_inter: { display: 'Plus Jakarta Sans', body: 'Inter', headlineScale: '1', bodySize: '16px' },
    syne_dmsans: { display: 'Syne', body: 'DM Sans', headlineScale: '1', bodySize: '16px' }
  };

  const choice = presets[presetKey];
  if (!choice) return;

  cmsState.site.typography.displayFont = choice.display;
  cmsState.site.typography.bodyFont = choice.body;
  if (choice.headlineScale) cmsState.site.typography.headlineScale = choice.headlineScale;
  if (choice.bodySize) cmsState.site.typography.bodySize = choice.bodySize;

  const dispSel = document.getElementById('typo-display-select');
  const bodySel = document.getElementById('typo-body-select');
  const scaleSel = document.getElementById('typo-scale-select');
  const sizeSel = document.getElementById('typo-body-size-select');

  if (dispSel) dispSel.value = choice.display;
  if (bodySel) bodySel.value = choice.body;
  if (scaleSel) scaleSel.value = choice.headlineScale;
  if (sizeSel) sizeSel.value = choice.bodySize;

  refreshTypoPreview(choice.display, choice.body, choice.headlineScale, choice.bodySize);
  markDirty();
};

window.updateTypoSetting = function (key, val) {
  if (!cmsState.site) cmsState.site = {};
  if (!cmsState.site.typography) {
    cmsState.site.typography = { displayFont: 'Anton', bodyFont: 'Work Sans', headlineScale: '1', bodySize: '17px' };
  }

  cmsState.site.typography[key] = val;
  const disp = cmsState.site.typography.displayFont || 'Anton';
  const body = cmsState.site.typography.bodyFont || 'Work Sans';
  const scale = cmsState.site.typography.headlineScale || '1';
  const size = cmsState.site.typography.bodySize || '17px';

  refreshTypoPreview(disp, body, scale, size);
  markDirty();
};

window.updateCustomFont = function (fontKey, fontVal) {
  updateTypoSetting(fontKey, fontVal);
};

function refreshTypoPreview(displayFont, bodyFont, headlineScale, bodySize) {
  const disp = displayFont || (cmsState.site?.typography?.displayFont) || 'Anton';
  const body = bodyFont || (cmsState.site?.typography?.bodyFont) || 'Work Sans';
  const scale = headlineScale || (cmsState.site?.typography?.headlineScale) || '1';
  const size = bodySize || (cmsState.site?.typography?.bodySize) || '17px';

  const statusEl = document.getElementById('typo-status-text');
  if (statusEl) {
    statusEl.innerHTML = `Judul: <strong>${escapeHtml(disp)}</strong> (${escapeHtml(scale)}x) &bull; Body: <strong>${escapeHtml(body)}</strong> (${escapeHtml(size)})`;
  }

  const hEl = document.getElementById('typo-preview-headline');
  const bEl = document.getElementById('typo-preview-body');
  if (hEl) {
    hEl.style.fontFamily = `"${disp}", sans-serif`;
    const baseHSize = 26;
    hEl.style.fontSize = `${Math.round(baseHSize * parseFloat(scale))}px`;
  }
  if (bEl) {
    bEl.style.fontFamily = `"${body}", sans-serif`;
    bEl.style.fontSize = size;
  }

  const fonts = [disp, body].filter(Boolean);
  const families = fonts.map(f => `family=${encodeURIComponent(f)}:wght@400;500;600;700`).join('&');
  let link = document.getElementById('admin-google-fonts');
  if (!link) {
    link = document.createElement('link');
    link.id = 'admin-google-fonts';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

function renderSettingsPanel() {
  const container = document.getElementById('settings-editor-container');
  if (!container) return;

  const typo = (cmsState.site && cmsState.site.typography) ? cmsState.site.typography : {
    displayFont: 'Anton',
    bodyFont: 'Work Sans',
    headlineScale: '1',
    bodySize: '17px'
  };

  const displayFont = typo.displayFont || 'Anton';
  const bodyFont = typo.bodyFont || 'Work Sans';
  const headlineScale = typo.headlineScale || '1';
  const bodySize = typo.bodySize || '17px';

  container.innerHTML = `
    <div class="cms-card" style="margin-bottom: 20px;">
      <div class="cms-card-head">
        <div>
          <div class="cms-card-title">Tipografi &amp; Gaya Font Website Utama</div>
          <div class="cms-card-sub">Kustomisasi font dan ukuran teks halaman utama dengan Google Fonts</div>
        </div>
      </div>

      <div class="form-row">
        <div class="field">
          <label>Pilihan Preset Desain</label>
          <select id="typo-preset-select" onchange="applyTypoPreset(this.value)">
            <option value="">-- Pilih Kombinasi Cepat --</option>
            <option value="anton_work">Monumental Bengkel: Anton + Work Sans (Bawaan)</option>
            <option value="montserrat_jakarta">Modern Arsitektural: Montserrat + Plus Jakarta Sans</option>
            <option value="oswald_inter">Industrial Kuat: Oswald + Inter</option>
            <option value="bebas_roboto">Tegas &amp; Bersih: Bebas Neue + Roboto</option>
            <option value="jakarta_inter">Minimalis Kontemporer: Plus Jakarta Sans + Inter</option>
            <option value="syne_dmsans">Kreatif &amp; Elegan: Syne + DM Sans</option>
          </select>
        </div>
        <div class="field">
          <label>Status Tipografi Saat Ini</label>
          <div style="font-size:13px; color:var(--ink-secondary); padding:10px 12px; background:var(--bg); border:1px solid var(--border); border-radius:var(--radius);" id="typo-status-text">
            Judul: <strong>${escapeHtml(displayFont)}</strong> (${escapeHtml(headlineScale)}x) &bull; Body: <strong>${escapeHtml(bodyFont)}</strong> (${escapeHtml(bodySize)})
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="field">
          <label>Font Judul / Headline</label>
          <select id="typo-display-select" onchange="updateTypoSetting('displayFont', this.value)">
            ${['Anton', 'Oswald', 'Montserrat', 'Bebas Neue', 'Plus Jakarta Sans', 'Syne', 'Barlow Condensed', 'Inter'].map(f => `
              <option value="${f}" ${displayFont === f ? 'selected' : ''}>${f}</option>
            `).join('')}
          </select>
        </div>
        <div class="field">
          <label>Font Teks Paragraf (Body)</label>
          <select id="typo-body-select" onchange="updateTypoSetting('bodyFont', this.value)">
            ${['Work Sans', 'Plus Jakarta Sans', 'Inter', 'Roboto', 'DM Sans', 'Open Sans'].map(f => `
              <option value="${f}" ${bodyFont === f ? 'selected' : ''}>${f}</option>
            `).join('')}
          </select>
        </div>
      </div>

      <div class="grid-2" style="margin-top: 14px;">
        <div class="field">
          <label>Skala Ukuran Judul (Headline Scale)</label>
          <select id="typo-scale-select" onchange="updateTypoSetting('headlineScale', this.value)">
            <option value="0.9" ${headlineScale === '0.9' ? 'selected' : ''}>0.9x — Lebih Ringkas &amp; Kompak</option>
            <option value="1" ${headlineScale === '1' ? 'selected' : ''}>1.0x — Ukuran Standar (Default)</option>
            <option value="1.05" ${headlineScale === '1.05' ? 'selected' : ''}>1.05x — Sedikit Lebih Besar</option>
            <option value="1.1" ${headlineScale === '1.1' ? 'selected' : ''}>1.1x — Besar &amp; Menonjol</option>
            <option value="1.2" ${headlineScale === '1.2' ? 'selected' : ''}>1.2x — Ekstra Besar / Monumental</option>
          </select>
        </div>
        <div class="field">
          <label>Ukuran Teks Isi Paragraf (Body Size)</label>
          <select id="typo-body-size-select" onchange="updateTypoSetting('bodySize', this.value)">
            <option value="15px" ${bodySize === '15px' ? 'selected' : ''}>15px — Ramping &amp; Kompak</option>
            <option value="16px" ${bodySize === '16px' ? 'selected' : ''}>16px — Standar Modern</option>
            <option value="17px" ${bodySize === '17px' ? 'selected' : ''}>17px — Standar Nyaman (Default)</option>
            <option value="18px" ${bodySize === '18px' ? 'selected' : ''}>18px — Besar &amp; Jelas</option>
          </select>
        </div>
      </div>

      <!-- Live Preview Card -->
      <div id="typo-preview-card" style="margin-top: 20px; background:#06080b; border:1px solid var(--border); border-radius:var(--radius); padding:20px 22px;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--accent); font-weight:700; margin-bottom:10px;">
          Live Preview Tipografi:
        </div>
        <div id="typo-preview-headline" style="font-family:'${escapeHtml(displayFont)}', sans-serif; font-size:${Math.round(26 * parseFloat(headlineScale))}px; font-weight:700; line-height:1.2; color:#ffffff; margin-bottom:8px;">
          IFOLALA JAYA — BENGKEL LAS &amp; KONSTRUKSI
        </div>
        <div id="typo-preview-body" style="font-family:'${escapeHtml(bodyFont)}', sans-serif; font-size:${escapeHtml(bodySize)}; line-height:1.6; color:#a1a1aa;">
          Spesialis Canopy Carport, Kusen Aluminium, Pagar, Balkon, &amp; Railing Tangga sejak 2001 di Tangerang. Rangka presisi standar SNI dengan material bermutu tinggi.
        </div>
      </div>
    </div>
  `;

  refreshTypoPreview(displayFont, bodyFont, headlineScale, bodySize);
}

function renderAllPanels() {
  if (!cmsState) return;
  renderOverviewPanel();
  renderServicesPanel();
  renderPortfolioPanel();
  renderMediaPanel();
  renderProfilePanel();
  renderSettingsPanel();
  renderContactPanel();
  renderFaqPanel();
}

bootCms();
