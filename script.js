/**
 * Nomor Whatsapp
 */
const FLORARAJUT_CONFIG = {
  whatsappNumber: '6289612692485',
  brandName: 'FloraRajut',
};

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initMobileNav();
  initFilterGroup('[data-tool-filter]', '.tool-card', 'toolCategory', 'toolFilter');
  initFilterGroup('[data-catalog-filter]', '.catalog-card', 'category', 'catalogFilter');
  initStitchAccordions();
  initOrderSystem();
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
 * Tombol filter kategori untuk Alat & Bahan maupun Katalog.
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
 * Membuka/menutup penjelasan detail tiap simpul dasar rajut.
 */
function initStitchAccordions() {
  const triggers = document.querySelectorAll('.stitch-trigger');
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.stitch-card');
      if (!card) return;
      const isOpen = card.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });
}

function initOrderSystem() {
  const form = document.getElementById('whatsappOrderForm');
  const formCard = document.querySelector('.order-form-card');
  const nameInput = document.getElementById('customerName');
  const nameError = document.getElementById('nameError');
  const productSelect = document.getElementById('productSelect');
  const colorInput = document.getElementById('colorTheme');
  const qtyInput = document.getElementById('orderQty');
  const dateInput = document.getElementById('neededDate');
  const notesInput = document.getElementById('orderNotes');
  const previewEl = document.getElementById('waMessagePreview');
  const copyBtn = document.getElementById('copyMessageBtn');
  const statusEl = document.getElementById('formStatus');
  const directWaLink = document.getElementById('directWaLink');
  const colorChips = document.querySelectorAll('.color-chip');
  const catalogOrderButtons = document.querySelectorAll('.order-select-btn');

  if (!form || !productSelect || !previewEl) return;

  // Set minimum date ke hari ini untuk input tanggal dibutuhkan
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  // Sinkronkan link chat langsung dengan nomor WA di konfigurasi
  if (directWaLink) {
    const greeting = encodeURIComponent(
      `Halo ${FLORARAJUT_CONFIG.brandName}, saya ingin bertanya tentang buket bunga rajutnya.`
    );
    directWaLink.href = `https://wa.me/${FLORARAJUT_CONFIG.whatsappNumber}?text=${greeting}`;
  }

  const buildOrderMessage = () => {
    const customerName = nameInput.value.trim() || '[Nama Anda]';
    const product = productSelect.value;
    const color = colorInput.value.trim() || 'Bebas / Diskusi warna';
    const qty = qtyInput.value.trim() || '1 Buket';
    const neededDate = dateInput.value ? formatIndonesianDate(dateInput.value) : 'Fleksibel / Diskusi';
    const notes = notesInput.value.trim() || '-';

    return [
      `Halo ${FLORARAJUT_CONFIG.brandName}! Saya ingin memesan rajutan bunga:`,
      '',
      `Nama: ${customerName}`,
      `Produk: ${product}`,
      `Nuansa Warna: ${color}`,
      `Jumlah/Paket: ${qty}`,
      `Tanggal Dibutuhkan: ${neededDate}`,
      `Catatan/Ucapan: ${notes}`,
      '',
      'Mohon info estimasi harga dan jadwal pengerjaannya ya. Terima kasih!',
    ].join('\n');
  };

  const updatePreview = () => {
    previewEl.textContent = buildOrderMessage();
  };

  // Sinkronkan tombol pilih cepat warna
  colorChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      colorChips.forEach((item) => item.classList.remove('active'));
      chip.classList.add('active');
      colorInput.value = chip.dataset.color || chip.textContent.trim();
      updatePreview();
    });
  });

  colorInput.addEventListener('input', () => {
    colorChips.forEach((item) => {
      const matches = (item.dataset.color || '').toLowerCase() === colorInput.value.trim().toLowerCase();
      item.classList.toggle('active', matches);
    });
    updatePreview();
  });

  [nameInput, productSelect, qtyInput, dateInput, notesInput].forEach((field) => {
    if (!field) return;
    field.addEventListener('input', () => {
      if (field === nameInput && nameInput.value.trim()) {
        nameError.textContent = '';
      }
      updatePreview();
    });
    field.addEventListener('change', updatePreview);
  });

  // Hubungkan tombol "Order via WA" pada kartu katalog ke form pesanan
  catalogOrderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedProduct = button.dataset.product;
      if (selectedProduct) {
        const hasOption = Array.from(productSelect.options).some((opt) => opt.value === selectedProduct);
        if (hasOption) {
          productSelect.value = selectedProduct;
        }
        updatePreview();
      }

      const orderSection = document.getElementById('order');
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (formCard) {
        formCard.classList.add('is-highlight');
        window.setTimeout(() => formCard.classList.remove('is-highlight'), 1800);
      }

      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // Salin teks pratinjau pesan
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildOrderMessage();
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Tersalin!';
        window.setTimeout(() => {
          copyBtn.textContent = 'Salin Teks';
        }, 1800);
      } catch {
        statusEl.textContent = 'Silakan salin manual teks pratinjau di atas.';
      }
    });
  }

  // Kirim pesanan ke WhatsApp
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    statusEl.textContent = '';

    if (!nameInput.value.trim()) {
      nameError.textContent = 'Mohon isi nama pemesan terlebih dahulu.';
      nameInput.focus();
      return;
    }

    nameError.textContent = '';
    const message = buildOrderMessage();
    const waUrl = `https://wa.me/${FLORARAJUT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

    const openedWindow = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (openedWindow) {
      statusEl.textContent = 'Membuka WhatsApp dengan detail pesananmu...';
    } else {
      // Fallback jika pop-up diblokir browser
      window.location.href = waUrl;
    }
  });

  updatePreview();
}

function formatIndonesianDate(isoDate) {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;

  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  if (monthIdx < 0 || monthIdx >= months.length || Number.isNaN(day)) {
    return isoDate;
  }

  return `${day} ${months[monthIdx]} ${year}`;
}
