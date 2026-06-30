/* =========================================================
   ĐẤT LÀNH RESORT — Landing Page JS
   Vanilla JS, tách từ Landing_Page.html (PROMPT 02).
   Mục lục:
     01. DOM Ready / Helpers
     02. Mobile Menu (toggle + đóng khi click link + ESC)
     03. Sticky Header State
     04. Room & Gallery Filters
     05. FAQ Accordion
     06. Room Matcher (mobile collapse)
     07. Booking Form
     08. Scroll Reveal (IntersectionObserver)
     09. CTA Marquee (clone để loop liền mạch)
     10. Parallax nhẹ (desktop)
     11. Hero Slider + Prompt 05 rAF Crossfade
     11b. Prompt 05 — Hero Scroll Expansion
     11c. Prompt 05 — Blur Word Reveal
     12. Dining Tabs (PROMPT 04)
     13. Exciting Activities (PROMPT 04)
     14. Guest Moments (PROMPT 04)
     15. Newsletter UI-only (PROMPT 04)
     16. Accessibility / Reduced Motion / Lucide icons
========================================================= */
(() => {
  'use strict';

  /* =========================================================
     01. DOM Ready / Helpers
  ========================================================= */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const header = $('.site-header');
  const mobileMenuButton = $('.mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuPanel = $('.mobile-menu-panel');
  const mobileMenuCloseButtons = $$('[data-mobile-menu-close]');
  const roomFilterButtons = $$('[data-room-filter]');
  const roomCards = $$('[data-room-cats]');
  const galleryFilterButtons = $$('[data-gallery-filter]');
  const galleryTiles = $$('[data-gallery-cats]');
  const faqItems = $$('.faq-item');
  const matcherCards = $$('.matcher-card');
  const bookingForm = document.getElementById('booking-form');
  const bookingNote = document.getElementById('booking-note');
  const consultBookingForm = document.getElementById('consult-booking-form');
  const consultBookingNote = document.getElementById('consult-booking-note');

  /* =========================================================
     02. Mobile Menu
  ========================================================= */
  const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const closeMobileMenu = () => {
    if (!mobileMenuButton || !mobileMenu) return;
    mobileMenuButton.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenu.hidden = true;
    document.body.classList.remove('is-mobile-menu-open');
  };

  if (mobileMenuButton && mobileMenu) {
    const openMobileMenu = () => {
      mobileMenuButton.setAttribute('aria-expanded', 'true');
      mobileMenu.hidden = false;
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-mobile-menu-open');
      window.requestAnimationFrame(() => {
        const closeButton = mobileMenu.querySelector('.mobile-menu-close');
        closeButton?.focus();
      });
    };

    mobileMenuButton.addEventListener('click', () => {
      const expanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobileMenu();
      else openMobileMenu();
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    mobileMenuCloseButtons.forEach((button) => {
      button.addEventListener('click', () => {
        closeMobileMenu();
        mobileMenuButton.focus();
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMobileMenu();
        mobileMenuButton.focus();
        return;
      }

      if (event.key === 'Tab' && !mobileMenu.hidden && mobileMenuPanel) {
        const focusable = $$(focusableSelector, mobileMenuPanel).filter((node) => node.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && !mobileMenu.hidden) closeMobileMenu();
    });
  }

  /* =========================================================
     03. Sticky Header State
  ========================================================= */
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* =========================================================
     04. Room & Gallery Filters
  ========================================================= */
  const setFilterState = (buttons, activeButton) => {
    buttons.forEach((button) => {
      const isActive = button === activeButton;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  };

  roomFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.roomFilter;
      setFilterState(roomFilterButtons, button);
      roomCards.forEach((card) => {
        const categories = card.dataset.roomCats || '';
        card.classList.toggle('is-filter-hidden', !(filter === 'all' || categories.includes(filter)));
      });
    });
  });

  galleryFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.galleryFilter;
      setFilterState(galleryFilterButtons, button);
      galleryTiles.forEach((tile) => {
        const categories = tile.dataset.galleryCats || '';
        tile.classList.toggle('is-filter-hidden', !(filter === 'all' || categories.includes(filter)));
      });
    });
  });

  /* =========================================================
     05. FAQ Accordion
  ========================================================= */
  faqItems.forEach((item, index) => {
    const button = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!button || !answer) return;
    if (index === 0) item.classList.add('is-open');
    button.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
      answer.classList.toggle('is-open', !isOpen);
    });
  });

  /* =========================================================
     06. Room Matcher (mở hết trên desktop, accordion trên mobile)
  ========================================================= */
  const syncMatcherCards = () => {
    const mobileView = window.innerWidth < 768;
    matcherCards.forEach((card, index) => {
      const button = card.querySelector('.matcher-toggle');
      const panel = card.querySelector('.matcher-panel');
      if (!button || !panel) return;
      if (!mobileView) {
        card.classList.add('is-open');
        panel.style.display = 'grid';
        button.setAttribute('aria-expanded', 'true');
        return;
      }
      panel.style.display = '';
      const keepOpen = index === 0;
      card.classList.toggle('is-open', keepOpen);
      button.setAttribute('aria-expanded', String(keepOpen));
    });
  };

  matcherCards.forEach((card) => {
    const button = card.querySelector('.matcher-toggle');
    if (!button) return;
    button.addEventListener('click', () => {
      if (window.innerWidth >= 768) return;
      const isOpen = card.classList.contains('is-open');
      matcherCards.forEach((item) => {
        item.classList.remove('is-open');
        const toggle = item.querySelector('.matcher-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
      card.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  if (matcherCards.length) {
    syncMatcherCards();
    window.addEventListener('resize', syncMatcherCards);
  }

  /* =========================================================
     07. Booking Form
  ========================================================= */
  if (bookingForm && bookingNote) {
    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(bookingForm);
      const checkin = data.get('checkin');
      const checkout = data.get('checkout');
      const guests = data.get('guests');

      if (!checkin || !checkout || !guests) {
        bookingNote.textContent = 'Vui lòng chọn đủ ngày ở và số khách trước khi kiểm tra phòng.';
        bookingNote.classList.remove('is-success');
        bookingNote.classList.add('is-warning');
        bookingForm.reportValidity();
        return;
      }

      bookingNote.textContent = 'Đã ghi nhận nhu cầu nghỉ dưỡng. Vui lòng gọi 0912.572.271 để được xác nhận phòng phù hợp.';
      bookingNote.classList.remove('is-warning');
      bookingNote.classList.add('is-success');
      document.getElementById('lien-he')?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }

  if (consultBookingForm && consultBookingNote) {
    consultBookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(consultBookingForm);
      const fullname = String(data.get('fullname') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const phoneDigits = phone.replace(/\D/g, '');

      consultBookingNote.classList.remove('is-warning', 'is-success');

      if (fullname.length < 2) {
        consultBookingNote.textContent = 'Vui lòng nhập họ tên để resort có thể tư vấn đúng nhu cầu.';
        consultBookingNote.classList.add('is-warning');
        consultBookingForm.querySelector('[name="fullname"]')?.focus();
        return;
      }

      if (phoneDigits.length < 8) {
        consultBookingNote.textContent = 'Vui lòng nhập số điện thoại hợp lệ để resort có thể liên hệ lại.';
        consultBookingNote.classList.add('is-warning');
        consultBookingForm.querySelector('[name="phone"]')?.focus();
        return;
      }

      consultBookingNote.textContent = 'Cảm ơn bạn. Vui lòng gọi hotline 0912.572.271 để xác nhận nhanh nhất.';
      consultBookingNote.classList.add('is-success');
    });
  }

  /* =========================================================
     08. Scroll Reveal
  ========================================================= */
  const revealNodes = $$('[data-reveal]');
  if (revealNodes.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.16 });
      revealNodes.forEach((node) => observer.observe(node));
    }
  }

  /* =========================================================
     09. CTA Marquee — lấp đủ bề rộng rồi nhân đôi nội dung trong
     cùng một track để translateX(-50%) cuộn loop liền mạch.
  ========================================================= */
  if (!prefersReducedMotion) {
    $$('.cta-marquee').forEach((marquee) => {
      const track = marquee.querySelector('.cta-marquee__track');
      if (!track) return;
      const baseItems = [...track.children];
      if (!baseItems.length) return;

      // Bản nhân bản: ẩn khỏi trợ năng + bỏ khỏi tab order (tránh link trùng).
      const addClone = (node) => {
        const clone = node.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
        track.appendChild(clone);
      };

      // Lấp thêm bản sao tới khi đủ rộng hơn khung nhìn (tránh khoảng trống).
      let guard = 0;
      while (track.scrollWidth < marquee.offsetWidth * 1.4 && guard < 12) {
        baseItems.forEach(addClone);
        guard += 1;
      }

      // Nhân đôi toàn bộ một lần nữa: track = [set][set] -> -50% liền mạch.
      [...track.children].forEach(addClone);
    });
  }

  /* =========================================================
     10. Parallax nhẹ (chỉ desktop, không touch, tôn trọng reduced-motion)
  ========================================================= */
  const parallaxNodes = $$('[data-parallax]');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (parallaxNodes.length && !prefersReducedMotion && !isTouch && window.innerWidth >= 980) {
    let ticking = false;
    const update = () => {
      const viewH = window.innerHeight;
      parallaxNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > viewH) return;
        const speed = parseFloat(node.dataset.parallaxSpeed || '0.1');
        // Tịnh tiến quanh tâm khung nhìn -> trôi nhẹ theo scroll.
        const offset = (rect.top + rect.height / 2 - viewH / 2) * -speed;
        node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    const onParallaxScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onParallaxScroll, { passive: true });
    window.addEventListener('resize', onParallaxScroll, { passive: true });
  }

  /* =========================================================
     11. Hero Slider + Prompt 05 rAF Crossfade — arrows + dots + swipe.
     Crossfade opacity bằng requestAnimationFrame (huỷ rAF cũ trước khi
     fade mới, đọc opacity hiện tại để resume mượt). Fallback: slide đầu
     hiển thị sẵn; reduced-motion: đổi ảnh tức thì, không auto.
  ========================================================= */
  const heroSlider = $('[data-hero-slider]');
  if (heroSlider) {
    const slides = $$('.hero-slide', heroSlider);
    if (slides.length > 1) {
      let current = slides.findIndex((s) => s.classList.contains('is-active'));
      if (current < 0) current = 0;

      // rAF fade helper: huỷ frame cũ của node trước khi chạy frame mới.
      const fadeRAF = new WeakMap();
      const fadeTo = (el, target, duration) => {
        const prev = fadeRAF.get(el);
        if (prev) cancelAnimationFrame(prev);
        if (prefersReducedMotion || duration <= 0) { el.style.opacity = String(target); return; }
        const start = parseFloat(el.style.opacity || (el.classList.contains('is-active') ? '1' : '0'));
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / duration, 1);
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          el.style.opacity = String(start + (target - start) * eased);
          if (p < 1) { fadeRAF.set(el, requestAnimationFrame(tick)); }
          else { fadeRAF.delete(el); }
        };
        fadeRAF.set(el, requestAnimationFrame(tick));
      };

      // Khởi tạo opacity tường minh để rAF resume đúng.
      slides.forEach((s, i) => { s.style.opacity = i === current ? '1' : '0'; });

      const dotsWrap = heroSlider.querySelector('[data-hero-dots]');
      const dots = [];
      if (dotsWrap) {
        slides.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'hero-dot' + (i === current ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Ảnh ' + (i + 1));
          dot.addEventListener('click', () => goTo(i));
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }
      const goTo = (i) => {
        const nextI = (i + slides.length) % slides.length;
        if (nextI === current) return;
        fadeTo(slides[current], 0, 620);
        fadeTo(slides[nextI], 1, 620);
        slides.forEach((s, idx) => s.classList.toggle('is-active', idx === nextI));
        dots.forEach((d, idx) => d.classList.toggle('is-active', idx === nextI));
        current = nextI;
        restart();
      };
      const next = () => goTo(current + 1);
      const prev = () => goTo(current - 1);
      heroSlider.querySelector('[data-hero-next]')?.addEventListener('click', next);
      heroSlider.querySelector('[data-hero-prev]')?.addEventListener('click', prev);

      let timer = null;
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const restart = () => {
        if (prefersReducedMotion) return;
        stop();
        timer = setInterval(next, 5500);
      };
      heroSlider.addEventListener('mouseenter', stop);
      heroSlider.addEventListener('mouseleave', restart);
      // Swipe đơn giản trên mobile.
      let startX = null;
      heroSlider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
      heroSlider.addEventListener('touchend', (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
        startX = null;
      }, { passive: true });
      restart();
    }
  }

  /* =========================================================
     11b. Prompt 05 — Hero Scroll Expansion (chỉ desktop, non-touch).
     Media frame scale 0.94→1.06 + copy trôi/mờ nhẹ theo progress.
     progress = clamp((-rect.top) / (height - viewportH), 0, 1).
     Mobile / reduced-motion / touch: bỏ qua (CSS để scale = 1).
  ========================================================= */
  const heroSection = $('[data-hero]');
  const heroExpandOK = heroSection && !prefersReducedMotion &&
    !window.matchMedia('(hover: none), (pointer: coarse)').matches &&
    window.matchMedia('(min-width: 981px)').matches;
  if (heroExpandOK) {
    let ticking = false;
    const updateHero = () => {
      const rect = heroSection.getBoundingClientRect();
      const range = heroSection.offsetHeight - window.innerHeight;
      const progress = range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 0;
      heroSection.style.setProperty('--hero-progress', progress.toFixed(4));
      heroSection.style.setProperty('--hero-scale', (0.94 + 0.12 * progress).toFixed(4));
      ticking = false;
    };
    const onHeroScroll = () => { if (!ticking) { ticking = true; window.requestAnimationFrame(updateHero); } };
    updateHero();
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    window.addEventListener('resize', onHeroScroll, { passive: true });
  }

  /* =========================================================
     11c. Prompt 05 — Blur Word Reveal cho H1 hero.
     Tách từng word thành <span class="hw"> (giữ space), gán --wi để
     stagger. Fallback: nếu JS không chạy, H1 vẫn hiển thị (plain text).
  ========================================================= */
  const heroTitle = $('[data-hero-title]');
  if (heroTitle && !prefersReducedMotion) {
    let wi = 0;
    $$('.hero-line', heroTitle).forEach((line) => {
      const words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      words.forEach((word, idx) => {
        const span = document.createElement('span');
        span.className = 'hw';
        span.style.setProperty('--wi', String(wi++));
        span.textContent = word;
        line.appendChild(span);
        if (idx < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
    });
    heroTitle.classList.add('is-split');
    // bật animation ở frame kế để transition/anim khởi chạy từ trạng thái ẩn.
    window.requestAnimationFrame(() => heroTitle.classList.add('is-ready'));
  }

  /* =========================================================
     12. Dining Tabs (PROMPT 04) — fade panel theo tab.
  ========================================================= */
  const dining = $('[data-dining]');
  if (dining) {
    const tabs = $$('.dining-tab', dining);
    const panels = $$('.dining-panel', dining);
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = tab.dataset.diningTab;
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => p.classList.toggle('is-active', p.dataset.diningPanel === idx));
      });
    });
  }

  /* =========================================================
     13. Exciting Activities (PROMPT 04) — menu đổi capsule + floating card.
     Dữ liệu dùng ảnh thật hiện có; fallback: item đầu render sẵn trong HTML.
  ========================================================= */
  const activities = $('[data-activities]');
  if (activities) {
    const ACT = [
      { top: '../assets/image_2_faf8sm.png', bottom: '../assets/image_3_ciwpy9.jpg',
        topAlt: 'Khung cảnh biển và hàng dừa La Gi gần Đất Lành Resort',
        bottomAlt: 'Khoảng thư giãn bên hồ bơi ngoài trời của resort',
        index: '01', title: 'Dạo biển La Gi',
        text: 'Bắt đầu ngày với gió biển sớm, ánh sáng dịu và cảm giác bình yên rất riêng của bờ biển Bình Thuận.' },
      { top: '../assets/image_3_ciwpy9.jpg', bottom: '../assets/image_2_faf8sm.png',
        topAlt: 'Hồ bơi ngoài trời thoáng đãng tại Đất Lành Resort',
        bottomAlt: 'Khung cảnh xanh mát quanh khuôn viên resort',
        index: '02', title: 'Thư giãn bên hồ bơi',
        text: 'Một khoảng dừng dễ chịu cho gia đình hoặc cặp đôi khi muốn giữ ngày nghỉ nhẹ, không quá vội.' },
      { top: '../assets/image_4_ciwpy9.jpg', bottom: '../assets/image_2_faf8sm.png',
        topAlt: 'Sân tennis trong khuôn viên Đất Lành Resort',
        bottomAlt: 'Không gian xanh ngoài trời tại resort',
        index: '03', title: 'Vận động với sân Tennis',
        text: 'Một nhịp vận động vừa phải cho buổi sáng nhiều nắng hoặc khi muốn đổi không khí trong ngày nghỉ.' },
      { top: '../assets/image_5_ciwpy9.jpg', bottom: '../assets/image_3_ciwpy9.jpg',
        topAlt: 'Nhà hàng phục vụ đặc sản địa phương vùng biển La Gi',
        bottomAlt: 'Không gian thư giãn bên hồ bơi của resort',
        index: '04', title: 'Ẩm thực địa phương',
        text: 'Kết ngày bằng bữa tối ấm vị biển, mang theo dấu ấn ẩm thực La Gi - Bình Thuận.' },
    ];
    const links = $$('.activity-link', activities);
    const imgTop = activities.querySelector('[data-activity-img-top]');
    const imgBottom = activities.querySelector('[data-activity-img-bottom]');
    const elIndex = activities.querySelector('[data-activity-index]');
    const elTitle = activities.querySelector('[data-activity-title]');
    const elText = activities.querySelector('[data-activity-text]');
    const visual = activities.querySelector('.activities-visual');
    const setActivity = (i) => {
      const data = ACT[i];
      if (!data) return;
      const apply = () => {
        if (imgTop) { imgTop.src = data.top; imgTop.alt = data.topAlt; }
        if (imgBottom) { imgBottom.src = data.bottom; imgBottom.alt = data.bottomAlt; }
        if (elIndex) elIndex.textContent = data.index;
        if (elTitle) elTitle.textContent = data.title;
        if (elText) elText.textContent = data.text;
        if (visual) visual.classList.remove('is-swapping');
      };
      if (visual && !prefersReducedMotion) {
        visual.classList.add('is-swapping');
        window.setTimeout(apply, 180);
      } else {
        apply();
      }
      links.forEach((l, idx) => {
        const on = idx === i;
        l.classList.toggle('is-active', on);
        l.setAttribute('aria-selected', String(on));
      });
    };
    links.forEach((link, i) => {
      link.addEventListener('click', () => setActivity(i));
      link.addEventListener('mouseenter', () => { if (window.innerWidth >= 980) setActivity(i); });
    });
  }

  /* =========================================================
     14. Guest Moments (PROMPT 04) — fade giữa các câu brand-safe.
     KHÔNG phải review khách thật.
  ========================================================= */
  const moments = $('[data-moments]');
  if (moments) {
    const MSGS = [
      'Một kỳ nghỉ nhẹ nhàng bắt đầu từ không gian xanh, tiếng biển và những bữa ăn bên người thân.',
      'Buổi sáng bên hồ bơi, buổi chiều dạo biển — nhịp nghỉ dưỡng chậm rãi rất riêng của La Gi.',
      'Giữa hàng dừa và gió biển Bình Thuận, thời gian như trôi dịu dàng hơn.',
    ];
    const textEl = moments.querySelector('[data-moments-text]');
    const dotsWrap = moments.querySelector('[data-moments-dots]');
    const quote = moments.querySelector('.moments-quote');
    if (textEl && MSGS.length > 1) {
      let idx = 0;
      const dots = [];
      if (dotsWrap) {
        MSGS.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'moments-dot' + (i === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Câu ' + (i + 1));
          dot.addEventListener('click', () => show(i, true));
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }
      const show = (i, manual) => {
        idx = (i + MSGS.length) % MSGS.length;
        const swap = () => {
          textEl.textContent = MSGS[idx];
          if (quote) quote.classList.remove('is-fading');
        };
        if (quote && !prefersReducedMotion) {
          quote.classList.add('is-fading');
          window.setTimeout(swap, 260);
        } else { swap(); }
        dots.forEach((d, di) => d.classList.toggle('is-active', di === idx));
        if (manual) restart();
      };
      let timer = null;
      const restart = () => {
        if (prefersReducedMotion) return;
        if (timer) clearInterval(timer);
        timer = setInterval(() => show(idx + 1), 6000);
      };
      restart();
    }
  }

  /* =========================================================
     15. Newsletter (PROMPT 04) — UI only, không gửi thật.
  ========================================================= */
  const newsletter = $('[data-newsletter]');
  if (newsletter) {
    const note = newsletter.querySelector('[data-newsletter-note]');
    newsletter.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = newsletter.querySelector('input[type="email"]');
      const value = (input?.value || '').trim();
      if (!note) return;
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!valid) {
        note.textContent = 'Vui lòng nhập email hợp lệ.';
        note.classList.remove('is-success');
        note.classList.add('is-warning');
        return;
      }
      note.textContent = 'Cảm ơn bạn! Chúng tôi sẽ gửi thông tin tới ' + value + '.';
      note.classList.remove('is-warning');
      note.classList.add('is-success');
      if (input) input.value = '';
    });
  }

  /* =========================================================
     16. Accessibility / Lucide icons
  ========================================================= */
  if (window.lucide) {
    window.lucide.createIcons();
  }

  /* =========================================================
     19. Prompt 07 — Bidirectional Section Motion Replay
     Source of truth for Prompt 06/07 section hooks. Hero is skipped.
  ========================================================= */
  const prompt07Profiles = [
    { selector: '#gioi-thieu', profile: 'split' },
    { selector: '#tien-ich', profile: 'card-cascade' },
    { selector: '#quy-trinh', profile: 'step-line' },
    { selector: '#am-thuc', profile: 'tabs-cross' },
    { selector: '#phong-nghi', profile: 'room-grid' },
    { selector: '#trai-nghiem', profile: 'activity-capsule' },
    { selector: '#dich-vu', profile: 'service-lift' },
    { selector: '.contact-marquee-link', profile: 'marquee-band' },
    { selector: '#dat-phong', profile: 'cta-focus' },
    { selector: '#vi-tri', profile: 'location-split' },
    { selector: '#khoanh-khac', profile: 'quote-soft' },
    { selector: '#cam-nang', profile: 'blog-stack' },
    { selector: '#footer', profile: 'footer-rise' },
  ]
    .map(({ selector, profile }) => ({ section: $(selector), profile }))
    .filter(({ section }) => section && !section.closest('[data-hero]'));

  let lastScrollY = window.scrollY;
  let scrollDirection = 'down';
  const updateScrollDirection = () => {
    const currentY = window.scrollY;
    scrollDirection = currentY < lastScrollY ? 'up' : 'down';
    lastScrollY = currentY;
  };
  updateScrollDirection();
  window.addEventListener('scroll', updateScrollDirection, { passive: true });

  const motionProfileClass = (profile) => `motion-${profile}`;
  const clearMotionDirection = (node) => {
    node.classList.remove('is-entering-down', 'is-entering-up');
  };

  const setPrompt07MotionHook = (node, type, delay) => {
    if (!node || node.closest('[data-hero]')) return;
    node.setAttribute(`data-motion-${type}`, '');
    node.style.setProperty('--motion-delay', `${delay}ms`);
  };

  const isFarOutsideViewport = (node) => {
    const rect = node.getBoundingClientRect();
    const buffer = Math.min(160, Math.max(80, window.innerHeight * 0.14));
    return rect.bottom < -buffer || rect.top > window.innerHeight + buffer;
  };

  const revealMotionNode = (node) => {
    if (!node || node.classList.contains('is-motion-visible')) return;
    clearMotionDirection(node);
    node.classList.add(scrollDirection === 'up' ? 'is-entering-up' : 'is-entering-down');
    window.requestAnimationFrame(() => node.classList.add('is-motion-visible'));
  };

  const resetMotionNode = (node) => {
    if (!node || !isFarOutsideViewport(node)) return;
    node.classList.remove('is-motion-visible');
    clearMotionDirection(node);
  };

  if (prompt07Profiles.length) {
    prompt07Profiles.forEach(({ section, profile }) => {
      section.setAttribute('data-motion-section', '');
      section.setAttribute('data-motion-profile', profile);
      section.classList.add(motionProfileClass(profile));

      const titles = [
        ...$$('.section-heading-row', section),
        ...$$('.about-title', section),
        ...$$('.moments-section > .section-chip', section),
        ...$$('.footer-newsletter__copy h2', section),
        ...$$('.contact-marquee', section),
      ];
      titles.forEach((node, index) => setPrompt07MotionHook(node, 'title', index * 70));

      const items = [
        ...$$('.section-intro', section),
        ...$$('.about-lead', section),
        ...$$('.about-stats', section),
        ...$$('.filter-bar', section),
        ...$$('.text-link', section),
        ...$$('.dining-tabs', section),
        ...$$('.activities-menu .activity-link', section),
        ...$$('.midcta-panel p', section),
        ...$$('.midcta-actions a', section),
        ...$$('.moments-dots', section),
        ...$$('.footer-newsletter__copy p', section),
        ...$$('.footer-bottom', section),
      ];
      items.forEach((node, index) => setPrompt07MotionHook(node, 'item', 110 + index * 75));

      const imageNodes = [
        ...$$('.about-visual-frame', section),
        ...$$('.amenity-image', section),
        ...$$('.room-card-media', section),
        ...$$('.dining-panel.is-active .dining-panel__media', section),
        ...$$('.activities-capsules', section),
        ...$$('.service-card__media', section),
        ...$$('.guide-card__media', section),
        ...$$('.map-surface', section),
      ];
      imageNodes.forEach((node, index) => setPrompt07MotionHook(node, 'image', 130 + index * 85));

      const cards = [
        ...$$('.about-visual', section),
        ...$$('.about-copy', section),
        ...$$('.amenity-card', section),
        ...$$('.process-step', section),
        ...$$('.dining-grid', section),
        ...$$('.room-card', section),
        ...$$('.activities-visual', section),
        ...$$('.service-card', section),
        ...$$('.midcta-panel', section),
        ...$$('.contact-card', section),
        ...$$('.map-card', section),
        ...$$('.moments-quote', section),
        ...$$('.guide-card', section),
        ...$$('.footer-newsletter', section),
        ...$$('.footer-col', section),
      ];
      cards.forEach((node, index) => setPrompt07MotionHook(node, 'card', 170 + index * 85));
    });

    const motionNodes = $$('[data-motion-title], [data-motion-item], [data-motion-card], [data-motion-image]');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      document.body.classList.add('motion-ready', 'motion-reduced');
      motionNodes.forEach((node) => node.classList.add('is-motion-visible'));
      prompt07Profiles.forEach(({ section }) => section.classList.add('is-motion-section-visible'));
    } else {
      document.body.classList.add('motion-ready');
      let resetFrame = 0;
      const resetOutsideMotionNodes = () => {
        if (resetFrame) return;
        resetFrame = window.requestAnimationFrame(() => {
          resetFrame = 0;
          motionNodes.forEach(resetMotionNode);
        });
      };
      window.addEventListener('scroll', resetOutsideMotionNodes, { passive: true });

      const motionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.closest('[data-motion-section]')?.classList.add('is-motion-section-visible');
            revealMotionNode(entry.target);
            return;
          }
          resetMotionNode(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: [0, 0.08, 0.18] });

      motionNodes.forEach((node) => {
        motionObserver.observe(node);
        const rect = node.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) revealMotionNode(node);
      });
      resetOutsideMotionNodes();
    }
  }

  /* =========================================================
     20. Prompt 07 — Header Artifact/Scroll State Guard
  ========================================================= */
  if (header) {
    const syncPrompt07Header = () => {
      header.dataset.prompt06Header = 'clean';
      header.dataset.prompt07Header = 'clean';
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      const shell = header.querySelector('.header-shell');
      if (shell) {
        header.style.setProperty('--prompt06-header-height', `${Math.round(header.getBoundingClientRect().height)}px`);
        shell.style.setProperty('--prompt06-shell-height', `${Math.round(shell.getBoundingClientRect().height)}px`);
      }
    };
    syncPrompt07Header();
    window.addEventListener('scroll', syncPrompt07Header, { passive: true });
    window.addEventListener('resize', syncPrompt07Header, { passive: true });
  }
})();
