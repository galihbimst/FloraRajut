/**
 * Konfigurasi Utama Kniflow
 * Ubah `whatsappNumber` dengan nomor WhatsApp tujuan (format awalan 62 tanpa + atau spasi).
 */
const KNIFLOW_CONFIG = {
  whatsappNumber: '6289612692485',
  brandName: 'Kniflow',
};

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initMobileNav();
  initFilterGroup('[data-tool-filter]', '.tool-card', 'toolCategory', 'toolFilter');
  initFilterGroup('[data-catalog-filter]', '.catalog-card', 'category', 'catalogFilter');
  initWhatsAppLinks();
});

function initCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initMobileNav() {
  const toggleBtn = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (!toggleBtn || !mobileNav) return;

  const closeMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

/**
 * Mengelola tombol filter kategori untuk Alat & Bahan maupun Katalog.
 */
function initFilterGroup(buttonSelector, cardSelector, cardDataKey, buttonDataKey) {
  const buttons = document.querySelectorAll(buttonSelector);
  const cards = document.querySelectorAll(cardSelector);
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset[buttonDataKey];

      buttons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });

      cards.forEach((card) => {
        const cardCategory = card.dataset[cardDataKey];
        const shouldShow = selected === 'semua' || cardCategory === selected;
        card.classList.toggle('is-hidden', !shouldShow);
      });
    });
  });
}

/**
 * Menyinkronkan seluruh tautan WhatsApp dengan nomor pada konfigurasi.
 */
function initWhatsAppLinks() {
  const waLinks = document.querySelectorAll('[data-wa-link]');
  waLinks.forEach((link) => {
    const product = link.dataset.waProduct;
    const message = product
      ? `Halo ${KNIFLOW_CONFIG.brandName}, saya ingin order ${product}.`
      : `Halo ${KNIFLOW_CONFIG.brandName}, saya ingin order buket bunga rajut.`;

    link.href = `https://wa.me/${KNIFLOW_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  });
}
