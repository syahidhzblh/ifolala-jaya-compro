/**
 * IFOLALA JAYA - COMPANY PROFILE & PROMOSI DIGITAL
 * JavaScript Application Logic & Interactive Features
 */

// --- 1. Business Configuration ---
const CONFIG = {
  businessName: "Ifolala Jaya",
  establishedYear: 2001,
  clientCount: "600+",
  // WhatsApp International Number (without + or spaces)
  // Can be configured by the owner
  waNumber: "6281382443328",
  defaultMessage: "Halo Ifolala Jaya, saya tertarik untuk mengetahui lebih lanjut mengenai layanan konstruksi dan bengkel las yang tersedia.",
  servicePhoneDisplay: "0813-8244-3328"
};

// --- 2. Data Store: Service Details ---
const SERVICES_DATA = {
  canopy: {
    id: "canopy",
    title: "Canopy Carport & Teras",
    badge: "Layanan Populer",
    image: "assets/images/canopy.jpg",
    desc: "Layanan pembuatan dan pemasangan atap canopy untuk carport hunian, teras rumah, garasi, koridor perkantoran hingga area komersial. Dikerjakan dengan rangka hollow galvanis anti-karat berstandar SNI dan berbagai pilihan atap berkualitas tinggi.",
    specs: [
      { label: "Pilihan Rangka", val: "Besi Hollow Galvanis 4x6, 4x8, 5x10, Pipa Baja, WF" },
      { label: "Pilihan Atap", val: "Alderon Twinwall (uPVC), SolarTuff, Polycarbonate, Kaca Tempered, Spandek Pasir" },
      { label: "Finishing Cat", val: "Primer Epoxy Anti Karat + Cat Duco / Semprot Matte Black / Putih" },
      { label: "Kelebihan", val: "Tahan bocor, meredam panas & suara hujan, kokoh hingga puluhan tahun" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin berkonsultasi mengenai pembuatan Canopy Carport/Teras. Mohon info estimasi biaya dan pilihan material yang direkomendasikan."
  },
  kusen: {
    id: "kusen",
    title: "Kusen Aluminium Modern",
    badge: "Presisi Tinggi",
    image: "assets/images/kusen.jpg",
    desc: "Pembuatan dan instalasi kusen jendela dan pintu aluminium berkualitas tinggi. Alternatif modern pengganti kayu yang anti rayap, tidak memuai/menyusut akibat cuaca, tahan lembab, dan berumur sangat panjang.",
    specs: [
      { label: "Pilihan Merk", val: "YKK AP (Premium), Alexindo, Dacon, Forta, Inkasa" },
      { label: "Ukuran Profil", val: "3 Inch & 4 Inch (Tebal 1mm - 1.35mm)" },
      { label: "Pilihan Warna", val: "Black Anodize, White Powder Coating, Cokelat, Urat Kayu (Wood Grain)" },
      { label: "Kelebihan", val: "100% Anti rayap, kedap air, minim perawatan, tampilan sleek & modern" }
    ],
    waMessage: "Halo Ifolala Jaya, saya tertarik dengan pengerjaan Kusen Aluminium untuk hunian/bangunan saya. Mohon informasi pilihan profil dan jadwal survei lokasi."
  },
  partisi: {
    id: "partisi",
    title: "Partisi & Pintu Aluminium",
    badge: "Elegan & Fungsional",
    image: "assets/images/partisi.jpg",
    desc: "Pengerjaan sekat partisi ruangan kaca aluminium, pintu sliding (geser), pintu swing, dan pintu folding (lipat). Sangat ideal untuk ruang kerja kantor, pembatas ruang keluarga, penyekat toko, maupun kamar mandi.",
    specs: [
      { label: "Tipe Pintu", val: "Sliding Door (Geser), Swing Door, Folding Door (Lipat), Pivot" },
      { label: "Pilihan Kaca", val: "Kaca Polos (Clear) 5mm/8mm/10mm, Kaca Riben (Dark), Kaca Tempered" },
      { label: "Aksesoris & Kunci", val: "Handle Stainless Steel, Floor Hinge / Rel Geser Silent Roller" },
      { label: "Aplikasi", val: "Ruang Kantor, Pembatas Dapur & Taman, Ruang Meeting, Fasad Toko" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin konsultasi pengerjaan Partisi Ruangan dan Pintu Aluminium. Mohon informasi estimasi biaya dan waktu pengerjaan."
  },
  balkon: {
    id: "balkon",
    title: "Balkon Minimalis & Kaca",
    badge: "Keamanan & Estetika",
    image: "assets/images/balkon.jpg",
    desc: "Pembuatan pagar pengaman balkon lantai dua dengan perpaduan desain modern dan struktur kokoh. Memberikan rasa aman maksimal bagi keluarga sekaligus meningkatkan estetika fasad luar bangunan Anda.",
    specs: [
      { label: "Material Rangka", val: "Besi Hollow Galvanis Tebal, Stainless Steel SUS 304" },
      { label: "Pilihan Isian", val: "Kisi-kisi Minimalis, Plat Laser Cutting, Tempered Glass 10mm-12mm" },
      { label: "Finishing", val: "Epoxy Primer + Polyurethane Coating tahan cuaca panas & hujan" },
      { label: "Standar Keamanan", val: "Tinggi standar 90cm - 110cm dengan angkur cor kokoh ke dak beton" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin konsultasi pengerjaan Railing Balkon Lantai 2. Mohon rekomendasi model yang cocok untuk fasad rumah saya."
  },
  railing: {
    id: "railing",
    title: "Railing Tangga Custom",
    badge: "Interior Mewah",
    image: "assets/images/railing.jpg",
    desc: "Fabrikasi railing tangga interior custom yang memadukan keamanan tangga dengan keindahan arsitektur interior. Kami melayani bentuk tangga lurus, bordes, melengkung (curved), maupun tangga putar (spiral).",
    specs: [
      { label: "Material Rangka", val: "Besi Plat Strip, Pipa Besi, Hollow Galvanis, Stainless Steel SUS 304" },
      { label: "Handrail", val: "Besi Hollow Hitam Matte, Pipa Stainless, atau Kayu Solid (Kamper/Jati)" },
      { label: "Model Desain", val: "Minimalis Vertikal/Horizontal, Wrought Iron (Besi Tempa), Industrial Spindle" },
      { label: "Keunggulan", val: "Hasil las sambungan sangat halus, sambungan kokoh, nyaman digenggam" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin konsultasi pengerjaan Railing Tangga. Saya ingin mendiskusikan model tangga dan estimasi per meter larinya."
  },
  pagar: {
    id: "pagar",
    title: "Pagar & Gerbang Rumah",
    badge: "Keamanan Utama",
    image: "assets/images/pagar.jpg",
    desc: "Solusi gerbang dan pagar rumah yang tangguh, aman, dan berkelas. Mulai dari sistem pagar dorong/geser (sliding gate), pagar lipat empat daun, hingga pagar bermotif laser cutting artistik dan kombinasi woodplank sintetis.",
    specs: [
      { label: "Sistem Gerbang", val: "Pagar Geser (Sliding Rail), Pagar Lipat (Folding), Pagar Swing Dorong" },
      { label: "Material Kombinasi", val: "Besi Galvanis Anti-Karat, Woodplank GRC Serat Kayu, Plat Perforated/Laser Cut" },
      { label: "Roda & Rel", val: "Roda Bubut Bearing Heavy Duty, Rel Behel / Baja Siku Kokoh" },
      { label: "Finishing", val: "Zinc Chromate Anti Korosi + Cat Super Duco Tahan Cuaca Ekstrem" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin menanyakan pembuatan Pagar Gerbang Rumah. Mohon info estimasi biaya dan katalog model yang tersedia."
  }
};

// --- 3. Data Store: Portfolio Projects ---
const PROJECTS_DATA = [
  {
    id: "sman2",
    title: "SMAN 2 Tangerang",
    category: "institusi",
    categoryLabel: "Proyek Fasilitas Publik / Institusi",
    location: "Tangerang, Banten",
    image: "assets/images/proyek-sman2.jpg",
    shortDesc: "Pengerjaan canopy bentang lebar koridor sekolah serta instalasi kusen dan partisi aluminium ruang pertemuan fasilitas pendidikan.",
    fullDesc: "Ifolala Jaya dipercaya untuk mengerjakan struktur canopy peneduh koridor luas di lingkungan kampus SMAN 2 Tangerang, serta pemasangan jendela dan partisi aluminium untuk sarana gedung pertemuan. Menggunakan struktur baja hollow galvanis tebal dengan sistem pengelasan penuh dan penguncian dynabolt presisi untuk memastikan keamanan ribuan siswa dan guru.",
    specs: [
      { label: "Jenis Pekerjaan", val: "Fabrikasi Canopy Bentang Luas & Partisi Kaca Aluminium" },
      { label: "Klien/Lokasi", val: "SMAN 2 Tangerang, Kota Tangerang" },
      { label: "Material Rangka", val: "Struktur Baja Hollow Galvanis Heavy Duty & Aluminium Alexindo" },
      { label: "Status Proyek", val: "Selesai 100% dan Berfungsi Optimal" }
    ],
    waMessage: "Halo Ifolala Jaya, saya melihat portofolio pengerjaan di SMAN 2 Tangerang. Saya ingin berkonsultasi mengenai proyek institusi/sekolah serupa."
  },
  {
    id: "trevista",
    title: "Perumahan Trevista Hills",
    category: "perumahan",
    categoryLabel: "Proyek Cluster Perumahan",
    location: "Trevista Hills, Tangerang Selatan",
    image: "assets/images/proyek-trevista.jpg",
    shortDesc: "Instalasi serentak canopy carport modern beratap Alderon, pagar dorong minimalis, dan pengaman balkon unit townhouse.",
    fullDesc: "Pengerjaan terpadu untuk unit hunian cluster Perumahan Trevista Hills. Meliputi pembuatan canopy carport berdesain modern tropis dengan atap Alderon peredam panas, pagar geser minimalis bernuansa woodplank alami, dan railing balkon lantai dua yang kokoh. Proyek ini membuktikan kapasitas bengkel las Ifolala Jaya dalam menangani proyek berskala perumahan dengan standar estetika seragam.",
    specs: [
      { label: "Jenis Pekerjaan", val: "Canopy Carport, Pagar Geser Minimalis & Railing Balkon" },
      { label: "Kawasan", val: "Cluster Perumahan Trevista Hills" },
      { label: "Material Utama", val: "Rangka Galvanis Hitam Matte, Atap Alderon Twinwall, Woodplank GRC" },
      { label: "Status Proyek", val: "Selesai & Diserahterimakan dengan Baik" }
    ],
    waMessage: "Halo Ifolala Jaya, saya tertarik dengan hasil pengerjaan di Perumahan Trevista Hills. Saya ingin menanyakan estimasi paket canopy dan pagar serupa."
  },
  {
    id: "canopy-modern",
    title: "Canopy Carport Alderon Premium",
    category: "canopy",
    categoryLabel: "Hunian Pribadi",
    location: "BSD City, Tangerang",
    image: "assets/images/canopy.jpg",
    desc: "Instalasi canopy carport rumah 2 mobil dengan rangka hollow galvanis 5x10 tebal dan atap Alderon uPVC peredam panas dan hujan.",
    fullDesc: "Pengerjaan canopy carport rumah tinggal di kawasan BSD City. Pemilik membutuhkan canopy yang sejuk, tidak bising saat hujan lebat, dan tidak membuat garasi gelap. Dipilih kombinasi rangka hollow 5x10 finishing hitam doff dengan atap Alderon Twinwall putih semi-translucent.",
    specs: [
      { label: "Layanan", val: "Canopy Carport Rumah Tinggal" },
      { label: "Dimensi", val: "6 x 5 meter (Kapasitas 2 Mobil)" },
      { label: "Material", val: "Hollow Galvanis 5x10, Atap Alderon Twinwall" },
      { label: "Garansi Pengerjaan", val: "Jaminan Kebocoran & Struktur Kokoh" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin menanyakan pengerjaan Canopy Carport Alderon seperti yang ada di portofolio BSD City."
  },
  {
    id: "pagar-woodplank",
    title: "Pagar Geser Minimalis Woodplank",
    category: "pagar",
    categoryLabel: "Hunian Pribadi",
    location: "Gading Serpong, Tangerang",
    image: "assets/images/pagar.jpg",
    desc: "Pagar sliding minimalis kombinasi rangka hollow anti-karat dengan panel woodplank sintetis tahan panas dan hujan.",
    fullDesc: "Pembuatan pagar rumah dengan sistem geser otomatis manual rel baja. Memberikan privasi maksimal bagi pemilik rumah sekaligus tampilan tropis modern yang hangat berkat sentuhan bilah serat kayu sintetis tahan rayap dan tidak lapuk.",
    specs: [
      { label: "Layanan", val: "Pagar Rumah Geser (Sliding Gate)" },
      { label: "Dimensi", val: "Lebar 5.2 meter, Tinggi 1.8 meter" },
      { label: "Material", val: "Hollow Galvanis 4x6 & 4x8, GRC Woodplank, Roda Bubut Bearing" },
      { label: "Finishing", val: "Powder Coated Black Matte + Cat Pelapis Kayu UV" }
    ],
    waMessage: "Halo Ifolala Jaya, saya tertarik dengan model Pagar Geser Woodplank di Gading Serpong. Mohon info estimasi per meternya."
  },
  {
    id: "partisi-kantor",
    title: "Partisi Kaca & Pintu Aluminium Industrial",
    category: "aluminium",
    categoryLabel: "Komersial & Kantor",
    location: "Bintaro Sektor 7, Tangerang Selatan",
    image: "assets/images/partisi.jpg",
    desc: "Sekat partisi ruang kerja dan pintu geser kaca berbingkai aluminium hitam untuk nuansa modern industrial kontemporer.",
    fullDesc: "Instalasi partisi penyekat ruang direksi dan ruang meeting di kantor kreatif Bintaro. Menggunakan profil aluminium Alexindo hitam matte dengan kaca clear 8mm serta pintu sliding gantung dengan rel silent heavy duty.",
    specs: [
      { label: "Layanan", val: "Partisi Kantor & Pintu Geser Aluminium" },
      { label: "Merk Aluminium", val: "Alexindo 4 Inch Black Powder Coating" },
      { label: "Kaca", val: "Kaca Clear Glass 8mm Bevel Halus" },
      { label: "Waktu Pengerjaan", val: "4 Hari Kerja" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin konsultasi pembuatan Partisi Aluminium Ruang Kantor seperti di portofolio Bintaro."
  },
  {
    id: "railing-tangga-mewah",
    title: "Railing Tangga Lengkung Spindle Besi & Kayu",
    category: "railing",
    categoryLabel: "Hunian Mewah",
    location: "Alam Sutera, Tangerang",
    image: "assets/images/railing.jpg",
    desc: "Railing tangga melengkung custom dengan kisi-kisi besi spindle hitam matte yang dipadukan dengan handrail kayu solid halus.",
    fullDesc: "Pengerjaan interior arsitektural tangga melengkung di rumah mewah Alam Sutera. Dikerjakan dengan teknik tekuk dan las presisi tinggi untuk menghasilkan kurva tangga yang mulus dan proporsional.",
    specs: [
      { label: "Layanan", val: "Railing Tangga Melengkung Custom" },
      { label: "Rangka", val: "Besi Plat & Hollow Spindle Hitam Matte" },
      { label: "Pegangan Tangan", val: "Handrail Kayu Natural Dicat Halus" },
      { label: "Karakter", val: "Kuat, Kokoh, Finishing Presisi Tinggi" }
    ],
    waMessage: "Halo Ifolala Jaya, saya ingin konsultasi pengerjaan Railing Tangga Custom seperti portofolio Alam Sutera."
  }
];

// --- 4. Helper: Format WhatsApp Link with Analytics Simulation (FR-05 & FR-09) ---
function createWhatsAppUrl(message) {
  const cleanNumber = CONFIG.waNumber.replace(/[^0-9]/g, '');
  const encodedText = encodeURIComponent(message || CONFIG.defaultMessage);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

function handleWhatsAppConversion(eventSource, customMessage) {
  // Simulating Analytics Event Tracking (FR-09)
  const timestamp = new Date().toISOString();
  console.log(`[Analytics Event] WhatsApp Click recorded from: "${eventSource}" at ${timestamp}`);

  // Store click count in localStorage for local monitoring
  try {
    const currentClicks = parseInt(localStorage.getItem('ifolala_wa_clicks') || '0', 10);
    localStorage.setItem('ifolala_wa_clicks', (currentClicks + 1).toString());
    localStorage.setItem('ifolala_last_click_source', eventSource);
  } catch (e) {
    // ignore storage restrictions
  }

  const targetUrl = createWhatsAppUrl(customMessage);
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
}

// --- 5. Interactive Consultation Assistant / Estimator Logic (FR-05) ---
function initEstimator() {
  const serviceSelect = document.getElementById('calc-service');
  const sizeInput = document.getElementById('calc-size');
  const materialSelect = document.getElementById('calc-material');
  const locationSelect = document.getElementById('calc-location');
  const noteInput = document.getElementById('calc-note');
  const previewBox = document.getElementById('calc-preview-text');
  const submitBtn = document.getElementById('calc-send-btn');

  if (!serviceSelect || !submitBtn) return;

  function buildConsultationMessage() {
    const service = serviceSelect.value || "Canopy Carport / Teras";
    const size = sizeInput ? sizeInput.value.trim() : "";
    const material = materialSelect ? materialSelect.value : "";
    const loc = locationSelect ? locationSelect.value : "";
    const note = noteInput ? noteInput.value.trim() : "";

    let text = `Halo Ifolala Jaya, saya ingin berkonsultasi mengenai pengerjaan konstruksi/bengkel las:\n\n`;
    text += `• Layanan: ${service}\n`;
    if (size) text += `• Estimasi Ukuran/Volume: ${size}\n`;
    if (material) text += `• Pilihan/Preferensi Material: ${material}\n`;
    if (loc) text += `• Lokasi Proyek: ${loc}\n`;
    if (note) text += `• Catatan Tambahan: ${note}\n`;
    text += `\nMohon informasi estimasi biaya dan jadwal survei lokasi. Terima kasih!`;

    if (previewBox) {
      previewBox.textContent = text;
    }
    return text;
  }

  // Bind change and input events
  [serviceSelect, sizeInput, materialSelect, locationSelect, noteInput].forEach(element => {
    if (element) {
      element.addEventListener('input', buildConsultationMessage);
      element.addEventListener('change', buildConsultationMessage);
    }
  });

  // Submit button
  submitBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const finalMessage = buildConsultationMessage();
    handleWhatsAppConversion('Interactive Estimator Tool', finalMessage);
  });
}

// --- 6. Quick Contact Form Logic (FR-06) ---
function initContactForm() {
  const form = document.getElementById('quick-contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value.trim() || "Calon Klien";
    const phone = document.getElementById('contact-phone')?.value.trim() || "-";
    const service = document.getElementById('contact-service')?.value || "Umum";
    const message = document.getElementById('contact-message')?.value.trim() || "Saya ingin berkonsultasi.";

    const waText = `Halo Ifolala Jaya, saya ${name} (${phone}).\n\nSaya ingin berkonsultasi mengenai: ${service}.\n\nPesan: ${message}\n\nMohon informasi lebih lanjut. Terima kasih!`;

    handleWhatsAppConversion('Footer Contact Form', waText);
  });
}

// --- 7. Security Helpers & Central Image Configuration (Single Source of Truth) ---
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeAssetUrl(rawUrl) {
  const url = String(rawUrl ?? '').trim();
  // Hanya izinkan path relatif di dalam folder assets/ atau images/ (tolak javascript:, data:, atau path traversal ..)
  if (!url || url.includes('..') || /^(?:javascript|data|vbscript|file|https?):/i.test(url)) {
    return 'assets/images/hero.jpg';
  }
  if (!/^(?:assets\/images\/|images\/)[a-zA-Z0-9_\-./ ()]+\.(?:jpg|jpeg|png|webp|avif|svg)$/i.test(url)) {
    return 'assets/images/hero.jpg';
  }
  return encodeURI(url);
}

// --- Dynamic Typography Engine ---
function applyTypography(typography) {
  if (!typography) return;
  const displayFont = typography.displayFont || 'Anton';
  const bodyFont = typography.bodyFont || 'Work Sans';
  const headlineScale = typography.headlineScale || '1';
  const bodySize = typography.bodySize || '17px';

  document.documentElement.style.setProperty('--font-display', `"${displayFont}", -apple-system, sans-serif`);
  document.documentElement.style.setProperty('--font-body', `"${bodyFont}", -apple-system, sans-serif`);
  document.documentElement.style.setProperty('--headline-scale', headlineScale);
  document.documentElement.style.setProperty('--body-size', bodySize);

  const fontsToLoad = [displayFont, bodyFont].filter(f => f && typeof f === 'string');
  const families = fontsToLoad.map(f => `family=${encodeURIComponent(f)}:wght@400;500;600;700`).join('&');

  let fontLink = document.getElementById('dynamic-google-fonts');
  if (!fontLink) {
    fontLink = document.createElement('link');
    fontLink.id = 'dynamic-google-fonts';
    fontLink.rel = 'stylesheet';
    document.head.appendChild(fontLink);
  }
  fontLink.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

function applyImageConfig(customData) {
  const imgConfig = customData || window.IFOLALA_IMAGES;
  if (!imgConfig) return;

  // Sync Typography & Google Fonts
  if (imgConfig.site && imgConfig.site.typography) {
    applyTypography(imgConfig.site.typography);
  } else if (imgConfig.profile && imgConfig.profile.typography) {
    applyTypography(imgConfig.profile.typography);
  } else if (imgConfig.typography) {
    applyTypography(imgConfig.typography);
  }

  // 7.0A Sync Business Profile, Hero, Stats, & About Us
  if (imgConfig.profile) {
    const p = imgConfig.profile;
    if (p.businessName) CONFIG.businessName = String(p.businessName);
    const brandTitles = document.querySelectorAll('.brand .brand-title');
    brandTitles.forEach(el => { if (p.businessName) el.textContent = p.businessName.toUpperCase(); });
    const brandMeta = document.querySelector('.brand .brand-meta');
    if (brandMeta && p.brandMeta) brandMeta.textContent = p.brandMeta;

    const heroTitle = document.querySelector('.hero-monument-title');
    if (heroTitle && p.heroTitle) heroTitle.textContent = p.heroTitle;
    const heroStmt = document.querySelector('.hero-statement');
    if (heroStmt && p.heroStatement) heroStmt.textContent = p.heroStatement;

    const footerBio = document.querySelector('.footer-brand-bio');
    if (footerBio && p.footerBio) footerBio.textContent = p.footerBio;

    if (Array.isArray(p.stats) && p.stats.length > 0) {
      const factCards = document.querySelectorAll('.facts-grid .fact-card');
      p.stats.forEach((st, idx) => {
        const card = factCards[idx];
        if (!card) return;
        const fig = card.querySelector('.fact-figure');
        const tit = card.querySelector('.fact-title');
        const note = card.querySelector('.fact-note');
        if (fig) {
          fig.setAttribute('data-target', String(st.value));
          fig.setAttribute('data-suffix', st.suffix || '');
          if (st.type === 'year') fig.setAttribute('data-type', 'year');
          fig.textContent = `${st.value}${st.suffix || ''}`;
        }
        if (tit && st.title) tit.textContent = st.title;
        if (note && st.note) note.textContent = st.note;
      });
    }

    if (p.about) {
      const aboutSec = document.getElementById('tentang-kami');
      if (aboutSec) {
        const aboutTitle = aboutSec.querySelector('.section-title');
        const aboutLead = aboutSec.querySelector('.lead-paragraph');
        const bodyParas = aboutSec.querySelectorAll('.body-paragraph');
        if (aboutTitle && p.about.title) aboutTitle.textContent = p.about.title;
        if (aboutLead && p.about.lead) aboutLead.textContent = p.about.lead;
        if (bodyParas[0] && p.about.paragraph1) bodyParas[0].textContent = p.about.paragraph1;
        if (bodyParas[1] && p.about.paragraph2) bodyParas[1].textContent = p.about.paragraph2;

        if (Array.isArray(p.about.pillars)) {
          const pillarItems = aboutSec.querySelectorAll('.core-pillars .pillar-item');
          p.about.pillars.forEach((pil, idx) => {
            const itemEl = pillarItems[idx];
            if (!itemEl) return;
            const n = itemEl.querySelector('.pillar-name');
            const d = itemEl.querySelector('.pillar-desc');
            if (n && pil.name) n.textContent = pil.name;
            if (d && pil.desc) d.textContent = pil.desc;
          });
        }
      }
    }
  }

  // 7.0B Sync Contact Info, WhatsApp Number & Coverage Areas
  if (imgConfig.contact) {
    const c = imgConfig.contact;
    if (c.waNumber) CONFIG.waNumber = String(c.waNumber).replace(/[^0-9]/g, '');
    if (c.phoneDisplay) CONFIG.servicePhoneDisplay = String(c.phoneDisplay);
    if (c.defaultWaMessage) CONFIG.defaultMessage = String(c.defaultWaMessage);

    const contactCards = document.querySelectorAll('#kontak .contact-card-flat');
    if (contactCards[0]) {
      const val = contactCards[0].querySelector('.contact-val-large');
      const lbl = contactCards[0].querySelector('.contact-label');
      const note = contactCards[0].querySelector('.contact-val-note');
      if (val && c.phoneDisplay) val.textContent = c.phoneDisplay;
      if (lbl && c.ownerLabel) lbl.textContent = c.ownerLabel;
      if (note && c.ownerNote) note.textContent = c.ownerNote;
    }
    if (contactCards[1]) {
      const val = contactCards[1].querySelector('.contact-val-large');
      const lbl = contactCards[1].querySelector('.contact-label');
      const note = contactCards[1].querySelector('.contact-val-note');
      if (val && c.hoursDisplay) val.textContent = c.hoursDisplay;
      if (lbl && c.hoursLabel) lbl.textContent = c.hoursLabel;
      if (note && c.hoursNote) note.textContent = c.hoursNote;
    }
    if (Array.isArray(c.areas) && c.areas.length > 0) {
      const areasRow = document.querySelector('#kontak .areas-row');
      if (areasRow) {
        areasRow.innerHTML = c.areas.map(area => `<span class="area-pill">${escapeHtml(area)}</span>`).join('');
      }
    }
  }

  // 7.1 Sync Site Hero & Workshop Images
  if (imgConfig.site) {
    const heroImg = document.getElementById('hero-img');
    if (heroImg && imgConfig.site.hero?.src) {
      heroImg.src = sanitizeAssetUrl(imgConfig.site.hero.src);
      if (imgConfig.site.hero.alt) heroImg.alt = String(imgConfig.site.hero.alt);
    }
    const workshopImg = document.getElementById('workshop-img');
    if (workshopImg && imgConfig.site.workshop?.src) {
      workshopImg.src = sanitizeAssetUrl(imgConfig.site.workshop.src);
      if (imgConfig.site.workshop.alt) workshopImg.alt = String(imgConfig.site.workshop.alt);
    }
  }

  // 7.2 Sync Service Content, Covers & Multi-Photo Galleries
  if (imgConfig.services) {
    Object.keys(SERVICES_DATA).forEach(key => {
      const cfg = imgConfig.services[key];
      if (!cfg) return;
      if (cfg.title) SERVICES_DATA[key].title = cfg.title;
      if (cfg.badge) SERVICES_DATA[key].badge = cfg.badge;
      if (cfg.desc) SERVICES_DATA[key].desc = cfg.desc;
      if (cfg.waMessage) SERVICES_DATA[key].waMessage = cfg.waMessage;
      if (Array.isArray(cfg.specs)) SERVICES_DATA[key].specs = cfg.specs;
      if (cfg.cover) {
        SERVICES_DATA[key].image = sanitizeAssetUrl(cfg.cover);
      }
      if (Array.isArray(cfg.gallery) && cfg.gallery.length > 0) {
        SERVICES_DATA[key].gallery = cfg.gallery.map(sanitizeAssetUrl);
      } else {
        SERVICES_DATA[key].gallery = [ sanitizeAssetUrl(SERVICES_DATA[key].image) ];
      }

      // Update Service Card DOM
      const cardEl = document.getElementById(`service-${key}`);
      if (cardEl) {
        const titleEl = cardEl.querySelector('.service-unit-title');
        const descEl = cardEl.querySelector('.service-unit-desc');
        const tagsEl = cardEl.querySelector('.material-list');
        if (titleEl && cfg.title) titleEl.textContent = cfg.title;
        if (descEl && cfg.shortDesc) descEl.textContent = cfg.shortDesc;
        if (tagsEl && Array.isArray(cfg.tags) && cfg.tags.length > 0) {
          tagsEl.innerHTML = cfg.tags.map(t => `<span class="material-tag">${escapeHtml(t)}</span>`).join('');
        }

        const mediaWrap = cardEl.querySelector('.service-unit-media');
        const imgEl = mediaWrap?.querySelector('img');
        if (imgEl && SERVICES_DATA[key].image) {
          imgEl.src = SERVICES_DATA[key].image;
        }
        if (mediaWrap) {
          let countBadge = mediaWrap.querySelector('.media-gallery-count');
          const totalPhotos = SERVICES_DATA[key].gallery.length;
          if (totalPhotos > 1) {
            if (!countBadge) {
              countBadge = document.createElement('span');
              countBadge.className = 'media-gallery-count';
              mediaWrap.appendChild(countBadge);
            }
            countBadge.textContent = `${totalPhotos} Foto`;
          } else if (countBadge) {
            countBadge.remove();
          }
        }
      }
    });
  }

  // 7.3 Sync Portfolio Projects & Render Portfolio Cards Safely
  if (Array.isArray(imgConfig.projects) && imgConfig.projects.length > 0) {
    PROJECTS_DATA.length = 0;
    imgConfig.projects.forEach(proj => {
      const safeCover = sanitizeAssetUrl(proj.image);
      const gallery = Array.isArray(proj.gallery) && proj.gallery.length > 0
        ? proj.gallery.map(sanitizeAssetUrl)
        : [safeCover];
      PROJECTS_DATA.push({
        ...proj,
        image: safeCover,
        gallery
      });
    });

    const portfolioGrid = document.getElementById('portfolio-grid');
    if (portfolioGrid) {
      portfolioGrid.innerHTML = PROJECTS_DATA.map(proj => {
        const countBadgeHtml = proj.gallery && proj.gallery.length > 1
          ? `<span class="media-gallery-count">${Number(proj.gallery.length)} Foto</span>`
          : '';
        return `
        <article class="project-item" data-category="${escapeHtml(proj.category)}" data-project-id="${escapeHtml(proj.id)}">
          <div class="project-media">
            <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.title)}" loading="lazy" width="400" height="260">
            <span class="project-label-tag">${escapeHtml(proj.categoryLabel || 'Proyek')}</span>
            ${countBadgeHtml}
          </div>
          <div class="project-content">
            <h3 class="project-name">${escapeHtml(proj.title)}</h3>
            <div class="project-place">${escapeHtml(proj.location || 'Tangerang & Jabodetabek')}</div>
            <p class="project-summary">
              ${escapeHtml(proj.shortDesc || proj.desc || '')}
            </p>
            <span class="project-action-link">Buka Spesifikasi Detail &rarr;</span>
          </div>
        </article>`;
      }).join('');
    }
  }

  // 7.4 Sync FAQs Safely
  if (Array.isArray(imgConfig.faqs) && imgConfig.faqs.length > 0) {
    const faqList = document.querySelector('#faq .faq-list');
    if (faqList) {
      faqList.innerHTML = imgConfig.faqs.map((item, idx) => `
        <div class="faq-entry ${idx === 0 ? 'active' : ''}">
          <button class="faq-toggle" type="button">
            <span>${escapeHtml(item.question)}</span>
            <span class="faq-chevron">+</span>
          </button>
          <div class="faq-content" ${idx === 0 ? 'style="max-height: 240px;"' : ''}>
            <div class="faq-body">
              ${escapeHtml(item.answer)}
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

// --- 7B. Portfolio Filtering & Modal Details (FR-04) ---
function initPortfolio() {
  const filterButtons = document.querySelectorAll('.filter-btn, .filter-button');

  // Filter click handling
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterCategory = btn.getAttribute('data-filter');
      const projectCards = document.querySelectorAll('.portfolio-card, .project-item');

      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (filterCategory === 'all' || cardCategory === filterCategory) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
        }
      });
    });
  });

  // Card click opens Project Modal (Event Delegation on #portfolio-grid)
  const portfolioGrid = document.getElementById('portfolio-grid') || document;
  portfolioGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.portfolio-card, .project-item');
    if (!card) return;
    const projectId = card.getAttribute('data-project-id');
    const project = PROJECTS_DATA.find(p => p.id === projectId);
    if (project) {
      openProjectModal(project);
    }
  });
}

// --- 8. Modals System (Project & Service with Multi-Photo Gallery) ---
const modalOverlay = document.getElementById('universal-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalMediaStage = document.getElementById('modal-media-stage');
const modalImage = document.getElementById('modal-image');
const modalPrevBtn = document.getElementById('modal-prev-btn');
const modalNextBtn = document.getElementById('modal-next-btn');
const modalPhotoCounter = document.getElementById('modal-photo-counter');
const modalGalleryThumbs = document.getElementById('modal-gallery-thumbs');
const modalBadge = document.getElementById('modal-badge');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalSpecs = document.getElementById('modal-specs-container');
const modalWaBtn = document.getElementById('modal-wa-btn');

let activeModalGallery = [];
let activeModalSlideIndex = 0;
let activeModalAltPrefix = '';

function renderModalSlide(index) {
  if (!activeModalGallery.length || !modalImage) return;
  const total = activeModalGallery.length;
  activeModalSlideIndex = ((index % total) + total) % total;

  const targetSrc = activeModalGallery[activeModalSlideIndex];
  modalImage.src = targetSrc;
  modalImage.alt = `${activeModalAltPrefix} — Foto ${activeModalSlideIndex + 1}`;

  if (modalPhotoCounter) {
    modalPhotoCounter.textContent = `${activeModalSlideIndex + 1} / ${total}`;
  }

  if (modalGalleryThumbs) {
    const thumbBtns = modalGalleryThumbs.querySelectorAll('.modal-thumb-btn');
    thumbBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeModalSlideIndex);
    });
  }
}

function setupModalGallery(imagesArray, titleText) {
  const uniqueImages = Array.isArray(imagesArray) && imagesArray.length > 0
    ? imagesArray.filter(Boolean).map(sanitizeAssetUrl)
    : [];
  activeModalGallery = uniqueImages;
  activeModalAltPrefix = String(titleText || 'Detail Pekerjaan Ifolala Jaya');
  activeModalSlideIndex = 0;

  const hasMultiple = uniqueImages.length > 1;
  if (modalMediaStage) {
    modalMediaStage.classList.toggle('has-multiple', hasMultiple);
  }
  if (modalGalleryThumbs) {
    modalGalleryThumbs.classList.toggle('has-multiple', hasMultiple);
    if (hasMultiple) {
      modalGalleryThumbs.innerHTML = uniqueImages.map((src, idx) => `
        <button type="button" class="modal-thumb-btn ${idx === 0 ? 'active' : ''}" data-slide-idx="${idx}" aria-label="Lihat foto ${idx + 1}">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(activeModalAltPrefix)} thumbnail ${idx + 1}" loading="lazy">
        </button>
      `).join('');
    } else {
      modalGalleryThumbs.innerHTML = '';
    }
  }

  renderModalSlide(0);
}

if (modalPrevBtn) {
  modalPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderModalSlide(activeModalSlideIndex - 1);
  });
}

if (modalNextBtn) {
  modalNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderModalSlide(activeModalSlideIndex + 1);
  });
}

if (modalGalleryThumbs) {
  modalGalleryThumbs.addEventListener('click', (e) => {
    const btn = e.target.closest('.modal-thumb-btn');
    if (!btn) return;
    const idx = parseInt(btn.getAttribute('data-slide-idx'), 10);
    if (!isNaN(idx)) renderModalSlide(idx);
  });
}

document.addEventListener('keydown', (e) => {
  if (!modalOverlay || !modalOverlay.classList.contains('active')) return;
  if (e.key === 'Escape') {
    closeModal();
  } else if (e.key === 'ArrowLeft' && activeModalGallery.length > 1) {
    renderModalSlide(activeModalSlideIndex - 1);
  } else if (e.key === 'ArrowRight' && activeModalGallery.length > 1) {
    renderModalSlide(activeModalSlideIndex + 1);
  }
});

function openModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeModal);
}
if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
}

// Open Project Detail Modal
function openProjectModal(project) {
  if (!modalTitle) return;

  const galleryList = Array.isArray(project.gallery) && project.gallery.length > 0
    ? project.gallery
    : [project.image];
  setupModalGallery(galleryList, project.title);

  modalBadge.textContent = project.categoryLabel || "Portofolio Proyek";
  modalTitle.textContent = project.title;
  modalDesc.textContent = project.fullDesc || project.shortDesc;

  // Render Specs Safely
  let specsHtml = '';
  if (project.specs && project.specs.length > 0) {
    project.specs.forEach(item => {
      specsHtml += `
        <div class="modal-spec-row">
          <span class="spec-title">${escapeHtml(item.label)}</span>
          <span class="spec-val">${escapeHtml(item.val)}</span>
        </div>
      `;
    });
  }
  modalSpecs.innerHTML = specsHtml;

  // Setup WhatsApp CTA
  modalWaBtn.onclick = () => {
    handleWhatsAppConversion(`Modal Proyek: ${project.title}`, project.waMessage);
  };
  modalWaBtn.textContent = 'Tanya Proyek Serupa';

  openModal();
}

// Open Service Detail Modal
function openServiceModal(serviceKey) {
  const service = SERVICES_DATA[serviceKey];
  if (!service || !modalTitle) return;

  const galleryList = Array.isArray(service.gallery) && service.gallery.length > 0
    ? service.gallery
    : [service.image];
  setupModalGallery(galleryList, service.title);

  modalBadge.textContent = service.badge || "Kategori Layanan";
  modalTitle.textContent = service.title;
  modalDesc.textContent = service.desc;

  let specsHtml = '';
  if (service.specs && service.specs.length > 0) {
    service.specs.forEach(item => {
      specsHtml += `
        <div class="modal-spec-row">
          <span class="spec-title">${escapeHtml(item.label)}</span>
          <span class="spec-val">${escapeHtml(item.val)}</span>
        </div>
      `;
    });
  }
  modalSpecs.innerHTML = specsHtml;

  modalWaBtn.onclick = () => {
    handleWhatsAppConversion(`Modal Layanan: ${service.title}`, service.waMessage);
  };
  modalWaBtn.textContent = 'Konsultasi Layanan Ini';

  openModal();
}

// Bind Service Detail Buttons
function initServiceButtons() {
  const detailButtons = document.querySelectorAll('[data-service-detail]');
  detailButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceKey = btn.getAttribute('data-service-detail');
      openServiceModal(serviceKey);
    });
  });

  const consultButtons = document.querySelectorAll('[data-service-consult]');
  consultButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceKey = btn.getAttribute('data-service-consult');
      const service = SERVICES_DATA[serviceKey];
      const msg = service ? service.waMessage : CONFIG.defaultMessage;
      handleWhatsAppConversion(`Service Card: ${serviceKey}`, msg);
    });
  });
}

// --- 9. FAQ Accordion Logic (Event Delegation for Dynamic CMS FAQs) ---
function initFaq() {
  const faqList = document.querySelector('#faq .faq-list') || document;
  faqList.addEventListener('click', (e) => {
    const questionBtn = e.target.closest('.faq-question-btn, .faq-toggle');
    if (!questionBtn) return;

    const item = questionBtn.closest('.faq-item, .faq-entry');
    const answer = item?.querySelector('.faq-answer, .faq-content');
    if (!item || !answer) return;

    const isActive = item.classList.contains('active');
    const allItems = document.querySelectorAll('.faq-item, .faq-entry');

    allItems.forEach(otherItem => {
      otherItem.classList.remove('active');
      const otherAnswer = otherItem.querySelector('.faq-answer, .faq-content');
      if (otherAnswer) otherAnswer.style.maxHeight = null;
    });

    if (!isActive) {
      item.classList.add('active');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
}

// --- 10. Animated Statistics Counter ---
function initStatsCounter() {
  const statElements = document.querySelectorAll('.stat-value[data-target], .fact-figure[data-target]');
  if (!statElements.length) return;

  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        statElements.forEach(el => {
          const target = parseInt(el.getAttribute('data-target'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const isYear = el.getAttribute('data-type') === 'year' || (target >= 1900 && target <= 2100 && !suffix);
          let count = 0;
          const duration = 1600;
          const stepTime = 20;
          const totalSteps = duration / stepTime;
          const increment = target / totalSteps;

          const formatVal = (val) => isYear ? String(Math.floor(val)) : Math.floor(val).toLocaleString('id-ID');

          const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
              el.textContent = (isYear ? String(target) : target.toLocaleString('id-ID')) + suffix;
              clearInterval(timer);
            } else {
              el.textContent = formatVal(count) + suffix;
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.querySelector('.stats-banner, .facts-strip');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

// --- 11. Header Scroll Effect & Mobile Nav ---
function initNavigation() {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.getElementById('mobile-toggle') || document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu') || document.getElementById('main-nav');
  const navLinks = document.querySelectorAll('.nav-link, .nav-item');

  // Sticky header background transition
  window.addEventListener('scroll', () => {
    // Active nav link highlight
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        document.querySelector(`.nav-item[href*="${sectionId}"], .nav-link[href*="${sectionId}"]`)?.classList.add('active');
      } else {
        document.querySelector(`.nav-item[href*="${sectionId}"], .nav-link[href*="${sectionId}"]`)?.classList.remove('active');
      }
    });
  });

  // Mobile drawer toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }
}

// --- 12. Global WhatsApp Click Handlers ---
function initGlobalWaButtons() {
  const directWaButtons = document.querySelectorAll('[data-wa-trigger]');
  directWaButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const source = btn.getAttribute('data-wa-source') || "Tombol Navigasi/CTA";
      const customMessage = btn.getAttribute('data-wa-message') || CONFIG.defaultMessage;
      handleWhatsAppConversion(source, customMessage);
    });
  });
}

// --- 13. Floating WhatsApp Pin Visibility on Scroll ---
function initFloatingWidget() {
  const floatingPin = document.getElementById('floating-wa');
  const contactSection = document.getElementById('kontak');
  if (!floatingPin) return;

  const handleScroll = () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    // Show only when scrolled past the hero section (approx 400px)
    const passedHero = scrollY > 400;

    // Hide when reaching the Contact & Area Coverage section or below
    let reachedContact = false;
    if (contactSection) {
      const contactRect = contactSection.getBoundingClientRect();
      reachedContact = contactRect.top < (window.innerHeight - 80);
    }

    if (passedHero && !reachedContact) {
      floatingPin.classList.add('visible');
    } else {
      floatingPin.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check on load
}

// --- Document Ready Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
  applyImageConfig();
  initNavigation();
  initEstimator();
  initContactForm();
  initPortfolio();
  initServiceButtons();
  initFaq();
  initStatsCounter();
  initGlobalWaButtons();
  initFloatingWidget();

  // Jika dijalankan melalui Server CMS Node.js (http/https), sinkronkan juga dari /api/content
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    try {
      const hasLocalPreview =
        (location.hostname === 'localhost' || location.hostname === '127.0.0.1') &&
        localStorage.getItem('ifolala_image_config_override');
      if (!hasLocalPreview) {
        const res = await fetch('/api/content', { cache: 'no-store' });
        if (res.ok) {
          const liveCmsData = await res.json();
          window.IFOLALA_IMAGES = liveCmsData;
          applyImageConfig(liveCmsData);
        }
      }
    } catch (e) {
      // Gunakan fallback statis window.IFOLALA_IMAGES jika endpoint /api/content tidak aktif
    }
  }
});
