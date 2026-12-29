(() => {
  // Always open at the top on page load/refresh and keep URL clean without hash
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  window.addEventListener('load', () => window.scrollTo(0, 0));

  // Smooth scroll for in-page links positioned accurately below sticky header without #hash
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navDropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
  const mobileSubmenus = Array.from(document.querySelectorAll('.mobile-submenu'));
  let menuOpenScrollY = window.scrollY;

  function hasOpenMenus() {
    return Boolean(
      mobileDrawer?.classList.contains('open') ||
      mobileSubmenus.some((sub) => sub.classList.contains('open')) ||
      navDropdowns.some(
        (dd) => dd.classList.contains('open') || (!dd.classList.contains('scroll-dismissed') && dd.matches(':hover'))
      )
    );
  }

  function closeAllMenus({ dismissHover = false } = {}) {
    if (mobileDrawer?.classList.contains('open')) {
      mobileDrawer.classList.remove('open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    }
    mobileSubmenus.forEach((sub) => {
      if (sub.classList.contains('open')) {
        sub.classList.remove('open');
        sub.querySelector('.mobile-sub-trigger')?.setAttribute('aria-expanded', 'false');
      }
    });
    navDropdowns.forEach((dd) => {
      if (dd.classList.contains('open')) {
        dd.classList.remove('open');
        dd.querySelector('.nav-drop-trigger')?.setAttribute('aria-expanded', 'false');
      }
      if (dismissHover) {
        dd.classList.add('scroll-dismissed');
      }
    });
  }

  function replaySectionTitle(sectionEl) {
    if (reducedMotion) return;
    const headReveal = sectionEl.querySelector('.section-head.reveal, .contact-card.reveal');
    if (!headReveal) return;
    headReveal.classList.remove('visible');
    void headReveal.offsetWidth;
    requestAnimationFrame(() => headReveal.classList.add('visible'));
  }

  function scrollToElement(el) {
    const headerEl = document.querySelector('.site-header');
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 68;
    const extraOffset = el.classList.contains('build-card') || el.id === 'technical-skills' ? 16 : 0;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - headerHeight - extraOffset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    const parentSection = el.closest('section') || el;
    replaySectionTitle(parentSection);
  }

  navDropdowns.forEach((dd) => {
    const trigger = dd.querySelector('.nav-drop-trigger');
    dd.addEventListener('mouseenter', () => {
      menuOpenScrollY = window.scrollY;
    });
    dd.addEventListener('mouseleave', () => {
      dd.classList.remove('scroll-dismissed');
    });
    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      dd.classList.remove('scroll-dismissed');
      const willOpen = !dd.classList.contains('open');
      navDropdowns.forEach((other) => {
        if (other !== dd) {
          other.classList.remove('open');
          other.querySelector('.nav-drop-trigger')?.setAttribute('aria-expanded', 'false');
        }
      });
      dd.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) menuOpenScrollY = window.scrollY;
    });
  });

  mobileSubmenus.forEach((sub) => {
    const trigger = sub.querySelector('.mobile-sub-trigger');
    trigger?.addEventListener('click', () => {
      const isOpen = sub.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) menuOpenScrollY = window.scrollY;
    });
  });

  document.addEventListener('click', (e) => {
    navDropdowns.forEach((dd) => {
      if (!dd.contains(e.target)) {
        dd.classList.remove('open');
        dd.querySelector('.nav-drop-trigger')?.setAttribute('aria-expanded', 'false');
      }
    });
    if (
      mobileDrawer?.classList.contains('open') &&
      !mobileDrawer.contains(e.target) &&
      !mobileBtn?.contains(e.target)
    ) {
      closeAllMenus();
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      closeAllMenus({ dismissHover: true });
      if (id === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.closest('.reveal')?.classList.add('visible');
        scrollToElement(target);
        if (anchor.dataset.buildTarget || anchor.dataset.highlightTarget) {
          document.querySelectorAll('.build-card.is-highlighted, .tech-skills-card.is-highlighted').forEach((c) => {
            c.classList.remove('is-highlighted');
          });
          target.classList.add('is-highlighted');
          setTimeout(() => target.classList.remove('is-highlighted'), 1800);
        }
        if (anchor.dataset.prefillTopic) {
          const topicInput = document.querySelector('#contact-form input[name="topic"]');
          if (topicInput) topicInput.value = anchor.dataset.prefillTopic;
        }
      }
    });
  });

  const root = document.documentElement;
  const toast = document.getElementById('toast');

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Light / Dark Theme
  const savedTheme = localStorage.getItem('sg-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('sg-theme', next);
  });

  // Mobile Menu
  mobileBtn?.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('open');
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      menuOpenScrollY = window.scrollY;
    } else {
      mobileSubmenus.forEach((sub) => {
        sub.classList.remove('open');
        sub.querySelector('.mobile-sub-trigger')?.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // Print CV
  document.getElementById('print-cv-btn')?.addEventListener('click', () => window.print());

  // Profile Photo Fallback
  const photo = document.getElementById('profile-photo');
  const avatarFallback = document.getElementById('avatar-fallback');
  if (photo) {
    let attempt = 0;
    photo.addEventListener('error', () => {
      attempt += 1;
      if (attempt === 1 && photo.dataset.fallback1) {
        photo.src = photo.dataset.fallback1;
      } else if (attempt === 2 && photo.dataset.fallback2) {
        photo.src = photo.dataset.fallback2;
      } else {
        photo.hidden = true;
        if (avatarFallback) avatarFallback.hidden = false;
      }
    });
  }

  // Tactile 3D Tilt on Cards & Portrait
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const max = parseFloat(card.dataset.tiltMax || '6');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `rotateX(${(-y * max * 2).toFixed(2)}deg) rotateY(${(x * max * 2).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  // Scroll Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // Creative Overlapping Scroll Depth for Hero Sheet + Back-to-Top Arrow
  const heroSheet = document.querySelector('.sheet-1');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (hasOpenMenus() && Math.abs(window.scrollY - menuOpenScrollY) > 4) {
      closeAllMenus({ dismissHover: true });
    }
    if ((heroSheet || scrollTopBtn) && !scrollTicking) {
      window.requestAnimationFrame(() => {
        if (scrollTopBtn) {
          scrollTopBtn.classList.toggle('visible', window.scrollY > 260);
        }
        if (!reducedMotion && heroSheet) {
          const y = Math.min(window.scrollY, 520);
          if (window.innerWidth >= 981 && window.innerHeight >= 700) {
            const scale = 1 - (y / 520) * 0.045;
            const opacity = 1 - (y / 520) * 0.35;
            heroSheet.style.transform = `scale(${scale.toFixed(4)})`;
            heroSheet.style.opacity = `${opacity.toFixed(3)}`;
          } else {
            heroSheet.style.transform = '';
            heroSheet.style.opacity = '';
          }
        }
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  // Design Category Filter
  const filterChips = document.querySelectorAll('.filter-chip');
  const designGrid = document.getElementById('design-grid');
  const designCards = document.querySelectorAll('.design-card');

  function applyDesignFilter(filter) {
    let visibleCount = 0;
    designCards.forEach((card) => {
      const cats = (card.dataset.category || '').split(' ');
      const show = filter === 'all' || cats.includes(filter);
      card.classList.toggle('hidden-card', !show);
      if (show) {
        visibleCount += 1;
        card.classList.add('visible');
      }
    });
    if (designGrid) {
      designGrid.classList.toggle('is-all-view', filter === 'all');
      designGrid.classList.toggle('is-single-item', filter !== 'all' && visibleCount === 1);
      designGrid.classList.toggle('is-two-items', filter !== 'all' && visibleCount === 2);
    }
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      applyDesignFilter(chip.dataset.filter || 'all');
    });
  });

  // Resume download feedback + mobile drawer close
  document.querySelectorAll('.nav-resume-link, .mobile-resume-link').forEach((link) => {
    link.addEventListener('click', () => {
      closeAllMenus({ dismissHover: true });
      showToast('Downloading Sakthivel G Resume (PNG)...');
    });
  });

  // Copy
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        showToast(`Copied: ${btn.dataset.copy}`);
      } catch {
        showToast(btn.dataset.copy);
      }
    });
  });

  // Contact Form
  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const subject = encodeURIComponent(`[Portfolio] ${data.get('topic')} — ${data.get('name')}`);
    const body = encodeURIComponent(`Hi Sakthivel,\n\nFrom: ${data.get('name')}\n\n${data.get('message')}`);
    window.location.href = `mailto:gsakthideisnger@gmail.com?subject=${subject}&body=${body}`;
  });

  // Modals
  function openModal(modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal.open').forEach((m) => {
      m.classList.remove('open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeAllMenus({ dismissHover: true });
    }
  });

  // Download / Install Modal & Portfolio PWA Install
  const dlModal = document.getElementById('download-modal');
  const dlTitle = document.getElementById('dl-title');
  const dlAppIconWrap = document.getElementById('dl-app-icon-wrap');
  const dlQr = document.getElementById('dl-qr');
  const dlDeviceTip = document.getElementById('dl-device-tip');
  const dlNotes = document.getElementById('dl-notes');
  const dlOpenLink = document.getElementById('dl-open-link');
  const dlCopyBtn = document.getElementById('dl-copy-btn');
  const installPortfolioBtn = document.getElementById('install-portfolio-btn');
  const mobileInstallBtn = document.getElementById('mobile-install-btn');
  let activeUrl = '';
  let deferredInstallPrompt = null;

  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    closeAllModals();
    showToast('App installed! Sakthivel G added to your home screen.');
  });

  function getDeviceInstallTip(isSelfPortfolio = false) {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) {
      return isSelfPortfolio
        ? 'On iPhone/iPad Safari: tap the Share button ↑, then tap "Add to Home Screen" to save Sakthivel G with his photo logo.'
        : 'On iPhone/iPad: open the app in Safari, tap Share ↑, then tap "Add to Home Screen".';
    }
    if (/Android/i.test(ua)) {
      return isSelfPortfolio
        ? 'On Android Chrome: tap the browser menu ⋮ → "Install app" or "Add to Home screen" to add Sakthivel G to your home screen.'
        : 'On Android: tap "Open & Install ↗" below, then tap the app\'s Install button or Chrome menu ⋮ → "Install app".';
    }
    return isSelfPortfolio
      ? 'On Desktop Chrome/Edge: click the Install icon in the address bar (or scan the QR code below on mobile) to add Sakthivel G to your home screen.'
      : 'On Desktop Chrome/Edge: click "Open & Install ↗" and click the install icon in the address bar, or scan the QR code for mobile.';
  }

  async function triggerPortfolioInstall() {
    closeAllMenus({ dismissHover: true });
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (isStandalone) {
      showToast('Sakthivel G app is already installed!');
      return;
    }

    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          return;
        }
      } catch {
        // Fall through to visual install modal
      }
    }

    const portfolioUrl = /^https?:$/.test(window.location.protocol)
      ? window.location.origin
      : 'https://sakthivelg.vercel.app/';
    activeUrl = portfolioUrl;
    dlTitle.textContent = 'Sakthivel G — Portfolio App';
    if (dlAppIconWrap) dlAppIconWrap.hidden = false;
    if (dlDeviceTip) dlDeviceTip.textContent = getDeviceInstallTip(true);
    dlNotes.textContent = 'Adds this portfolio directly to your home screen or desktop using Sakthivel G’s circular portrait logo.';
    if (dlOpenLink) dlOpenLink.hidden = true;
    dlQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=176x176&data=${encodeURIComponent(portfolioUrl)}`;
    openModal(dlModal);
  }

  installPortfolioBtn?.addEventListener('click', triggerPortfolioInstall);
  mobileInstallBtn?.addEventListener('click', triggerPortfolioInstall);

  document.querySelectorAll('[data-download-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeUrl = btn.dataset.downloadUrl;
      dlTitle.textContent = btn.dataset.downloadTitle;
      if (dlAppIconWrap) dlAppIconWrap.hidden = true;
      if (dlOpenLink) {
        dlOpenLink.hidden = false;
        dlOpenLink.href = activeUrl;
      }
      if (dlDeviceTip) dlDeviceTip.textContent = getDeviceInstallTip(false);
      dlNotes.textContent = btn.dataset.downloadNotes;
      dlQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=176x176&data=${encodeURIComponent(activeUrl)}`;
      openModal(dlModal);
    });
  });

  dlCopyBtn?.addEventListener('click', async () => {
    if (!activeUrl) return;
    try {
      await navigator.clipboard.writeText(activeUrl);
      showToast('Link copied');
    } catch {
      showToast(activeUrl);
    }
  });

  // Screenshot Lightbox
  const lbModal = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');

  document.querySelectorAll('[data-lightbox-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lbImg.src = btn.dataset.lightboxImg;
      lbCaption.textContent = btn.dataset.lightboxTitle;
      openModal(lbModal);
    });
  });
})();
