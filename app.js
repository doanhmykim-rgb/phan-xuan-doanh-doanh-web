document.addEventListener('DOMContentLoaded', () => {
  // Clean tracking query params (like ?fbclid=...) without breaking history
  try {
    if (window.location.search && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('fbclid') || url.searchParams.has('utm_source')) {
        url.searchParams.delete('fbclid');
        url.searchParams.delete('utm_source');
        url.searchParams.delete('utm_medium');
        url.searchParams.delete('utm_campaign');
        const cleanUrl = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
  } catch (_) {}

  // Helper: Cross-platform Clipboard Copy (works in Facebook/Zalo in-app browsers)
  function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('Copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  // 1. Sticky Navbar, Mobile Menu & Scroll-Spy
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navAnchors
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function setMobileMenu(open) {
    if (!navLinks || !mobileMenuBtn) return;
    navLinks.classList.toggle('open', open);
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.textContent = open ? '✕' : '☰';
  }

  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }

    // Scroll-spy active section
    const scrollPos = window.scrollY + 130;
    let activeId = null;
    for (const sec of observedSections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = '#' + sec.id;
      }
    }
    if (activeId) {
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === activeId);
      });
    }
  }, { passive: true });

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', e => {
      e.stopPropagation();
      setMobileMenu(!navLinks.classList.contains('open'));
    });
  }

  navAnchors.forEach(link => {
    link.addEventListener('click', () => {
      setMobileMenu(false);
      navAnchors.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  document.addEventListener('click', e => {
    if (navLinks && navLinks.classList.contains('open') && navbar && !navbar.contains(e.target)) {
      setMobileMenu(false);
    }
  });

  // 2. Copy Phone Number Button
  document.querySelectorAll('.copy-phone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const phoneNum = btn.getAttribute('data-phone') || '0909022280';
      const originalText = btn.textContent;
      copyTextSafe(phoneNum).then(() => {
        btn.textContent = '✅ Đã chép: 0909022280';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2200);
      }).catch(() => {
        btn.textContent = '📞 0909 022 280';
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
      heroThumbBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const src = btn.getAttribute('data-src');
      const title = btn.getAttribute('data-title');
      const sub = btn.getAttribute('data-sub');
      if (heroMainImg && src) {
        heroMainImg.style.opacity = '0.35';
        heroMainImg.src = src;
        if (title) heroMainImg.alt = title;
        requestAnimationFrame(() => {
          heroMainImg.style.opacity = '1';
        });
      }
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
        item.style.display = (cat === 'all' || itemCat === cat) ? 'flex' : 'none';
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
  const galleryData = Array.from(galleryItems).map(item => {
    const imgEl = item.querySelector('img');
    return {
      src: item.getAttribute('data-src') || (imgEl ? imgEl.getAttribute('src') : ''),
      badge: item.getAttribute('data-badge') || 'Vươn Tầm Cùng Bạn',
      title: item.getAttribute('data-title') || '',
      desc: item.getAttribute('data-desc') || ''
    };
  });

  function openLightbox(index) {
    if (!lightboxModal || !galleryData.length) return;
    currentGalleryIndex = (index + galleryData.length) % galleryData.length;
    const d = galleryData[currentGalleryIndex];
    if (d.src) lightboxImg.src = d.src;
    lightboxImg.alt = d.title;
    lightboxBadge.textContent = d.badge;
    lightboxTitle.textContent = d.title;
    lightboxDesc.textContent = d.desc;
    lightboxCounter.textContent = `Ảnh ${currentGalleryIndex + 1} / ${galleryData.length}`;
    lightboxModal.classList.add('active');
    document.body.classList.add('modal-open');
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  document.querySelectorAll('.open-lightbox-trigger').forEach(el => {
    const triggerOpen = () => {
      const idx = parseInt(el.getAttribute('data-index') || '0', 10);
      openLightbox(idx);
    };
    el.addEventListener('click', triggerOpen);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerOpen();
      }
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxModal) {
    lightboxModal.addEventListener('click', e => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => openLightbox(currentGalleryIndex - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => openLightbox(currentGalleryIndex + 1));

  // Touch swipe inside Lightbox
  let touchStartX = 0;
  if (lightboxModal) {
    lightboxModal.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightboxModal.addEventListener('touchend', e => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        openLightbox(diff > 0 ? currentGalleryIndex - 1 : currentGalleryIndex + 1);
      }
    }, { passive: true });
  }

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
        card.style.display = (filter === 'all' || cat === filter) ? 'flex' : 'none';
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

  function calculatePlan(age, incomeMil, deps, rate, goal) {
    const monthlySaveMil = (incomeMil * rate) / 100;
    const annualSaveMil = monthlySaveMil * 12;

    const depMultiplier = 1 + deps * 0.12;
    let lifeCoverMil = incomeMil * 12 * 10 * depMultiplier;
    if (goal === 'protection') lifeCoverMil *= 1.15;

    let healthCoverMil = Math.max(500, incomeMil * 12 * 3);
    if (goal === 'health') healthCoverMil *= 1.25;

    const r = 0.06;
    const n = 20;
    const fvFactor = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const netInvestRatio = age <= 40 ? 0.85 : 0.78;
    const accumMil = annualSaveMil * netInvestRatio * fvFactor;

    return {
      age,
      incomeMil,
      deps,
      rate,
      monthlySaveText: `${Math.round(monthlySaveMil * 1000000).toLocaleString('vi-VN')} VNĐ / tháng`,
      lifeCoverText: formatVND(lifeCoverMil),
      healthCoverText: formatVND(healthCoverMil),
      accumText: `~${formatVND(accumMil)}`
    };
  }

  function updateCalculator() {
    if (!ageInput) return {};
    const age = parseInt(ageInput.value, 10);
    const incomeMil = parseInt(incomeInput.value, 10);
    const deps = parseInt(depInput.value, 10);
    const rate = parseInt(rateInput.value, 10);
    const goal = goalSelect.value;

    ageDisplay.textContent = `${age} tuổi`;
    incomeDisplay.textContent = `${incomeMil} Triệu VNĐ`;
    depDisplay.textContent = `${deps} người`;
    rateDisplay.textContent = `${rate}% thu nhập`;
    calcSummarySubtitle.textContent = `Dựa trên hồ sơ ${age} tuổi · Thu nhập ${incomeMil} triệu/tháng · ${deps} người phụ thuộc`;

    const res = calculatePlan(age, incomeMil, deps, rate, goal);
    resMonthlySave.textContent = res.monthlySaveText;
    resLifeCover.textContent = res.lifeCoverText;
    resHealthCover.textContent = res.healthCoverText;
    resAccumulation.textContent = res.accumText;
    return res;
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

  function closeConfirmModal() {
    if (!confirmModal) return;
    confirmModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }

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
      document.body.classList.add('modal-open');
    });
  }

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeConfirmModal);
  if (confirmModal) {
    confirmModal.addEventListener('click', e => {
      if (e.target === confirmModal) closeConfirmModal();
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      copyTextSafe(summaryPreview.value).then(() => {
        copySummaryBtn.textContent = '✅ Đã Sao Chép Nội Dung!';
        setTimeout(() => {
          copySummaryBtn.textContent = '📋 Sao Chép Nội Dung';
        }, 2500);
      });
    });
  }

  // =========================================================================
  // 10. 24/7 Smart Consultation Chatbot ("Trợ Lý Vươn Tầm Cùng Bạn")
  // =========================================================================
  const chatbotPanel = document.getElementById('chatbotPanel');
  const chatbotToggleBtn = document.getElementById('chatbotToggleBtn');
  const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
  const chatbotResetBtn = document.getElementById('chatbotResetBtn');
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatbotInput = document.getElementById('chatbotInput');
  const chatbotQuickReplies = document.getElementById('chatbotQuickReplies');

  function normalizeVi(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTimeNow() {
    const d = new Date();
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }

  function openChatbot(open) {
    if (!chatbotPanel || !chatbotToggleBtn) return;
    const isOpen = typeof open === 'boolean' ? open : !chatbotPanel.classList.contains('open');
    chatbotPanel.classList.toggle('open', isOpen);
    chatbotPanel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    chatbotToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) {
      if (chatbotMessages && chatbotMessages.children.length === 0) {
        initChatbotGreeting();
      }
      setTimeout(() => {
        if (chatbotInput) chatbotInput.focus();
        scrollChatToBottom();
      }, 150);
    }
  }

  function scrollChatToBottom() {
    if (chatbotMessages) {
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
  }

  function appendMessage(role, htmlContent, actions) {
    if (!chatbotMessages) return;
    const wrapper = document.createElement('div');
    wrapper.className = `chat-msg ${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = htmlContent;

    if (actions && actions.length) {
      const actionBar = document.createElement('div');
      actionBar.className = 'chat-actions';
      actions.forEach(act => {
        if (act.href) {
          const a = document.createElement('a');
          a.href = act.href;
          a.className = `chat-action-btn ${act.variant || ''}`.trim();
          a.textContent = act.label;
          if (act.external) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          } else if (act.href.startsWith('#')) {
            a.addEventListener('click', () => {
              if (window.innerWidth <= 640) openChatbot(false);
            });
          }
          actionBar.appendChild(a);
        } else if (act.onClick) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `chat-action-btn ${act.variant || ''}`.trim();
          b.textContent = act.label;
          b.addEventListener('click', act.onClick);
          actionBar.appendChild(b);
        }
      });
      bubble.appendChild(actionBar);
    }

    const time = document.createElement('div');
    time.className = 'chat-time';
    time.textContent = getTimeNow();

    wrapper.appendChild(bubble);
    wrapper.appendChild(time);
    chatbotMessages.appendChild(wrapper);
    scrollChatToBottom();
  }

  function showTypingIndicator() {
    if (!chatbotMessages) return null;
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg bot';
    wrap.innerHTML = '<div class="chat-typing"><span></span><span></span><span></span></div>';
    chatbotMessages.appendChild(wrap);
    scrollChatToBottom();
    return wrap;
  }

  function initChatbotGreeting() {
    if (!chatbotMessages) return;
    chatbotMessages.innerHTML = '';
    appendMessage(
      'bot',
      `Xin chào anh/chị! 👋 Tôi là <strong>Trợ Lý Tư Vấn 24/7</strong> của chị <strong>Phan Xuân Doanh Doanh</strong> — Đại diện Kinh doanh Xuất sắc Chubb Life Việt Nam (Miền Nam 02).<br><br>` +
      `Tôi có thể hỗ trợ anh/chị ngay về:<ul>` +
      `<li>🛡️ Giải pháp <strong>Bảo vệ Toàn diện</strong> &amp; Tích lũy</li>` +
      `<li>💚 <strong>Sống Khỏe Mạnh</strong>: Sức khỏe, Viện phí &amp; Bệnh nan y</li>` +
      `<li>🧮 <strong>Tính nhanh Quỹ Bảo vệ</strong> (chỉ cần nhắn ví dụ: <em>"35 tuổi thu nhập 30 triệu"</em>)</li>` +
      `<li>📞 Kết nối trực tiếp chị Doanh Doanh: <strong>0909 022 280</strong></li></ul>` +
      `Anh/chị bấm chọn gợi ý bên dưới hoặc nhắn câu hỏi bất kỳ nhé!`,
      [
        { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' },
        { label: '💬 Chat Zalo ngay', href: 'https://zalo.me/0909022280', external: true, variant: 'pink' }
      ]
    );
  }

  function jumpToConsult(planValue, prefillNotes) {
    if (interestPlanSelect && planValue) interestPlanSelect.value = planValue;
    if (notesTextarea && prefillNotes) notesTextarea.value = prefillNotes;
    openChatbot(false);
    const sec = document.getElementById('tu-van');
    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
  }

  function buildBotReply(rawText) {
    const q = normalizeVi(rawText);

    // 1. Detect Vietnamese phone number left by user -> quick lead capture!
    const phoneMatch = rawText.replace(/[\s.-]/g, '').match(/(0[35789]\d{8})/);
    if (phoneMatch) {
      const userPhone = phoneMatch[1];
      const summary = `Xin chào Chị Phan Xuân Doanh Doanh (0909 022 280),\nKhách hàng để lại tin nhắn qua Chatbot website Vươn Tầm Cùng Bạn:\n- SĐT/Zalo: ${userPhone}\n- Nội dung: ${rawText}`;
      return {
        html: `Cảm ơn anh/chị đã để lại số điện thoại <strong>${escapeHtml(userPhone)}</strong>! ✅<br><br>` +
              `Anh/chị bấm nút bên dưới để <strong>chuyển nhanh vào form đăng ký</strong> hoặc <strong>mở Zalo gửi trực tiếp</strong> tới chị <strong>Phan Xuân Doanh Doanh (0909 022 280)</strong> để được tư vấn 1-1 ngay nhé:`,
        actions: [
          {
            label: '📋 Sao chép & Mở Zalo',
            variant: 'pink',
            onClick: () => {
              copyTextSafe(summary).finally(() => {
                window.open('https://zalo.me/0909022280', '_blank', 'noopener,noreferrer');
              });
            }
          },
          {
            label: '📝 Điền sẵn vào Form',
            onClick: () => {
              const phoneField = document.getElementById('phone');
              if (phoneField) phoneField.value = userPhone;
              jumpToConsult(null, rawText);
            }
          },
          { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' }
        ]
      };
    }

    // 2. Detect age + income calculation request (e.g. "35 tuoi thu nhap 30 trieu" or "30t 25tr")
    const ageMatch = q.match(/(\d{2})\s*(tuoi|t\b)/);
    const incMatch = q.match(/(\d{1,3})\s*(trieu|tr\b|cu\b)/);
    if (ageMatch || incMatch) {
      const age = ageMatch ? Math.min(60, Math.max(20, parseInt(ageMatch[1], 10))) : 35;
      const incomeMil = incMatch ? Math.min(200, Math.max(10, parseInt(incMatch[1], 10))) : 30;
      const depMatch = q.match(/(\d)\s*(con|nguoi|phu thuoc)/);
      const deps = depMatch ? Math.min(6, parseInt(depMatch[1], 10)) : 2;
      const calc = calculatePlan(age, incomeMil, deps, 12, 'balanced');

      return {
        html: `🧮 <strong>Gợi ý Quỹ Bảo Vệ nhanh cho hồ sơ ${age} tuổi · Thu nhập ${incomeMil} triệu/tháng (${deps} người phụ thuộc):</strong><ul>` +
              `<li>💰 Ngân sách tiết kiệm hợp lý (12%): <strong>${calc.monthlySaveText}</strong></li>` +
              `<li>🛡️ Quỹ Bảo vệ Toàn diện (Người trụ cột): <strong>${calc.lifeCoverText}</strong></li>` +
              `<li>💚 Quỹ Sống Khỏe Mạnh (Y tế &amp; Bệnh nan y): <strong>${calc.healthCoverText}</strong></li>` +
              `<li>🚀 Quỹ tích lũy ước tính sau 20 năm: <strong>${calc.accumText}</strong></li></ul>` +
              `Anh/chị muốn nhận <strong>bảng minh họa quyền lợi chi tiết</strong> từ chị Phan Xuân Doanh Doanh không?`,
        actions: [
          {
            label: '📩 Nhận Bảng Minh Họa',
            variant: 'pink',
            onClick: () => {
              const birthYearInput = document.getElementById('birthYear');
              if (birthYearInput) birthYearInput.value = `${new Date().getFullYear() - age} (${age} tuổi)`;
              jumpToConsult(
                'Kế Hoạch Tài Chính Trọn Đời & Linh Hoạt',
                `[Tính từ Chatbot] Tuổi: ${age} | Thu nhập: ${incomeMil}tr/tháng | Phụ thuộc: ${deps} | Ngân sách: ${calc.monthlySaveText} | Quỹ Bảo vệ: ${calc.lifeCoverText} | Quỹ Sức khỏe: ${calc.healthCoverText}.`
              );
            }
          },
          { label: '🧮 Mở Bảng Tính Đầy Đủ', href: '#hoach-dinh' },
          { label: '💬 Gửi qua Zalo', href: 'https://zalo.me/0909022280', external: true, variant: 'emerald' }
        ]
      };
    }

    // 3. Calculator / quote prompt
    if (q.includes('tinh') || q.includes('quy bao ve') || q.includes('hoach dinh') || q.includes('bao nhieu tien') || q.includes('phi') || q.includes('ngan sach') || q.includes('gia')) {
      return {
        html: `🧮 Theo chuẩn hoạch định tài chính cá nhân, gia đình nên dành khoảng <strong>10% – 15% thu nhập hàng tháng</strong> cho bảo vệ toàn diện &amp; sức khỏe.<br><br>` +
              `Anh/chị chỉ cần nhắn ngay cho tôi theo mẫu: <strong>"35 tuổi thu nhập 30 triệu"</strong> để tôi tính ngay lập tức, hoặc kéo thanh trượt tại mục <strong>Tính Quỹ Bảo Vệ</strong> trên trang!`,
        actions: [
          { label: '🧮 Đi tới Công Cụ Tính Quỹ', href: '#hoach-dinh' },
          {
            label: '📩 Nhận Báo Phí 1-1',
            variant: 'pink',
            onClick: () => jumpToConsult('Kế Hoạch Tài Chính Trọn Đời & Linh Hoạt', 'Nhờ Chị Doanh Doanh tư vấn mức phí và bảng minh họa phù hợp.')
          }
        ]
      };
    }

    // 4. Health / Critical illness / Hospital / BHYT
    if (q.includes('suc khoe') || q.includes('benh') || q.includes('nan y') || q.includes('ung thu') || q.includes('vien phi') || q.includes('y te') || q.includes('bhyt') || q.includes('song khoe')) {
      return {
        html: `💚 <strong>Giải Pháp Sống Khỏe Mạnh &amp; Bệnh Nan Y Chuyên Sâu (Chubb Life):</strong><ul>` +
              `<li>Bảo vệ trước hàng chục bệnh nan y từ giai đoạn sớm đến giai đoạn cuối.</li>` +
              `<li>Hỗ trợ viện phí, phẫu thuật và điều trị ung thư chuyên sâu, chi trả độc lập song song với BHYT nhà nước.</li>` +
              `<li>Bù đắp thu nhập khi điều trị để gia đình hoàn toàn an tâm tài chính.</li></ul>` +
              `Anh/chị có muốn chị <strong>Phan Xuân Doanh Doanh</strong> thiết kế riêng quyền lợi sức khỏe cho bản thân hoặc cả gia đình không?`,
        actions: [
          {
            label: '💚 Tư Vấn Gói Sức Khỏe',
            variant: 'pink',
            onClick: () => jumpToConsult('Bảo Hiểm Sức Khỏe & Bệnh Nan Y Chuyên Sâu', 'Tôi quan tâm gói Bảo Hiểm Sức Khỏe & Bệnh Nan Y Chuyên Sâu.')
          },
          { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' }
        ]
      };
    }

    // 5. Protection / Whole life / UL
    if (q.includes('toan dien') || q.includes('tron doi') || q.includes('tru cot') || q.includes('nhan tho') || q.includes('tich luy') || q.includes('lien ket') || q.includes('giai phap')) {
      return {
        html: `🛡️ <strong>Kế Hoạch Tài Chính Trọn Đời &amp; Linh Hoạt (Chubb Life):</strong><ul>` +
              `<li>Bảo vệ toàn diện thu nhập người trụ cột trước rủi ro sinh mạng &amp; thương tật toàn bộ vĩnh viễn.</li>` +
              `<li>Tích lũy sinh lời minh bạch từ Quỹ Liên kết Chung, linh hoạt đóng phí &amp; rút tài khoản khi cần.</li>` +
              `<li>Thưởng duy trì hợp đồng và quyền lợi đáo hạn hấp dẫn.</li></ul>`,
        actions: [
          {
            label: '🛡️ Nhận Bảng Minh Họa',
            variant: 'pink',
            onClick: () => jumpToConsult('Kế Hoạch Tài Chính Trọn Đời & Linh Hoạt', 'Tôi muốn nhận bảng minh họa Kế Hoạch Tài Chính Trọn Đời & Linh Hoạt.')
          },
          { label: '📋 Xem 4 Giải Pháp', href: '#giai-phap' }
        ]
      };
    }

    // 6. Education fund for children
    if (q.includes('hoc van') || q.includes('cho con') || q.includes('be') || q.includes('tre em') || q.includes('du hoc') || q.includes('dai hoc')) {
      return {
        html: `🎓 <strong>Hoạch Định Quỹ Học Vấn Vững Bước Cho Con:</strong><ul>` +
              `<li>Tích lũy kỷ luật chuẩn bị quỹ đại học / du học / khởi nghiệp cho con yêu.</li>` +
              `<li>Quyền lợi <strong>miễn đóng phí</strong> đảm bảo tương lai học vấn của con luôn trọn vẹn dù cha/mẹ gặp rủi ro.</li>` +
              `<li>Tặng kèm bảo vệ tai nạn và chăm sóc y tế cho trẻ.</li></ul>`,
        actions: [
          {
            label: '🎓 Thiết Kế Quỹ Học Vấn',
            variant: 'pink',
            onClick: () => jumpToConsult('Hoạch Định Quỹ Học Vấn Vững Bước Cho Con', 'Tôi muốn thiết kế Quỹ Học Vấn cho con.')
          },
          { label: '💬 Nhắn Zalo Chị Doanh Doanh', href: 'https://zalo.me/0909022280', external: true, variant: 'emerald' }
        ]
      };
    }

    // 7. Retirement / Executive / Legacy
    if (q.includes('huu tri') || q.includes('di san') || q.includes('doanh nhan') || q.includes('tuoi gia') || q.includes('ve huu')) {
      return {
        html: `👑 <strong>An Nhiên Hưu Trí &amp; Bảo Toàn Di Sản Doanh Nhân:</strong><ul>` +
              `<li>Mệnh giá bảo vệ lớn tương xứng vị thế chủ doanh nghiệp &amp; lãnh đạo.</li>` +
              `<li>Tạo nguồn lương hưu độc lập, sống khỏe mạnh &amp; an nhàn tuổi vàng.</li>` +
              `<li>Tách bạch tài sản gia đình khỏi biến động kinh doanh, chăm sóc 1-1 bởi chị Phan Xuân Doanh Doanh.</li></ul>`,
        actions: [
          {
            label: '👑 Đặt Lịch Tư Vấn Cấp Cao',
            variant: 'pink',
            onClick: () => jumpToConsult('An Nhiên Hưu Trí & Bảo Toàn Di Sản Doanh Nhân', 'Tôi quan tâm giải pháp An Nhiên Hưu Trí & Bảo Toàn Di Sản.')
          },
          { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' }
        ]
      };
    }

    // 8. Claims / Reimbursement / Existing contract review
    if (q.includes('boi thuong') || q.includes('chi tra') || q.includes('thanh toan') || q.includes('claim') || q.includes('ho so') || q.includes('ra soat') || q.includes('hop dong cu')) {
      return {
        html: `⚡ <strong>Hỗ Trợ Chi Trả Quyền Lợi &amp; Rà Soát Hợp Đồng Tận Tâm:</strong><br>` +
              `Chị <strong>Phan Xuân Doanh Doanh</strong> trực tiếp hướng dẫn chuẩn bị chứng từ y tế, nộp hồ sơ trực tuyến Chubb Life nhanh gọn và theo sát cho đến khi khách hàng nhận đủ quyền lợi.<br><br>` +
              `Nếu anh/chị cần hỗ trợ gấp hoặc muốn rà soát lại hợp đồng đang có, hãy gọi hoặc nhắn Zalo ngay:`,
        actions: [
          { label: '📞 Gọi Gấp: 0909 022 280', href: 'tel:0909022280', variant: 'emerald' },
          { label: '💬 Gửi Hồ Sơ Qua Zalo', href: 'https://zalo.me/0909022280', external: true, variant: 'pink' },
          {
            label: '📋 Đăng Ký Rà Soát Hợp Đồng',
            onClick: () => jumpToConsult('Rà Soát Hợp Đồng Bảo Hiểm Hiện Có', 'Tôi muốn nhờ Chị Doanh Doanh rà soát hợp đồng bảo hiểm hiện có.')
          }
        ]
      };
    }

    // 9. Recruitment / Team / Career
    if (q.includes('tuyen dung') || q.includes('gia nhap') || q.includes('hop tac') || q.includes('doi ngu') || q.includes('viec lam') || q.includes('su nghiep') || q.includes('dai ly') || q.includes('mentor')) {
      return {
        html: `🤝 <strong>Gia Nhập Đội Ngũ Tinh Hoa Phan Xuân Doanh Doanh (Chubb Life — Miền Nam 02):</strong><ul>` +
              `<li>Mentor 1-1 trực tiếp từ thành viên <strong>Champion Club x Elite Club</strong> với hơn 21 năm kinh nghiệm.</li>` +
              `<li>Chính sách thu nhập, thưởng năng suất, du lịch quốc tế và lộ trình Quản lý minh bạch.</li>` +
              `<li>Văn hóa tích cực, năng động cùng <strong>Chubb Running Club</strong>.</li></ul>`,
        actions: [
          {
            label: '🤝 Đăng Ký Gia Nhập Đội Ngũ',
            variant: 'pink',
            onClick: () => jumpToConsult('Ứng Tuyển & Hợp Tác Đội Ngũ Tư Vấn Tài Chính Chubb Life', 'Tôi muốn tìm hiểu cơ hội hợp tác cùng đội ngũ Phan Xuân Doanh Doanh.')
          },
          { label: '✨ Xem Mục Đội Ngũ', href: '#tuyen-dung' }
        ]
      };
    }

    // 10. Contact / Profile / About Phan Xuan Doanh Doanh / Chubb
    if (q.includes('lien he') || q.includes('sdt') || q.includes('so dien thoai') || q.includes('zalo') || q.includes('facebook') || q.includes('youtube') || q.includes('dia chi') || q.includes('o dau') || q.includes('doanh doanh') || q.includes('gioi thieu') || q.includes('chubb')) {
      return {
        html: `🌟 <strong>Thông Tin Chính Thức — Phan Xuân Doanh Doanh:</strong><ul>` +
              `<li><strong>Vai trò:</strong> Đại diện Kinh doanh Xuất sắc Chubb Life Việt Nam (Khu vực Miền Nam 02) · Thành viên Champion Club x Elite Club · Hơn 21 năm Tư vấn Tài chính Toàn tâm.</li>` +
              `<li><strong>Hotline / Zalo 24/7:</strong> <strong>0909 022 280</strong></li>` +
              `<li><strong>Khu vực:</strong> TP. Hồ Chí Minh &amp; Tư vấn trực tuyến 1-1 toàn quốc.</li>` +
              `<li><strong>Facebook:</strong> @doanhdoanhbaohiem</li>` +
              `<li><strong>YouTube:</strong> @VươnTầmDN2025</li></ul>`,
        actions: [
          { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' },
          { label: '💬 Mở Zalo', href: 'https://zalo.me/0909022280', external: true, variant: 'pink' },
          { label: '📘 Facebook', href: 'https://www.facebook.com/doanhdoanhbaohiem/', external: true },
          { label: '▶️ YouTube', href: 'https://www.youtube.com/@V%C6%B0%C6%A1nT%E1%BA%A7mDN2025', external: true }
        ]
      };
    }

    // 11. Marathon / Pink Run / Gallery
    if (q.includes('marathon') || q.includes('pink run') || q.includes('chay') || q.includes('hinh anh') || q.includes('hanh trinh') || q.includes('superstars')) {
      return {
        html: `🏃‍♀️ Chị <strong>Phan Xuân Doanh Doanh</strong> là gương mặt quen thuộc tại <strong>Chubb Superstars Night 2026 — Own Your Light</strong>, <strong>Giải Vô Địch Quốc Gia Marathon - Báo Tiền Phong</strong> và <strong>Chubb Pink Run 2026</strong>, luôn lan tỏa tinh thần <em>“Bảo vệ toàn diện, Sống khỏe mạnh”</em>!<br><br>Anh/chị có thể bấm xem trọn bộ 12 khoảnh khắc thực tế ngay tại mục Hành Trình nhé!`,
        actions: [
          { label: '📸 Xem 12 Ảnh Hành Trình', href: '#hanh-trinh', variant: 'pink' }
        ]
      };
    }

    // 12. Greeting / Thanks
    if (q.includes('xin chao') || q === 'chao' || q.startsWith('chao ') || q === 'hi' || q === 'hello' || q.includes('alo')) {
      return {
        html: `Xin chào anh/chị! 😊 Rất vui được đồng hành cùng anh/chị tại <strong>Vươn Tầm Cùng Bạn — Phan Xuân Doanh Doanh</strong>.<br><br>Anh/chị đang quan tâm đến <strong>Bảo vệ Toàn diện</strong>, <strong>Sức khỏe &amp; Bệnh nan y</strong>, <strong>Quỹ Học vấn cho Con</strong> hay muốn <strong>tính nhanh Quỹ Bảo vệ theo thu nhập</strong> ạ?`,
        actions: [
          { label: '🛡️ Xem Giải Pháp', href: '#giai-phap' },
          { label: '🧮 Tính Quỹ Bảo Vệ', href: '#hoach-dinh' },
          { label: '💬 Chat Zalo 0909 022 280', href: 'https://zalo.me/0909022280', external: true, variant: 'pink' }
        ]
      };
    }

    if (q.includes('cam on') || q.includes('thank')) {
      return {
        html: `Cảm ơn anh/chị rất nhiều! 💙 Chúc anh/chị và gia đình luôn thật nhiều sức khỏe, bình an và vững vàng tài chính.<br><br>Bất cứ khi nào cần hỗ trợ, anh/chị cứ nhắn tại đây hoặc gọi trực tiếp chị <strong>Phan Xuân Doanh Doanh (0909 022 280)</strong> nhé!`,
        actions: [
          { label: '📞 Hotline 0909 022 280', href: 'tel:0909022280', variant: 'emerald' }
        ]
      };
    }

    // Fallback helpful response
    return {
      html: `Cảm ơn câu hỏi của anh/chị! 💡 Để được giải đáp chi tiết và thiết kế bảng minh họa sát nhất với nhu cầu gia đình, anh/chị có thể:<br><ul>` +
            `<li>Nhắn <strong>tuổi &amp; thu nhập</strong> (ví dụ: <em>"35 tuổi thu nhập 30 triệu"</em>) để tôi tính nhanh quỹ bảo vệ ngay tại đây.</li>` +
            `<li>Nhắn <strong>Số điện thoại / Zalo</strong> để chị Doanh Doanh liên hệ hỗ trợ 1-1.</li>` +
            `<li>Hoặc kết nối trực tiếp qua Hotline/Zalo <strong>0909 022 280</strong>.</li></ul>`,
      actions: [
        { label: '💬 Nhắn Zalo 0909 022 280', href: 'https://zalo.me/0909022280', external: true, variant: 'pink' },
        { label: '📞 Gọi 0909 022 280', href: 'tel:0909022280', variant: 'emerald' },
        { label: '📝 Đặt Lịch Tư Vấn', href: '#tu-van' }
      ]
    };
  }

  function handleUserChat(text) {
    const clean = (text || '').trim();
    if (!clean) return;
    appendMessage('user', escapeHtml(clean));
    if (chatbotInput) chatbotInput.value = '';

    const typingEl = showTypingIndicator();
    setTimeout(() => {
      if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
      const reply = buildBotReply(clean);
      appendMessage('bot', reply.html, reply.actions);
    }, 320);
  }

  if (chatbotToggleBtn) {
    chatbotToggleBtn.addEventListener('click', () => openChatbot());
  }
  if (chatbotCloseBtn) {
    chatbotCloseBtn.addEventListener('click', () => openChatbot(false));
  }
  if (chatbotResetBtn) {
    chatbotResetBtn.addEventListener('click', () => initChatbotGreeting());
  }
  if (chatbotForm) {
    chatbotForm.addEventListener('submit', e => {
      e.preventDefault();
      handleUserChat(chatbotInput ? chatbotInput.value : '');
    });
  }
  if (chatbotQuickReplies) {
    chatbotQuickReplies.querySelectorAll('.chatbot-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const msg = chip.getAttribute('data-msg') || chip.textContent;
        handleUserChat(msg);
      });
    });
  }

  // Global Keyboard Shortcuts (Escape for Lightbox, Confirm Modal, Chatbot, Mobile Nav)
  document.addEventListener('keydown', e => {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentGalleryIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(currentGalleryIndex + 1);
      return;
    }
    if (e.key === 'Escape') {
      if (confirmModal && confirmModal.classList.contains('active')) closeConfirmModal();
      if (chatbotPanel && chatbotPanel.classList.contains('open')) openChatbot(false);
      if (navLinks && navLinks.classList.contains('open')) setMobileMenu(false);
    }
  });
});
