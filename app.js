document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navbar & Mobile Menu
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // 2. Copy Phone Number Button
  document.querySelectorAll('.copy-phone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText('0909022280').then(() => {
        const originalText = btn.textContent;
        btn.textContent = '✅ Đã chép: 0909022280';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2200);
      });
    });
  });

  // 3. Hero Portrait Thumbnail Switcher
  const heroMainImg = document.getElementById('heroMainImg');
  const heroMainCaptionTitle = document.getElementById('heroMainCaptionTitle');
  const heroMainCaptionSub = document.getElementById('heroMainCaptionSub');
  const heroThumbBtns = document.querySelectorAll('.hero-thumb-btn');

  heroThumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      heroThumbBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const src = btn.getAttribute('data-src');
      const title = btn.getAttribute('data-title');
      const sub = btn.getAttribute('data-sub');
      if (heroMainImg && src) heroMainImg.src = src;
      if (heroMainCaptionTitle && title) heroMainCaptionTitle.textContent = title;
      if (heroMainCaptionSub && sub) heroMainCaptionSub.textContent = sub;
    });
  });

  // 4. Photo Gallery Filter & Lightbox Modal ("Hành Trình Vươn Tầm Cùng Bạn")
  const galleryTabs = document.querySelectorAll('.gallery-tab-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  galleryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      galleryTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const cat = tab.getAttribute('data-cat');
      galleryItems.forEach(item => {
        const itemCat = item.getAttribute('data-category');
        if (cat === 'all' || itemCat === cat) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxBadge = document.getElementById('lightboxBadge');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');

  let currentGalleryIndex = 0;
  const galleryData = Array.from(galleryItems).map(item => ({
    src: item.getAttribute('data-src'),
    badge: item.getAttribute('data-badge'),
    title: item.getAttribute('data-title'),
    desc: item.getAttribute('data-desc')
  }));

  function openLightbox(index) {
    if (!lightboxModal || !galleryData.length) return;
    currentGalleryIndex = (index + galleryData.length) % galleryData.length;
    const d = galleryData[currentGalleryIndex];
    lightboxImg.src = d.src;
    lightboxImg.alt = d.title;
    lightboxBadge.textContent = d.badge;
    lightboxTitle.textContent = d.title;
    lightboxDesc.textContent = d.desc;
    lightboxCounter.textContent = `Ảnh ${currentGalleryIndex + 1} / ${galleryData.length}`;
    lightboxModal.classList.add('active');
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  document.querySelectorAll('.open-lightbox-trigger').forEach(el => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.getAttribute('data-index') || '0', 10);
      openLightbox(idx);
    });
  });

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', () => {
      lightboxModal.classList.remove('active');
    });
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', e => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
      }
    });
  }

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', () => openLightbox(currentGalleryIndex - 1));
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', () => openLightbox(currentGalleryIndex + 1));
  }

  document.addEventListener('keydown', e => {
    if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
    if (e.key === 'Escape') lightboxModal.classList.remove('active');
    if (e.key === 'ArrowLeft') openLightbox(currentGalleryIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(currentGalleryIndex + 1);
  });

  // 5. Solutions Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const solutionCards = document.querySelectorAll('.solution-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      solutionCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 6. Solution Detail Buttons -> Scroll to Consultation Form & Pre-select Plan
  const interestPlanSelect = document.getElementById('interestPlan');
  const notesTextarea = document.getElementById('notes');

  document.querySelectorAll('.sol-detail-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-plan');
      if (interestPlanSelect && planName) {
        interestPlanSelect.value = planName;
      }
      const contactSection = document.getElementById('tu-van');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // 7. Interactive Financial Protection & Health Calculator
  const ageInput = document.getElementById('ageInput');
  const incomeInput = document.getElementById('incomeInput');
  const depInput = document.getElementById('depInput');
  const rateInput = document.getElementById('rateInput');
  const goalSelect = document.getElementById('goalSelect');

  const ageDisplay = document.getElementById('ageDisplay');
  const incomeDisplay = document.getElementById('incomeDisplay');
  const depDisplay = document.getElementById('depDisplay');
  const rateDisplay = document.getElementById('rateDisplay');
  const calcSummarySubtitle = document.getElementById('calcSummarySubtitle');

  const resMonthlySave = document.getElementById('resMonthlySave');
  const resLifeCover = document.getElementById('resLifeCover');
  const resHealthCover = document.getElementById('resHealthCover');
  const resAccumulation = document.getElementById('resAccumulation');

  function formatVND(millions) {
    if (millions >= 1000) {
      const billions = (millions / 1000).toFixed(2).replace('.', ',');
      return `${billions} Tỷ VNĐ`;
    }
    const rounded = Math.round(millions * 1000000);
    return rounded.toLocaleString('vi-VN') + ' VNĐ';
  }

  function updateCalculator() {
    if (!ageInput) return {};
    const age = parseInt(ageInput.value, 10);
    const incomeMil = parseInt(incomeInput.value, 10); // million VND/month
    const deps = parseInt(depInput.value, 10);
    const rate = parseInt(rateInput.value, 10);
    const goal = goalSelect.value;

    ageDisplay.textContent = `${age} tuổi`;
    incomeDisplay.textContent = `${incomeMil} Triệu VNĐ`;
    depDisplay.textContent = `${deps} người`;
    rateDisplay.textContent = `${rate}% thu nhập`;
    calcSummarySubtitle.textContent = `Dựa trên hồ sơ ${age} tuổi · Thu nhập ${incomeMil} triệu/tháng · ${deps} người phụ thuộc`;

    // Monthly savings in millions
    const monthlySaveMil = (incomeMil * rate) / 100;
    const annualSaveMil = monthlySaveMil * 12;

    // Recommended life cover: 10 years of income + 12% per dependent
    const depMultiplier = 1 + deps * 0.12;
    let lifeCoverMil = incomeMil * 12 * 10 * depMultiplier;
    if (goal === 'protection') lifeCoverMil *= 1.15;

    // Recommended health & critical illness fund: ~3 years of income (min 500M)
    let healthCoverMil = Math.max(500, incomeMil * 12 * 3);
    if (goal === 'health') healthCoverMil *= 1.25;

    // Estimated 20-year accumulation at ~6% illustrative rate (FV of annuity)
    const r = 0.06;
    const n = 20;
    const fvFactor = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const netInvestRatio = age <= 40 ? 0.85 : 0.78;
    const accumMil = annualSaveMil * netInvestRatio * fvFactor;

    resMonthlySave.textContent = `${Math.round(monthlySaveMil * 1000000).toLocaleString('vi-VN')} VNĐ / tháng`;
    resLifeCover.textContent = formatVND(lifeCoverMil);
    resHealthCover.textContent = formatVND(healthCoverMil);
    resAccumulation.textContent = `~${formatVND(accumMil)}`;

    return {
      age,
      incomeMil,
      deps,
      rate,
      monthlySaveText: resMonthlySave.textContent,
      lifeCoverText: resLifeCover.textContent,
      healthCoverText: resHealthCover.textContent,
      accumText: resAccumulation.textContent
    };
  }

  [ageInput, incomeInput, depInput, rateInput, goalSelect].forEach(el => {
    if (el) el.addEventListener('input', updateCalculator);
  });

  updateCalculator();

  // Apply Calculator values to Consultation Form
  const applyCalcToFormBtn = document.getElementById('applyCalcToFormBtn');
  if (applyCalcToFormBtn) {
    applyCalcToFormBtn.addEventListener('click', () => {
      const data = updateCalculator();
      const birthYearInput = document.getElementById('birthYear');
      const currentYear = new Date().getFullYear();
      if (birthYearInput) {
        birthYearInput.value = `${currentYear - data.age} (${data.age} tuổi)`;
      }
      if (notesTextarea) {
        notesTextarea.value =
          `[Hồ sơ Vươn Tầm Cùng Bạn] Độ tuổi: ${data.age} tuổi | Thu nhập: ${data.incomeMil} triệu/tháng | Phụ thuộc: ${data.deps} người | Ngân sách tiết kiệm dự kiến: ${data.monthlySaveText} | Quỹ Bảo vệ Toàn diện: ${data.lifeCoverText} | Quỹ Sống Khỏe Mạnh: ${data.healthCoverText}. Nhờ Chị Phan Xuân Doanh Doanh (0909 022 280) tư vấn bảng minh họa phù hợp.`;
      }
      document.getElementById('tu-van').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // 8. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    const icon = item.querySelector('.faq-icon');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(i => {
        i.classList.remove('open');
        const ic = i.querySelector('.faq-icon');
        if (ic) ic.textContent = '+';
      });
      if (!isOpen) {
        item.classList.add('open');
        if (icon) icon.textContent = '−';
      }
    });
  });

  // 9. Consultation Form Submission & Modal
  const consultForm = document.getElementById('consultForm');
  const confirmModal = document.getElementById('confirmModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const summaryPreview = document.getElementById('summaryPreview');
  const copySummaryBtn = document.getElementById('copySummaryBtn');

  if (consultForm) {
    consultForm.addEventListener('submit', e => {
      e.preventDefault();
      const fullName = document.getElementById('fullName').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const birthYear = document.getElementById('birthYear').value.trim() || 'Chưa cung cấp';
      const city = document.getElementById('city').value.trim() || 'TP. Hồ Chí Minh';
      const plan = document.getElementById('interestPlan').value;
      const notes = document.getElementById('notes').value.trim() || 'Nhờ Chị Phan Xuân Doanh Doanh tư vấn chi tiết.';

      const summary =
        `Xin chào Chị Phan Xuân Doanh Doanh (SĐT/Zalo: 0909 022 280),\n` +
        `Tôi đăng ký từ website "Vươn Tầm Cùng Bạn - Bảo vệ toàn diện, Sống khỏe mạnh":\n` +
        `- Họ và tên: ${fullName}\n` +
        `- SĐT/Zalo: ${phone}\n` +
        `- Năm sinh/Tuổi: ${birthYear} (${city})\n` +
        `- Giải pháp quan tâm: ${plan}\n` +
        `- Ghi chú: ${notes}`;

      summaryPreview.value = summary;
      confirmModal.classList.add('active');
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      confirmModal.classList.remove('active');
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      summaryPreview.select();
      navigator.clipboard.writeText(summaryPreview.value).then(() => {
        copySummaryBtn.textContent = '✅ Đã Sao Chép Nội Dung!';
        setTimeout(() => {
          copySummaryBtn.textContent = '📋 Sao Chép Nội Dung';
        }, 2500);
      });
    });
  }
});
