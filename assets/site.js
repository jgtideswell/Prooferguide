(function () {
  // 1. Mobile Navigation Drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function setMenuOpen(isOpen) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileNav.classList.toggle('hidden', !isOpen);
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', isOpen);
      iconClose.classList.toggle('hidden', !isOpen);
    }
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const currentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 2. Analytics Consent Banner (Google Consent Mode v2)
  const CONSENT_KEY = 'pg_analytics_consent_v1';
  const banner = document.getElementById('cookie-consent-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const declineBtn = document.getElementById('cookie-decline-btn');
  const prefsTrigger = document.getElementById('cookie-prefs-trigger');

  function applyConsent(choice) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: choice === 'granted' ? 'granted' : 'denied'
      });
    }
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch (_) {
      // ignore storage errors in private browsing
    }
    if (banner) {
      banner.classList.add('hidden');
    }
  }

  let savedConsent = null;
  try {
    savedConsent = localStorage.getItem(CONSENT_KEY);
  } catch (_) {
    savedConsent = null;
  }

  if (savedConsent === 'granted' || savedConsent === 'denied') {
    if (typeof window.gtag === 'function' && savedConsent === 'granted') {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  } else if (banner) {
    banner.classList.remove('hidden');
  }

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => applyConsent('granted'));
  }
  if (declineBtn) {
    declineBtn.addEventListener('click', () => applyConsent('denied'));
  }
  if (prefsTrigger && banner) {
    prefsTrigger.addEventListener('click', () => {
      banner.classList.remove('hidden');
      if (acceptBtn) acceptBtn.focus();
    });
  }
})();
