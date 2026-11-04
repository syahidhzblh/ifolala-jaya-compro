#!/usr/bin/env node
/**
 * ============================================================================
 * IFOLALA JAYA — SCRIPT SINKRONISASI PUSTAKA GAMBAR OTOMATIS (CMS & STATIC)
 * ============================================================================
 * Cara pakai:
 *   1. Masukkan foto-foto baru (JPG/JPEG/PNG/WEBP) ke folder `images/` atau `assets/images/`
 *   2. Jalankan perintah:
 *        node scripts/sync-images.mjs
 *   3. Script ini memindai foto baru dan memperbarui `data/cms-data.json` serta
 *      `js/images-config.js` secara aman.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CMS_DATA_PATH = path.join(ROOT_DIR, 'data', 'cms-data.json');
const CONFIG_PATH = path.join(ROOT_DIR, 'js', 'images-config.js');

const SCAN_DIRS = ['assets/images', 'images'];
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

function scanAllImages() {
  const discovered = [];
  for (const relFolder of SCAN_DIRS) {
    const absFolder = path.join(ROOT_DIR, relFolder);
    if (!fs.existsSync(absFolder)) continue;

    const entries = fs.readdirSync(absFolder, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.includes('..') || /[<>:"|?*]/.test(entry.name)) continue;

      const ext = path.extname(entry.name).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext)) continue;

      const relPath = `${relFolder}/${entry.name}`;
      const stat = fs.statSync(path.join(absFolder, entry.name));
      const sizeKB = Math.round((stat.size / 1024) * 10) / 10;

      discovered.push({
        src: relPath,
        name: entry.name,
        folder: relFolder,
        sizeKB
      });
    }
  }
  return discovered;
}

function main() {
  const cmsData = JSON.parse(fs.readFileSync(CMS_DATA_PATH, 'utf8'));
  const existingLibrary = Array.isArray(cmsData.library) ? cmsData.library : [];
  const existingBySrc = new Map(existingLibrary.map(item => [item.src, item]));

  const discoveredFiles = scanAllImages();
  const discoveredSrcSet = new Set(discoveredFiles.map(f => f.src));

  let addedCount = 0;
  let updatedLibrary = [...existingLibrary];

  for (const file of discoveredFiles) {
    if (!existingBySrc.has(file.src)) {
      addedCount++;
      const cleanLabel = file.name.replace(/\.[^.]+$/, '');
      updatedLibrary.push({
        id: `auto-${Date.now()}-${addedCount}`,
        src: file.src,
        label: cleanLabel,
        folder: file.folder,
        sizeKB: file.sizeKB
      });
    }
  }

  const beforeLen = updatedLibrary.length;
  updatedLibrary = updatedLibrary.filter(item => discoveredSrcSet.has(item.src));
  const removedCount = beforeLen - updatedLibrary.length;

  cmsData.library = updatedLibrary;
  cmsData.lastUpdated = new Date().toISOString().slice(0, 10);

  fs.writeFileSync(CMS_DATA_PATH, JSON.stringify(cmsData, null, 2), 'utf8');

  const jsOutput = `/**
 * ============================================================================
 * IFOLALA JAYA — PUSAT KONFIGURASI ASET GAMBAR & KONTEN CMS (AUTO-GENERATED)
 * ============================================================================
 * Terakhir disinkronkan: ${cmsData.lastUpdated}
 * Total Pustaka Gambar: ${updatedLibrary.length} file
 */

const IFOLALA_IMAGE_CONFIG = ${JSON.stringify(cmsData, null, 2)};

window.IFOLALA_IMAGES_DEFAULT = IFOLALA_IMAGE_CONFIG;

(function initImageConfigStore() {
  let activeConfig = IFOLALA_IMAGE_CONFIG;
  try {
    const isLocalEnv =
      location.protocol === "file:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1" ||
      location.hostname === "::1";

    if (isLocalEnv) {
      const rawOverride = localStorage.getItem("ifolala_image_config_override");
      if (rawOverride) {
        const parsed = JSON.parse(rawOverride);
        if (parsed && parsed.site && parsed.services && Array.isArray(parsed.projects)) {
          activeConfig = {
            ...IFOLALA_IMAGE_CONFIG,
            ...parsed,
            library: parsed.library || IFOLALA_IMAGE_CONFIG.library
          };
        }
      }
    }
  } catch (e) {
    console.warn("Gagal membaca preview konfigurasi lokal:", e);
  }
  window.IFOLALA_IMAGES = activeConfig;
})();
`;

  fs.writeFileSync(CONFIG_PATH, jsOutput, 'utf8');
  console.log(`✅ Sinkronisasi CMS & Static Config selesai!`);
  console.log(`   - Total foto terdeteksi : ${updatedLibrary.length} file`);
  console.log(`   - Foto baru ditambahkan : ${addedCount} file`);
  console.log(`   - Foto terhapus dibersihkan : ${removedCount} file`);
}

main();
