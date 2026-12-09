const SITE_ORIGIN = 'https://prooferguide.com';
const OG_IMAGE = `${SITE_ORIGIN}/assets/og-image.png`;
const LOGO_PNG = `${SITE_ORIGIN}/assets/logo.png`;
const GA_ID = 'G-QTET4TZ8GB';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogTitle,
  jsonLdBlocks = [],
  noindex = false
}) {
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const shareTitle = ogTitle || title;
  const schemas = jsonLdBlocks
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n  </script>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${canonicalUrl}">`}

  <!-- Open Graph -->
  <meta property="og:site_name" content="ProoferGuide">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${escapeHtml(shareTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="ProoferGuide Dough Proofer and Fermentation Equipment Spec Index">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${canonicalUrl}">
  <meta name="twitter:title" content="${escapeHtml(shareTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">

  <!-- Favicon & App Icons -->
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="apple-touch-icon" href="/assets/logo.png">

  <!-- Fonts & Compiled Stylesheet -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700;800&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/styles.css">

  <!-- Google Analytics (Consent Mode v2 default: denied until accepted) -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', '${GA_ID}', { anonymize_ip: true });
  </script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
${schemas ? '\n  <!-- Structured Data -->\n' + schemas : ''}
</head>`;
}

function renderHeader(activeSection = 'home') {
  const navClass = (key) =>
    activeSection === key
      ? 'text-brand-600 font-semibold transition-colors'
      : 'text-stone-700 hover:text-brand-600 transition-colors';

  return `  <!-- Skip to Main Content -->
  <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-900 focus:text-white focus:font-semibold focus:shadow-lg">
    Skip to main content
  </a>

  <!-- Unified Navigation Header -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center gap-2.5">
          <a href="/" class="flex items-center gap-2.5 group">
            <img src="/assets/favicon.svg" alt="" width="32" height="32" class="w-8 h-8 rounded-lg shadow-sm">
            <span class="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-brand-900">
              Proofer<span class="text-brand-accent">Guide</span>
            </span>
          </a>
          <span class="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-800 px-2 py-0.5 rounded border border-brand-200">Spec Index</span>
        </div>

        <nav class="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Primary">
          <a href="/#matrix" class="${navClass('matrix')}">Comparison Matrix</a>
          <a href="/#calculator" class="${navClass('calculator')} inline-flex items-center gap-1.5">
            <svg class="w-4 h-4 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
            DDT Calculator
          </a>
          <a href="/#buying-guide" class="${navClass('buying-guide')}">Buyer's Guide</a>
          <a href="/guides/" class="${activeSection === 'guides' ? 'bg-brand-accent text-white' : 'text-brand-700 bg-brand-100 hover:bg-brand-200'} px-3.5 py-1.5 rounded-lg font-bold transition-colors">
            Guides &rarr;
          </a>
        </nav>

        <!-- Mobile Menu Toggle -->
        <div class="flex items-center gap-2 md:hidden">
          <a href="/guides/" class="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-brand-100 text-brand-800 hover:bg-brand-200 transition-colors">
            Guides
          </a>
          <button type="button" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="Toggle navigation menu" class="p-2 rounded-lg text-stone-700 hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-brand-accent">
            <svg id="menu-icon-open" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
            <svg id="menu-icon-close" class="w-6 h-6 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <nav id="mobile-nav" class="hidden md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1 shadow-lg" aria-label="Mobile Navigation">
      <a href="/" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">Home</a>
      <a href="/#matrix" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">Equipment Comparison Matrix</a>
      <a href="/#calculator" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">DDT &amp; Proofing Time Calculator</a>
      <a href="/bake-schedule.html" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">Reverse Bake-Schedule Planner</a>
      <a href="/hydration-calculator.html" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">Hydration &amp; Baker's % Calculator</a>
      <a href="/fridge-charts.html" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">Printable Fridge Charts</a>
      <a href="/about.html" class="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-brand-50 hover:text-brand-600">About &amp; Methodology</a>
      <a href="/guides/" class="block px-3 py-2 rounded-lg text-sm font-bold text-brand-700 bg-brand-50 hover:bg-brand-100">Proofing Guides &rarr;</a>
    </nav>
  </header>`;
}

function renderFooter() {
  return `  <!-- Unified Site Footer -->
  <footer class="bg-brand-900 text-stone-300 py-12 border-t border-brand-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <a href="/" class="inline-flex items-center gap-2.5 mb-3">
            <img src="/assets/favicon.svg" alt="" width="28" height="28" class="w-7 h-7 rounded-md">
            <span class="font-heading font-bold text-lg text-white">Proofer<span class="text-brand-400">Guide</span></span>
          </a>
          <p class="text-sm text-stone-300 leading-relaxed">
            Independent dough proofer spec index, thermal fermentation science, and DDT tools for artisan bakers.
          </p>
          <p class="mt-3 text-xs text-stone-400">
            Contact: <a href="mailto:hello@prooferguide.com" class="text-brand-400 hover:text-white underline transition-colors">hello@prooferguide.com</a>
          </p>
        </div>

        <div>
          <h2 class="text-xs font-bold text-white uppercase tracking-wider mb-3">Tools &amp; Specs</h2>
          <ul class="space-y-2 text-sm">
            <li><a href="/#matrix" class="text-stone-300 hover:text-white transition-colors">Equipment Comparison Matrix</a></li>
            <li><a href="/#calculator" class="text-stone-300 hover:text-white transition-colors">DDT Water Temp Calculator</a></li>
            <li><a href="/bake-schedule.html" class="text-stone-300 hover:text-white transition-colors">Reverse Bake-Schedule Planner</a></li>
            <li><a href="/hydration-calculator.html" class="text-stone-300 hover:text-white transition-colors">Hydration &amp; Baker's % Calculator</a></li>
            <li><a href="/fridge-charts.html" class="text-stone-300 hover:text-white transition-colors">Printable Sourdough Fridge Charts</a></li>
          </ul>
        </div>

        <div>
          <h2 class="text-xs font-bold text-white uppercase tracking-wider mb-3">Popular Guides</h2>
          <ul class="space-y-2 text-sm">
            <li><a href="/guides/brod-and-taylor-folding-proofer-setup-guide.html" class="text-stone-300 hover:text-white transition-colors">Brød &amp; Taylor FP-105 Setup</a></li>
            <li><a href="/guides/sourdough-home-temperature-scheduling-guide.html" class="text-stone-300 hover:text-white transition-colors">Sourdough Home Schedules</a></li>
            <li><a href="/guides/banneton-proofing-basket-sizing-care-guide.html" class="text-stone-300 hover:text-white transition-colors">Banneton Sizing &amp; Care</a></li>
            <li><a href="/guides/diy-proofing-box-seedling-mat-thermostat-build.html" class="text-stone-300 hover:text-white transition-colors">DIY Seedling Mat Proofer</a></li>
          </ul>
        </div>

        <div>
          <h2 class="text-xs font-bold text-white uppercase tracking-wider mb-3">Site &amp; Legal</h2>
          <ul class="space-y-2 text-sm">
            <li><a href="/" class="text-stone-300 hover:text-white transition-colors">Home</a></li>
            <li><a href="/guides/" class="text-stone-300 hover:text-white transition-colors">Proofing Guides Directory</a></li>
            <li><a href="/about.html" class="text-stone-300 hover:text-white transition-colors">About &amp; Methodology</a></li>
            <li><a href="/privacy-policy.html" class="text-stone-300 hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="/terms.html" class="text-stone-300 hover:text-white transition-colors">Terms of Use</a></li>
            <li><button type="button" id="cookie-prefs-trigger" class="text-stone-300 hover:text-white transition-colors text-left">Cookie Preferences</button></li>
          </ul>
        </div>
      </div>

      <div class="pt-8 border-t border-brand-800 text-xs text-stone-400 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>ProoferGuide is an independent baking science and equipment resource. As an Amazon Associate I earn from qualifying purchases.</p>
        <p>&copy; 2026 ProoferGuide.com. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <!-- Lightweight Analytics Consent Banner -->
  <aside id="cookie-consent-banner" aria-label="Cookie preferences" class="hidden fixed bottom-4 inset-x-4 sm:left-auto sm:right-4 sm:max-w-md z-50 bg-brand-900 text-stone-200 border border-brand-700 rounded-xl shadow-2xl p-4 text-xs">
    <p class="leading-relaxed">
      We use optional Google Analytics cookies to understand which proofing guides and calculator features are most helpful. See our <a href="/privacy-policy.html" class="text-brand-400 underline hover:text-white">Privacy Policy</a>.
    </p>
    <div class="mt-3 flex items-center justify-end gap-2">
      <button type="button" id="cookie-decline-btn" class="px-3 py-1.5 rounded-lg border border-stone-600 text-stone-200 hover:bg-brand-800 font-semibold transition-colors">
        Decline
      </button>
      <button type="button" id="cookie-accept-btn" class="px-3.5 py-1.5 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white font-bold transition-colors">
        Accept Analytics
      </button>
    </div>
  </aside>

  <script src="/assets/site.js" defer></script>`;
}

module.exports = {
  SITE_ORIGIN,
  OG_IMAGE,
  LOGO_PNG,
  escapeHtml,
  renderHead,
  renderHeader,
  renderFooter
};
