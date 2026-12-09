const fs = require('fs');
const path = require('path');
const {
  SITE_ORIGIN,
  OG_IMAGE,
  LOGO_PNG,
  escapeHtml,
  renderHead,
  renderHeader,
  renderFooter
} = require('./templates');
const { buildToolPages } = require('./tool_pages');

const ROOT = path.resolve(__dirname, '..');
const GUIDES_DIR = path.join(ROOT, 'guides');
const products = require('../src/data/products.json');
const guides = require('../src/data/guides.json');

const CATEGORIES = [
  'Proofer Chambers',
  'Starter & Schedules',
  'Temperature & DDT',
  'Humidity & Apparatus',
  'Dough Styles',
  'Beyond Bread'
];

const CATEGORY_BADGE_CLASSES = {
  'Proofer Chambers': 'bg-amber-100 text-amber-900 border border-amber-200',
  'Starter & Schedules': 'bg-emerald-100 text-emerald-900 border border-emerald-200',
  'Temperature & DDT': 'bg-orange-100 text-orange-900 border border-orange-200',
  'Humidity & Apparatus': 'bg-cyan-100 text-cyan-900 border border-cyan-200',
  'Dough Styles': 'bg-rose-100 text-rose-900 border border-rose-200',
  'Beyond Bread': 'bg-purple-100 text-purple-900 border border-purple-200'
};

function badgeClassFor(category) {
  return CATEGORY_BADGE_CLASSES[category] || 'bg-brand-100 text-brand-900 border border-brand-200';
}

// Pick 3 contextually relevant related guides (same category first, then adjacent)
function getRelatedGuides(guide) {
  const sameCat = guides.filter((g) => g.slug !== guide.slug && g.category === guide.category);
  const others = guides.filter((g) => g.slug !== guide.slug && g.category !== guide.category);
  const pool = [...sameCat, ...others];
  // Rotate deterministically by guide.number so every guide gets varied links
  const picked = [];
  for (let i = 0; i < Math.min(3, pool.length); i++) {
    if (i < sameCat.length) {
      const idx = (guide.number + i) % sameCat.length;
      const candidate = sameCat[idx];
      if (!picked.includes(candidate)) {
        picked.push(candidate);
        continue;
      }
    }
    const next = pool.find((c) => !picked.includes(c));
    if (next) picked.push(next);
  }
  return picked;
}

// ---------------------------------------------------------------------------
// 1. Build index.html
// ---------------------------------------------------------------------------
function buildHomePage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: "Dough Fermentation & Desired Dough Temperature (DDT) Calculator",
    url: `${SITE_ORIGIN}/#calculator`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    description:
      "Interactive baker's calculator computing bulk fermentation timing, 3-factor and 4-factor sourdough water temperature requirements via the DDT formula, and chamber humidity guidelines.",
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: "Why shouldn't I just use my home oven with the light turned on?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'An incandescent oven light inside an insulated oven cavity can easily drive temperatures above 100°F–113°F (38°C–45°C), which degrades gluten, kills delicate wild yeast, and over-liquefies starter enzymes.'
        }
      },
      {
        '@type': 'Question',
        name: 'Do seedling heating mats work for sourdough proofing?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Seedling mats only heat from the bottom without ambient air sensing. In cool kitchens, the bowl bottom can scorch at 95°F while the top surface stays dormant at 65°F, creating uneven fermentation.'
        }
      },
      {
        '@type': 'Question',
        name: 'What is the difference between bulk fermentation and final proofing?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Bulk fermentation is the initial rise where flavor, acidity, and gas development occur before shaping. Final proofing is the bench rest after shaping into bannetons or loaf pans before baking.'
        }
      }
    ]
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'ProoferGuide Curated Dough Proofing & Sourdough Equipment Index',
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.name,
      url: `${SITE_ORIGIN}/#matrix`
    }))
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ProoferGuide',
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_PNG
    },
    email: 'mailto:hello@prooferguide.com',
    description:
      'Independent dough proofer spec index, sourdough fermentation science, and interactive baker’s calculators.'
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ProoferGuide',
    alternateName: 'ProoferGuide.com',
    url: `${SITE_ORIGIN}/`
  };

  const head = renderHead({
    title: 'ProoferGuide | Dough Proofer & Sourdough Equipment Spec Index',
    description:
      `Compare ${products.length} curated dough proofers, starter warmers, pizza boxes, bannetons, and sourdough baking essentials side-by-side. Interactive DDT calculator, reverse bake-schedule planner, hydration calculator, and technical guides.`,
    canonicalPath: '/',
    ogType: 'website',
    jsonLdBlocks: [organizationSchema, websiteSchema, webAppSchema, faqSchema, itemListSchema]
  });

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('home')}

  <main id="main-content" class="flex-grow">
    <!-- Hero Section -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 text-center">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800 border border-brand-200 mb-4">
        <span>Updated 2026 Hardware Index &bull; ${products.length} Evaluated Units</span>
      </div>
      <h1 class="text-3xl sm:text-5xl font-serif font-bold text-brand-900 tracking-tight max-w-4xl mx-auto leading-tight">
        Dough Proofer &amp; Fermentation Equipment Spec Index
      </h1>
      <p class="mt-4 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto">
        Compare active proofing chambers, starter warmers, and passive bulk fermentation trays side-by-side with usable internal dimensions and hands-on specs.
      </p>

      <div class="mt-5 flex flex-wrap justify-center items-center gap-4 text-xs font-semibold text-stone-700">
        <span class="flex items-center gap-1.5">&check; Usable Internal Dimensions</span>
        <span class="flex items-center gap-1.5">&check; Imperial &amp; Metric DDT Calculator</span>
        <a href="/guides/" class="flex items-center gap-1 text-brand-600 font-bold hover:text-brand-700 hover:underline">
          <span>Browse Proofing &amp; Comparison Guides &rarr;</span>
        </a>
      </div>

      <!-- Pre-Click Compliance Disclosure -->
      <p class="mt-3 text-xs text-stone-600">
        Independent &amp; reader-supported. As an Amazon Associate I earn from qualifying purchases.
      </p>

      <!-- Top Picks at a Glance (Quick-Pick Strip) -->
      <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left no-print">
        <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-100 text-brand-800 border border-brand-200">Best Overall Proofer</span>
            <h2 class="font-bold text-sm text-brand-900 mt-2 leading-snug">Brød &amp; Taylor FP-105 Folding Proofer</h2>
            <p class="text-xs text-stone-600 mt-1">Radiant base plate, stainless water tray (80% RH), and fold-flat storage.</p>
          </div>
          <a href="https://link.amazon/B08eMvBZJ" target="_blank" rel="sponsored nofollow noopener" class="mt-3 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold transition-colors">
            View on Amazon &rarr;
          </a>
        </div>

        <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">Best Starter Control</span>
            <h2 class="font-bold text-sm text-brand-900 mt-2 leading-snug">Brød &amp; Taylor Sourdough Home (SH-100)</h2>
            <p class="text-xs text-stone-600 mt-1">Heats &amp; actively cools (41°F–122°F) for clockwork weekly starter schedules.</p>
          </div>
          <a href="https://link.amazon/B0jhKWml5" target="_blank" rel="sponsored nofollow noopener" class="mt-3 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold transition-colors">
            View on Amazon &rarr;
          </a>
        </div>

        <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">Best Pizza Proofing Box</span>
            <h2 class="font-bold text-sm text-brand-900 mt-2 leading-snug">DoughMate Artisan Dough Tray Kit</h2>
            <p class="text-xs text-stone-600 mt-1">NSF commercial interlocking trays for 6–12 pizza balls + steel scraper.</p>
          </div>
          <a href="https://link.amazon/B0b5VbSDT" target="_blank" rel="sponsored nofollow noopener" class="mt-3 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold transition-colors">
            View on Amazon &rarr;
          </a>
        </div>

        <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">Best Baking Vessel</span>
            <h2 class="font-bold text-sm text-brand-900 mt-2 leading-snug">Lodge 5-Qt Cast Iron Double Dutch Oven</h2>
            <p class="text-xs text-stone-600 mt-1">Flip-and-bake shallow skillet base traps steam with zero hand burns.</p>
          </div>
          <a href="https://link.amazon/B0gZd8KJ7" target="_blank" rel="sponsored nofollow noopener" class="mt-3 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold transition-colors">
            View on Amazon &rarr;
          </a>
        </div>
      </div>

      <!-- Filter, Search, Sort & Unit Controls Bar -->
      <div class="mt-8 bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-4">
        <div class="flex flex-col lg:flex-row items-center justify-between gap-4">
          <!-- Category Filter Pills -->
          <div class="flex flex-wrap gap-2 justify-center" id="category-filters" role="group" aria-label="Filter equipment by category">
            <button type="button" data-filter="all" aria-pressed="true" class="filter-btn active px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-brand-900 text-white border-brand-900">
              All Items (<span id="count-all">${products.length}</span>)
            </button>
            <button type="button" data-filter="chambers" aria-pressed="false" class="filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50">
              Active Chambers &amp; Mats (<span id="count-chambers">0</span>)
            </button>
            <button type="button" data-filter="starter" aria-pressed="false" class="filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50">
              Starter Warmers &amp; Jars (<span id="count-starter">0</span>)
            </button>
            <button type="button" data-filter="passive" aria-pressed="false" class="filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50">
              Trays, Tubs &amp; Bannetons (<span id="count-passive">0</span>)
            </button>
            <button type="button" data-filter="essentials" aria-pressed="false" class="filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100">
              Baking Essentials (<span id="count-essentials">0</span>)
            </button>
            <button type="button" data-filter="cooling" aria-pressed="false" class="filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50">
              Active Cooling (<span id="count-cooling">0</span>)
            </button>
          </div>

          <!-- Unit Measurement Switcher (Syncs Matrix + DDT Calculator) -->
          <div class="flex items-center gap-2 border-t lg:border-t-0 lg:border-l pt-3 lg:pt-0 lg:pl-4 border-stone-200">
            <span class="text-xs font-semibold text-stone-600 uppercase tracking-wider">Units:</span>
            <div class="inline-flex rounded-lg border border-stone-300 p-0.5 bg-stone-100" role="group" aria-label="Temperature and dimension units">
              <button type="button" id="unit-imperial" aria-pressed="true" class="px-2.5 py-1 text-xs font-semibold rounded-md transition bg-white text-brand-900 shadow-sm">
                Imperial (°F / in)
              </button>
              <button type="button" id="unit-metric" aria-pressed="false" class="px-2.5 py-1 text-xs font-semibold rounded-md transition text-stone-600 hover:text-brand-900">
                Metric (°C / cm)
              </button>
            </div>
          </div>
        </div>

        <!-- Search & Sort Row -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-stone-100">
          <div class="relative flex-grow max-w-md">
            <label for="matrix-search" class="sr-only">Search proofing equipment</label>
            <input type="search" id="matrix-search" placeholder="Search brand, model, capacity, or thermal type..." class="w-full bg-brand-50 border border-stone-300 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm text-brand-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-brand-accent">
            <svg class="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/></svg>
          </div>

          <div class="flex items-center justify-between sm:justify-end gap-3">
            <span id="matrix-showing-count" class="text-xs font-medium text-stone-600">Showing ${products.length} of ${products.length} units</span>
            <div class="flex items-center gap-2">
              <label for="matrix-sort" class="text-xs font-semibold text-stone-600">Sort:</label>
              <select id="matrix-sort" class="bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                <option value="featured">Featured</option>
                <option value="price-asc">Price Tier: Low to High</option>
                <option value="price-desc">Price Tier: High to Low</option>
                <option value="temp-desc">Max Temp: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Comparison Matrix Section -->
    <section id="matrix" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 scroll-mt-20">
      <!-- DESKTOP / LAPTOP VIEW -->
      <div class="hidden md:block bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <table class="w-full text-left text-xs sm:text-sm border-collapse table-fixed" id="comparison-table">
          <colgroup>
            <col class="w-[19%]">
            <col class="w-[16%]">
            <col class="w-[16%]">
            <col class="w-[11%]">
            <col class="w-[25%]">
            <col class="w-[13%]">
          </colgroup>
          <thead>
            <tr class="bg-stone-100 text-stone-800 text-[11px] uppercase tracking-wider border-b border-stone-200">
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold">Brand &amp; Model</th>
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold">Usable Size / Capacity</th>
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold">Thermal Mechanics</th>
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold">Operating Temp</th>
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold">Our Take</th>
              <th scope="col" class="py-3.5 px-3 sm:px-4 font-bold text-right">Price Tier &amp; Link</th>
            </tr>
          </thead>
          <tbody id="table-body" class="divide-y divide-stone-200">
            <!-- Populated by /assets/home.js -->
          </tbody>
        </table>
      </div>

      <!-- MOBILE CARD FEED VIEW -->
      <div class="grid grid-cols-1 gap-4 md:hidden" id="mobile-cards-container">
        <!-- Populated by /assets/home.js -->
      </div>

      <!-- Empty Search State -->
      <div id="matrix-empty" class="hidden bg-white rounded-xl border border-stone-200 p-8 text-center mt-4">
        <p class="text-sm font-semibold text-brand-900">No proofing equipment matched your filter.</p>
        <p class="text-xs text-stone-600 mt-1">Try clearing your search query or switching back to all items.</p>
        <button type="button" id="matrix-reset-btn" class="mt-4 px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-bold hover:bg-brand-800 transition-colors">
          Reset Filters
        </button>
      </div>

      <p class="mt-3 text-right text-xs text-stone-600">
        Pricing tiers ($ = under $35, $$ = $35–$75, $$$ = $75–$150, $$$$ = $150–$300, $$$$$ = commercial $300+). Click "View on Amazon" for live prices and availability.
      </p>
    </section>

    <!-- Interactive Baker's Tool Suite (DDT | Reverse Schedule | Hydration %) -->
    <section id="calculator" class="py-12 bg-white border-y border-stone-200 scroll-mt-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div class="max-w-3xl">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 mb-3">
              Interactive Baker's Tool Suite &bull; Imperial &amp; Metric Synced
            </span>
            <h2 class="text-2xl sm:text-3xl font-serif font-bold text-brand-900 tracking-tight">
              DDT Calculator, Bake-Schedule Planner &amp; Hydration Engine
            </h2>
            <p class="text-sm sm:text-base text-stone-600 mt-2">
              Compute strike water temperature, work backwards from your target oven time, or dial in exact baker’s percentage gram weights.
            </p>
          </div>
          <div class="flex flex-wrap gap-2 no-print" role="tablist" aria-label="Interactive Baker's Tools">
            <button type="button" role="tab" aria-selected="true" data-tool="ddt" class="tool-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition bg-brand-900 text-white shadow-sm">
              1. DDT &amp; Proofing Time
            </button>
            <button type="button" role="tab" aria-selected="false" data-tool="schedule" class="tool-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition bg-brand-50 text-stone-700 border border-stone-200 hover:bg-stone-100">
              2. Reverse Bake Schedule
            </button>
            <button type="button" role="tab" aria-selected="false" data-tool="hydration" class="tool-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition bg-brand-50 text-stone-700 border border-stone-200 hover:bg-stone-100">
              3. Hydration &amp; Sizing %
            </button>
          </div>
        </div>

        <!-- TAB 1: DDT & Proofing Time Calculator -->
        <div id="tool-panel-ddt" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Inputs Form -->
          <div class="lg:col-span-5 bg-brand-50 border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <label for="calc-dough" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Dough Style &amp; Formula
              </label>
              <select id="calc-dough" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                <option value="sourdough" selected>Artisan Sourdough (20% Levain — 4-Factor DDT)</option>
                <option value="yeast-lean">Artisan White (Commercial Yeast 1%)</option>
                <option value="brioche">Enriched Brioche / Challah (High Butter)</option>
                <option value="pizza">Neapolitan Pizza Dough (Long Ferment)</option>
                <option value="rye">100% Whole Rye (High Acid Target)</option>
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="calc-proofer-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Proofer / Chamber Temp
                </label>
                <select id="calc-proofer-temp" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  <option value="68">68°F / 20°C (Slow &amp; Tangy)</option>
                  <option value="72">72°F / 22°C (Moderate)</option>
                  <option value="78" selected>78°F / 25.5°C (Gold Standard)</option>
                  <option value="82">82°F / 28°C (Fast Yeast Peak)</option>
                  <option value="86">86°F / 30°C (Rye / Sourdough Rush)</option>
                </select>
              </div>

              <div>
                <label for="calc-rise" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Target Bulk Rise (% Volume)
                </label>
                <select id="calc-rise" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                  <option value="35">35% Rise (Cold Retard After)</option>
                  <option value="50" selected>50% Rise (Standard Sourdough)</option>
                  <option value="75">75% Rise (Warm Same-Day Bake)</option>
                  <option value="100">100% Rise (Double — Pan Bread)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label id="label-room-temp" for="calc-room-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Room Temp (°F)
                </label>
                <input type="number" id="calc-room-temp" value="70" min="50" max="100" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>

              <div>
                <label id="label-flour-temp" for="calc-flour-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Flour Temp (°F)
                </label>
                <input type="number" id="calc-flour-temp" value="68" min="50" max="100" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
            </div>

            <!-- Conditional 4th Factor: Levain Temperature for Sourdough -->
            <div id="calc-levain-wrapper">
              <label id="label-levain-temp" for="calc-levain-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Levain / Starter Temp (°F)
              </label>
              <input type="number" id="calc-levain-temp" value="76" min="50" max="100" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
            </div>

            <div>
              <label for="calc-mixing" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Kneading / Mixing Method (Friction Factor)
              </label>
              <select id="calc-mixing" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                <option value="2" selected>Hand Stretch &amp; Fold / Knead (Friction: ~2°F / 1°C)</option>
                <option value="8">Stand Mixer Low Speed (Friction: ~8°F / 4.5°C)</option>
                <option value="15">Stand Mixer Intensive (Friction: ~15°F / 8°C)</option>
                <option value="22">Commercial Spiral Mixer (Friction: ~22°F / 12°C)</option>
              </select>
            </div>
          </div>

          <!-- Real-Time Readout & Recommendations Card -->
          <div class="lg:col-span-7 bg-brand-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-brand-800 mb-6">
                <span class="text-xs uppercase font-bold tracking-widest text-brand-400">Baker's Proofing Matrix</span>
                <span id="proof-status-badge" class="px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Optimal Activity
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div class="bg-brand-800/70 p-4 rounded-xl border border-brand-800">
                  <span class="text-[11px] uppercase tracking-wider text-stone-300 font-bold block">Req. Water Temp (DDT)</span>
                  <p id="res-water-temp" class="text-2xl font-black text-brand-400 mt-1">96°F</p>
                  <p id="res-water-metric" class="text-xs text-stone-300 mt-0.5">36°C strike water</p>
                </div>

                <div class="bg-brand-800/70 p-4 rounded-xl border border-brand-800">
                  <span class="text-[11px] uppercase tracking-wider text-stone-300 font-bold block">Est. Bulk Rise Time</span>
                  <p id="res-bulk-time" class="text-2xl font-black text-white mt-1">4h 30m</p>
                  <p id="res-bulk-range" class="text-xs text-stone-300 mt-0.5">4.1h – 5.0h window</p>
                </div>

                <div class="bg-brand-800/70 p-4 rounded-xl border border-brand-800">
                  <span class="text-[11px] uppercase tracking-wider text-stone-300 font-bold block">Chamber Target RH</span>
                  <p id="res-humidity" class="text-2xl font-black text-white mt-1">80% RH</p>
                  <p id="res-humidity-sub" class="text-xs text-stone-300 mt-0.5">Water tray required</p>
                </div>
              </div>

              <p id="res-formula-note" class="text-xs font-mono text-stone-300 mb-4"></p>

              <div id="res-critique" class="text-xs sm:text-sm text-stone-200 leading-relaxed bg-brand-800/50 p-4 rounded-xl border border-brand-800 space-y-2 mb-4" aria-live="polite">
                <!-- Populated by /assets/home.js -->
              </div>

              <div class="flex flex-wrap items-center gap-2 mb-6 no-print">
                <button type="button" id="btn-share-ddt" class="px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition-colors">
                  Copy Settings Link
                </button>
                <button type="button" class="btn-print-page px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition-colors">
                  Print Bake Sheet
                </button>
              </div>
            </div>

            <div id="res-accessory" class="pt-5 border-t border-brand-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-1">
                <p id="accessory-title" class="text-sm font-bold text-white">Brød &amp; Taylor Folding Proofer &amp; Slow Cooker (FP-105)</p>
                <p id="accessory-desc" class="text-xs text-stone-300">Radiant base plate with included water tray to maintain 80% RH and lock in 78°F bulk fermentation.</p>
              </div>
              <a id="accessory-btn" href="https://link.amazon/B08eMvBZJ" target="_blank" rel="sponsored nofollow noopener" class="whitespace-nowrap px-4 py-2.5 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-xs tracking-tight text-center transition-all shadow-md">
                View Proofer on Amazon &rarr;
              </a>
            </div>
          </div>
        </div>

        <!-- TAB 2: Reverse Bake-Schedule Planner -->
        <div id="tool-panel-schedule" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 bg-brand-50 border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <label for="sched-bake-time" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Target Oven Load Time (Bake Day)
              </label>
              <input type="time" id="sched-bake-time" value="08:00" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
            </div>

            <div>
              <label for="sched-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Proofer / Bulk Fermentation Temp
              </label>
              <select id="sched-temp" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                <option value="70">70°F / 21°C (Cool Kitchen — ~7.0h bulk)</option>
                <option value="74">74°F / 23°C (Mild — ~5.6h bulk)</option>
                <option value="78" selected>78°F / 25.5°C (Proofer Gold Standard — ~4.5h bulk)</option>
                <option value="82">82°F / 28°C (Warm Fast Rise — ~3.6h bulk)</option>
              </select>
            </div>

            <div>
              <label for="sched-retard" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Overnight Cold Retard Duration (38°F Fridge)
              </label>
              <select id="sched-retard" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
                <option value="10">10 Hours (Shorter Overnight)</option>
                <option value="14" selected>14 Hours (Classic Overnight Blister)</option>
                <option value="18">18 Hours (Deeper Sourdough Tang)</option>
                <option value="24">24 Hours (Extended Cold Ferment)</option>
              </select>
            </div>

            <div class="pt-2 flex flex-wrap gap-2 no-print">
              <button type="button" id="btn-copy-schedule" class="px-4 py-2 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold transition-colors">
                Copy Schedule
              </button>
              <button type="button" class="btn-print-page px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-brand-900 text-xs font-bold transition-colors">
                Print Schedule
              </button>
            </div>
          </div>

          <div class="lg:col-span-7 bg-brand-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
            <div class="flex items-center justify-between pb-4 border-b border-brand-800 mb-4">
              <span class="text-xs uppercase font-bold tracking-widest text-brand-400">Reverse Sourdough Bake Timeline</span>
              <span class="text-xs text-stone-300">Auto-computed from target oven time</span>
            </div>
            <ol id="sched-timeline" class="divide-y divide-brand-800/60">
              <!-- Populated by /assets/home.js -->
            </ol>
          </div>
        </div>

        <!-- TAB 3: Baker's Percentage & Hydration Calculator -->
        <div id="tool-panel-hydration" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 bg-brand-50 border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="hyd-flour" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Flour per Loaf (g)
                </label>
                <input type="number" id="hyd-flour" value="500" min="200" max="1500" step="25" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
              <div>
                <label for="hyd-loaves" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Number of Loaves
                </label>
                <input type="number" id="hyd-loaves" value="1" min="1" max="12" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label for="hyd-water-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Hydration (%)
                </label>
                <input type="number" id="hyd-water-pct" value="75" min="55" max="95" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
              <div>
                <label for="hyd-levain-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Levain (%)
                </label>
                <input type="number" id="hyd-levain-pct" value="20" min="5" max="35" step="1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
              <div>
                <label for="hyd-salt-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Salt (%)
                </label>
                <input type="number" id="hyd-salt-pct" value="2" min="1" max="3.5" step="0.1" class="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 bg-brand-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-brand-800">
              <span class="text-xs uppercase font-bold tracking-widest text-brand-400">Exact Gram Formula</span>
              <span id="hyd-out-perloaf" class="px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">985 g / loaf</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div class="bg-brand-800/70 p-3 rounded-xl border border-brand-800">
                <span class="text-[10px] uppercase text-stone-300 font-bold block">Total Flour</span>
                <p id="hyd-out-flour" class="text-lg font-black text-white mt-1">500 g</p>
              </div>
              <div class="bg-brand-800/70 p-3 rounded-xl border border-brand-800">
                <span class="text-[10px] uppercase text-stone-300 font-bold block">Water</span>
                <p id="hyd-out-water" class="text-lg font-black text-brand-400 mt-1">375 g</p>
              </div>
              <div class="bg-brand-800/70 p-3 rounded-xl border border-brand-800">
                <span class="text-[10px] uppercase text-stone-300 font-bold block">Levain</span>
                <p id="hyd-out-levain" class="text-lg font-black text-white mt-1">100 g</p>
              </div>
              <div class="bg-brand-800/70 p-3 rounded-xl border border-brand-800">
                <span class="text-[10px] uppercase text-stone-300 font-bold block">Salt</span>
                <p id="hyd-out-salt" class="text-lg font-black text-white mt-1">10 g</p>
              </div>
              <div class="bg-brand-800/70 p-3 rounded-xl border border-brand-800 col-span-2 sm:col-span-1">
                <span class="text-[10px] uppercase text-stone-300 font-bold block">Total Dough</span>
                <p id="hyd-out-total" class="text-lg font-black text-emerald-300 mt-1">985 g</p>
              </div>
            </div>

            <div id="hyd-style-note" class="text-xs sm:text-sm text-stone-200 leading-relaxed bg-brand-800/50 p-4 rounded-xl border border-brand-800"></div>

            <div class="pt-4 border-t border-brand-800 flex flex-wrap items-center justify-between gap-3">
              <a href="https://link.amazon/B07lYj96w" target="_blank" rel="sponsored nofollow noopener" class="text-xs font-bold text-brand-400 hover:text-white underline">
                Weigh accurately with the OXO 11-lb Pull-Out Scale &rarr;
              </a>
              <a id="hyd-vessel-btn" href="https://link.amazon/B0gZd8KJ7" target="_blank" rel="sponsored nofollow noopener" class="px-4 py-2 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-xs transition-colors">
                View 5-Qt Double Dutch on Amazon &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Practical Buying Nuances -->
    <section id="fit-guide" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-stone-200 scroll-mt-20">
      <h2 class="text-2xl font-serif font-bold text-brand-900 mb-6">Equipment Selection Guide</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <h3 class="font-bold text-base text-brand-900 mb-2">Active Heating vs. Active Cooling</h3>
          <p class="text-stone-600 text-sm leading-relaxed">
            Most countertop proofers only heat dough. For warm summer kitchens or retarding fermentation, thermoelectric chambers like the Brød &amp; Taylor Sourdough Home or commercial retarder-proofers actively pull temperatures down.
          </p>
        </div>

        <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <h3 class="font-bold text-base text-brand-900 mb-2">Insulated Fabric vs. Rigid Chambers</h3>
          <p class="text-stone-600 text-sm leading-relaxed">
            Collapsible fabric proofers offer lightweight drawer storage and 36L volume at a lower price, while rigid chambers provide firmer walls, simpler sanitization, and calibrated radiant heating plates.
          </p>
        </div>

        <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <h3 class="font-bold text-base text-brand-900 mb-2">Passive Trays &amp; Containers</h3>
          <p class="text-stone-600 text-sm leading-relaxed">
            Airtight pizza dough boxes and graduated bulk containers are built for ambient fermentation or 24–72h cold retarding in a refrigerator without drying out dough surfaces.
          </p>
        </div>
      </div>
    </section>

    <!-- Long-Tail SEO & Editorial Authority Hub -->
    <article id="buying-guide" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-stone-200 scroll-mt-20">
      <div class="max-w-4xl mx-auto space-y-12">
        <header class="space-y-4">
          <span class="text-xs font-bold uppercase tracking-wider text-brand-600">In-Depth Technical Guide</span>
          <h2 class="text-2xl sm:text-3xl font-serif font-bold text-brand-900 tracking-tight">
            The Complete Bread Proofer &amp; Dough Fermentation Buyer's Guide
          </h2>
          <p class="text-stone-700 leading-relaxed text-sm sm:text-base">
            In artisan bread baking, temperature is just as critical an ingredient as flour, water, salt, or wild yeast. Whether you are managing an erratic sourdough starter schedule or troubleshooting dense, gummy crumb structures, precise fermentation temperature control transforms inconsistent loaves into predictable, bakery-quality bakes.
          </p>
        </header>

        <section class="space-y-4">
          <h3 class="text-xl font-serif font-bold text-brand-900">
            How Temperature Governs Sourdough Fermentation Speed and Flavor
          </h3>
          <p class="text-stone-700 text-sm leading-relaxed">
            Wild sourdough cultures contain two dominant microscopic organisms: <em>Saccharomyces cerevisiae</em> (wild yeast strains) and diverse species of lactic acid bacteria (LAB, such as <em>Fructilactobacillus sanfranciscensis</em>). These organisms thrive at distinctly different temperature bands:
          </p>
          <ul class="list-disc pl-5 text-sm text-stone-700 space-y-2">
            <li>
              <strong>Yeast Dominance (24°C–26°C / 75°F–78°F):</strong> Wild yeast produces carbon dioxide gas efficiently without outrunning bacterial acid development, yielding balanced, mild loaves with maximum oven spring.
            </li>
            <li>
              <strong>Bacterial Acid Production (27°C–32°C / 80°F–90°F):</strong> Warmer proofing environments accelerate bacterial metabolic rates, resulting in higher concentrations of lactic and acetic acids without stalling dough vigor.
            </li>
            <li>
              <strong>Thermal Shock &amp; Starter Breakdown (Above 38°C / 100°F):</strong> Standard home oven proof settings and unmonitored heating pads frequently spike past 40°C (104°F), degrading gluten structure and threatening sensitive wild yeast colonies.
            </li>
          </ul>
          <figure class="mt-4">
            <img src="/assets/diagrams/sourdough-temp-zones.svg" alt="Sourdough fermentation temperature zones from 38°F cold retard to 100°F+ thermal yeast stress" width="840" height="310" loading="lazy" class="w-full rounded-xl border border-stone-200 shadow-sm">
          </figure>
        </section>

        <section class="space-y-4">
          <h3 class="text-xl font-serif font-bold text-brand-900">
            Comparing Dough Proofing Equipment: Chambers vs. Mats vs. Passive Trays
          </h3>
          <div class="space-y-4 pt-2">
            <div class="border-l-2 border-brand-accent pl-4">
              <h4 class="font-bold text-sm text-brand-900">1. Folding &amp; Enclosed Proofing Chambers (e.g., Brød &amp; Taylor FP-105)</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Equipped with integrated radiant base plates and water reservoirs, these units maintain strict ambient warmth and 75%–85% relative humidity (RH) to prevent crust skinning during shaped loaf proofing.
              </p>
            </div>

            <div class="border-l-2 border-brand-accent pl-4">
              <h4 class="font-bold text-sm text-brand-900">2. Active Peltier Thermoelectric Coolers (e.g., Brød &amp; Taylor Sourdough Home)</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Solid-state Peltier chambers heat <em>and</em> cool, allowing bakers to hold mother starters at 12°C–18°C (54°F–64°F) to slow feedings to once a week without refrigerator dormancy shock.
              </p>
            </div>

            <div class="border-l-2 border-brand-accent pl-4">
              <h4 class="font-bold text-sm text-brand-900">3. Starter Warmers, Jars &amp; Controlled Heat Mats (e.g., SourKeeper 2-in-1, Cozy Bread, VIVOSUN, KneadAce, Weck 742)</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Compact starter warming pads, 2-in-1 enclosures, waterproof seedling mats, and wide-mouth glass starter jars that keep wild yeast vigorous through cold winter nights without occupying full counter space.
              </p>
            </div>

            <div class="border-l-2 border-brand-accent pl-4">
              <h4 class="font-bold text-sm text-brand-900">4. Airtight Trays, Bulk Tubs &amp; Bannetons (e.g., DoughMate, Chef Pomodoro, Cambro 6Qt, Superbaking, Saint Germain, DOYOLLA)</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Essential for Neapolitan pizza dough, calibrated sourdough bulk rises, and crisp shaped loaf crusts—trapping moisture during cold fridge ferments and supporting high-hydration boules.
              </p>
            </div>

            <div class="border-l-2 border-brand-accent pl-4">
              <h4 class="font-bold text-sm text-brand-900">5. Sourdough Baking Essentials (e.g., Lodge Dutch Ovens, OXO &amp; Escali Scales, Lavatools Javelin PRO, Wire Monkey UFO Lame, Silicone Sling)</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Precision 1-gram scales, instant-read DDT thermometers, ergonomic scoring lames, Danish dough whisks, bench scrapers, and steam-trapping cast iron Dutch ovens turn well-proofed dough into bakery-grade loaves.
              </p>
            </div>
          </div>
        </section>

        <!-- Standalone Tools & Printable Reference Strip -->
        <section class="space-y-4">
          <h3 class="text-xl font-serif font-bold text-brand-900">
            Free Dedicated Baker's Calculators &amp; Printable Fridge Charts
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a href="/bake-schedule.html" class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all block">
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-600">Standalone Tool</span>
              <h4 class="font-bold text-sm text-brand-900 mt-1">Reverse Bake-Schedule Planner &rarr;</h4>
              <p class="text-xs text-stone-600 mt-1.5 leading-relaxed">Work backwards from your target oven time to calculate exact levain feed, bulk rise, coil fold, and cold retard timestamps.</p>
            </a>
            <a href="/hydration-calculator.html" class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all block">
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-600">Standalone Tool</span>
              <h4 class="font-bold text-sm text-brand-900 mt-1">Sourdough Hydration Calculator &rarr;</h4>
              <p class="text-xs text-stone-600 mt-1.5 leading-relaxed">Compute true total hydration including starter water and flour, baker's percentages, and scaled total dough weight.</p>
            </a>
            <a href="/fridge-charts.html" class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all block">
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-600">Printable Reference</span>
              <h4 class="font-bold text-sm text-brand-900 mt-1">Printable Fridge Charts &rarr;</h4>
              <p class="text-xs text-stone-600 mt-1.5 leading-relaxed">One-click print pack featuring our Sourdough Temperature Zone Chart, Poke Test Diagnostic, and Banneton Sizing Chart.</p>
            </a>
          </div>
        </section>

        <!-- Real-World Kitchen Workflow Gallery -->
        <section class="space-y-4">
          <h3 class="text-xl font-serif font-bold text-brand-900">
            In the Kitchen: Core Proofing &amp; Bake Checkpoints
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <figure class="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm">
              <img src="/assets/photos/dough-temp-probe.jpg" alt="Probing internal sourdough dough temperature at 76.2°F inside a clear graduated polycarbonate bulk fermentation container" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
              <figcaption class="p-3.5 text-xs text-stone-600 leading-relaxed">
                <strong class="text-brand-900 block mb-0.5">1. Verify Core Dough Temp</strong>
                Measure internal dough temperature right after mixing to dial in your <a href="/guides/desired-dough-temperature-ddt-calculator-guide.html" class="text-brand-600 font-semibold underline hover:text-brand-700">DDT target</a>.
              </figcaption>
            </figure>
            <figure class="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm">
              <img src="/assets/photos/rattan-banneton-proofing.jpg" alt="Rice-flour-dusted sourdough boule resting in a coiled natural rattan banneton proofing basket next to a walnut UFO bread lame" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
              <figcaption class="p-3.5 text-xs text-stone-600 leading-relaxed">
                <strong class="text-brand-900 block mb-0.5">2. Shaped Proof &amp; Cold Retard</strong>
                Support high-hydration dough in a <a href="/guides/banneton-proofing-basket-sizing-care-guide.html" class="text-brand-600 font-semibold underline hover:text-brand-700">properly sized rattan banneton</a> dusted with rice flour.
              </figcaption>
            </figure>
            <figure class="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm">
              <img src="/assets/photos/artisan-sourdough-crumb.jpg" alt="Freshly baked artisan sourdough boule sliced open on an oak board showing open honeycomb crumb and blistered ear" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
              <figcaption class="p-3.5 text-xs text-stone-600 leading-relaxed">
                <strong class="text-brand-900 block mb-0.5">3. Steam-Trapped Oven Spring</strong>
                Bake in a preheated <a href="/guides/lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html" class="text-brand-600 font-semibold underline hover:text-brand-700">cast-iron Dutch oven</a> for maximum ear lift and open crumb.
              </figcaption>
            </figure>
          </div>
        </section>

        <section class="space-y-6 pt-4">
          <h3 class="text-xl font-serif font-bold text-brand-900">
            Frequently Asked Questions About Dough Proofing
          </h3>
          <div class="space-y-4">
            <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
              <h4 class="font-bold text-sm text-brand-900">Why shouldn't I just use my home oven with the light turned on?</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1.5 leading-relaxed">
                An incandescent oven bulb enclosed in a modern insulated oven frequently raises cavity temperatures past 38°C–45°C (100°F–113°F) over several hours, overheating starter enzymes, weakening gluten elasticity, and risking yeast die-off.
              </p>
            </div>

            <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
              <h4 class="font-bold text-sm text-brand-900">Do seedling heating mats work for sourdough proofing?</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1.5 leading-relaxed">
                Seedling mats conduct heat solely through bottom contact without surrounding thermal insulation or air sensing. Unless paired with an insulated cooler and digital thermostat (see our <a href="/guides/diy-proofing-box-seedling-mat-thermostat-build.html" class="text-brand-600 font-semibold underline hover:text-brand-700">DIY Proofer Build Guide</a>), the bowl base can overheat while the top stays cool.
              </p>
            </div>

            <div class="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
              <h4 class="font-bold text-sm text-brand-900">What is the difference between bulk fermentation and final proofing?</h4>
              <p class="text-xs sm:text-sm text-stone-700 mt-1.5 leading-relaxed">
                Bulk fermentation (first rise) begins when yeast/levain meets flour and water and finishes when the dough is divided and shaped. Final proofing (second rise) is the resting phase in bannetons or pans where shaped loaves expand before baking.
              </p>
            </div>
          </div>
        </section>
      </div>
    </article>

    <!-- Bottom Guides Callout Banner -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      <div class="p-6 sm:p-8 bg-brand-900 text-white rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div class="space-y-1">
          <span class="text-xs uppercase font-bold tracking-wider text-brand-400">Proofing Apparatus Knowledge Base</span>
          <h2 class="text-xl font-serif font-bold text-white tracking-tight">Looking for specific equipment walkthroughs &amp; thermal protocols?</h2>
          <p class="text-xs sm:text-sm text-stone-300 max-w-xl">
            Explore our complete directory of specialized setup manuals and head-to-head tool comparisons covering Brød &amp; Taylor proofers, Sourdough Home schedules, DIY builds, trays, bannetons, and baking essentials.
          </p>
        </div>
        <a href="/guides/" class="whitespace-nowrap px-5 py-3 rounded-xl bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-xs tracking-tight transition-all shadow-md">
          Explore Guides &rarr;
        </a>
      </div>
    </div>

    <!-- Essential Legal & Compliance Disclosures -->
    <section id="compliance" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-stone-200 text-xs text-stone-700 space-y-4">
      <h2 class="font-bold text-brand-900 uppercase tracking-wider text-sm">Policies &amp; Amazon Associate Terms</h2>
      <div>
        <h3 class="font-semibold text-stone-800">Amazon Associates Program Disclosure</h3>
        <p class="mt-1 leading-relaxed">
          ProoferGuide.com is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com and affiliated sites. <strong>As an Amazon Associate I earn from qualifying purchases.</strong> Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its affiliates.
        </p>
      </div>
      <div>
        <h3 class="font-semibold text-stone-800">Price &amp; Availability Disclaimer</h3>
        <p class="mt-1 leading-relaxed">
          Product prices, ratings, and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon at the time of purchase will apply to the purchase of this product.
        </p>
      </div>
      <div>
        <h3 class="font-semibold text-stone-800">Privacy &amp; Affiliate Cookie Notice</h3>
        <p class="mt-1 leading-relaxed">
          When you click on an affiliate link on this website, a tracking cookie may be placed on your browser by Amazon to credit qualifying purchases. Read our full <a href="/privacy-policy.html" class="text-brand-600 font-semibold underline hover:text-brand-700">Privacy Policy</a> and <a href="/terms.html" class="text-brand-600 font-semibold underline hover:text-brand-700">Terms of Use</a>.
        </p>
      </div>
    </section>
  </main>

${renderFooter()}
  <script>
    window.PROOFER_PRODUCTS = ${JSON.stringify(products)};
  </script>
  <script src="/assets/home.js" defer></script>
</body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
}

// ---------------------------------------------------------------------------
// 2. Build guides/index.html
// ---------------------------------------------------------------------------
function buildGuidesIndex() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Artisan Bread Proofing Guides & Tool Comparisons',
    description:
      'Explore expert guides and head-to-head tool comparisons on bread proofing boxes, fermentation chambers, starter warmers, pizza trays, bannetons, Dutch ovens, and DDT calculation.',
    url: `${SITE_ORIGIN}/guides/`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: `${SITE_ORIGIN}/guides/${g.slug}`
      }))
    }
  };

  const head = renderHead({
    title: 'Artisan Bread Proofing Guides & Tool Comparisons | ProoferGuide',
    description:
      'Explore expert guides and head-to-head tool comparisons on bread proofing boxes, fermentation chambers, starter warmers, pizza trays, bannetons, Dutch ovens, and DDT calculation.',
    canonicalPath: '/guides/',
    ogType: 'website',
    ogTitle: 'Artisan Bread Proofing Guides & Tool Comparisons',
    jsonLdBlocks: [collectionSchema]
  });

  const filterButtonsHtml = [
    `<button type="button" data-category="All" aria-pressed="true" class="category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors bg-brand-900 text-white border-brand-900">All Guides</button>`,
    `<button type="button" data-category="Tool Comparisons" aria-pressed="false" class="category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100">Tool Comparisons</button>`,
    ...CATEGORIES.map(
      (c) =>
        `<button type="button" data-category="${escapeHtml(c)}" aria-pressed="false" class="category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors bg-white text-stone-700 border-stone-300 hover:bg-stone-100">${escapeHtml(c)}</button>`
    )
  ].join('\n        ');

  const cardsHtml = guides
    .map(
      (g) => `        <article class="guide-card bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md hover:border-brand-300 transition-all flex flex-col justify-between overflow-hidden group" data-category="${escapeHtml(g.category)}" data-comparison="${g.isComparison ? 'true' : 'false'}" data-search="${escapeHtml((g.title + ' ' + g.subtitle + ' ' + g.description + ' ' + g.category + (g.isComparison ? ' comparison vs head-to-head' : '')).toLowerCase())}">
          <div class="p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold ${badgeClassFor(g.category)}">
                  ${escapeHtml(g.category)}
                </span>
                ${g.isComparison ? '<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-900 text-white">VS</span>' : ''}
              </div>
              <span class="text-xs text-stone-600 font-medium flex items-center gap-1 shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                ${g.readMinutes} min read
              </span>
            </div>

            <h2 class="font-serif font-bold text-xl text-brand-900 group-hover:text-brand-600 transition-colors leading-snug mb-2">
              <a href="/guides/${g.slug}">
                ${escapeHtml(g.title)}
              </a>
            </h2>

            <p class="text-xs font-semibold text-stone-600 mb-2.5">${escapeHtml(g.subtitle)}</p>
            <p class="text-sm text-stone-600 line-clamp-3 leading-relaxed">${escapeHtml(g.description)}</p>
          </div>

          <div class="px-6 py-3.5 bg-brand-50/70 border-t border-stone-100 flex items-center justify-between">
            <span class="text-xs font-medium text-stone-600">Guide #${g.number}${g.diagram ? ' &bull; Visual Diagram' : g.isComparison ? ' &bull; Tool Comparison' : ''}</span>
            <a href="/guides/${g.slug}" class="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:text-brand-700 transition-colors">
              <span>Read Guide</span>
              <svg class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </a>
          </div>
        </article>`
    )
    .join('\n\n');

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('guides')}

  <!-- Hero Banner -->
  <section class="bg-brand-100/70 border-b border-stone-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-brand-800 border border-brand-200 mb-4 shadow-sm">
        <span>Technical Manuals &bull; Head-to-Head Tool Comparisons</span>
      </div>
      <h1 class="text-3xl sm:text-5xl font-serif font-bold text-brand-900 tracking-tight leading-tight mb-4">
        Proofing Apparatus Guides &amp; Fermentation Science
      </h1>
      <p class="text-base sm:text-lg text-stone-700 max-w-3xl mx-auto leading-relaxed">
        From folding radiant proofers and thermoelectric sourdough homes to banneton seasoning and Dutch oven steam trapping, master the thermal physics of artisan bread.
      </p>

      <!-- Quick Stats -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mt-8">
        <div class="bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm">
          <div class="text-2xl font-bold font-heading text-brand-600">In-Depth</div>
          <div class="text-xs font-medium text-stone-600">Technical Guides</div>
        </div>
        <div class="bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm">
          <div class="text-2xl font-bold font-heading text-brand-600">${CATEGORIES.length}</div>
          <div class="text-xs font-medium text-stone-600">Core Topics</div>
        </div>
        <div class="bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm">
          <div class="text-2xl font-bold font-heading text-brand-600">1°F</div>
          <div class="text-xs font-medium text-stone-600">Thermal Precision</div>
        </div>
        <div class="bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm">
          <div class="text-2xl font-bold font-heading text-brand-600">Free</div>
          <div class="text-xs font-medium text-stone-600">DDT Calculator</div>
        </div>
      </div>
    </div>
  </section>

  <!-- Filter & Guides Grid -->
  <main id="main-content" class="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
    <!-- Search + Category Filter Bar -->
    <div class="bg-white p-4 sm:p-5 rounded-xl border border-stone-200 shadow-sm mb-10 space-y-4">
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div class="relative flex-grow max-w-md">
          <label for="guide-search" class="sr-only">Search proofing guides</label>
          <input type="search" id="guide-search" placeholder="Search guides (e.g. brioche, banneton, condensation, DDT)..." class="w-full bg-brand-50 border border-stone-300 rounded-lg pl-9 pr-3 py-2 text-sm text-brand-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          <svg class="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"/></svg>
        </div>
        <span id="guides-result-count" class="text-xs font-semibold text-stone-600">Browse by topic or keyword</span>
      </div>

      <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-100" id="category-filters" role="group" aria-label="Filter guides by category">
        ${filterButtonsHtml}
      </div>
    </div>

    <!-- Guides Card Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="guides-grid">
${cardsHtml}
    </div>

    <!-- Empty Filter State -->
    <div id="guides-empty" class="hidden bg-white rounded-xl border border-stone-200 p-10 text-center mt-6">
      <p class="text-base font-bold text-brand-900">No guides matched your search.</p>
      <p class="text-sm text-stone-600 mt-1">Try another keyword or clear your category filter.</p>
      <button type="button" id="guides-reset-btn" class="mt-4 px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-bold hover:bg-brand-800 transition-colors">
        Show All Guides
      </button>
    </div>

    <!-- Callout Banner -->
    <div class="mt-16 p-8 bg-brand-900 text-white rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="max-w-2xl">
        <span class="inline-block px-3 py-1 rounded-full bg-brand-accent/20 text-brand-400 text-xs font-semibold tracking-wider uppercase mb-3">Free Interactive Tool</span>
        <h2 class="text-2xl sm:text-3xl font-serif font-bold tracking-tight">Need exact water temperature for today's bake?</h2>
        <p class="text-stone-300 text-sm mt-2 leading-relaxed">
          Our Desired Dough Temperature (DDT) calculator computes 3-factor and 4-factor strike water temperature, bulk rise hours, and matched proofing hardware in °F or °C.
        </p>
      </div>
      <a href="/#calculator" class="shrink-0 px-6 py-3.5 bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-sm rounded-xl transition-all shadow-lg">
        Launch DDT Calculator &rarr;
      </a>
    </div>
  </main>

${renderFooter()}
  <script>
    (function () {
      let activeCategory = 'All';
      let query = '';
      const cards = Array.from(document.querySelectorAll('.guide-card'));
      const buttons = Array.from(document.querySelectorAll('.category-btn'));
      const searchInput = document.getElementById('guide-search');
      const countEl = document.getElementById('guides-result-count');
      const emptyEl = document.getElementById('guides-empty');
      const resetBtn = document.getElementById('guides-reset-btn');

      function applyFilters() {
        const q = query.trim().toLowerCase();
        let visible = 0;
        cards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          const isComp = card.getAttribute('data-comparison') === 'true';
          const hay = card.getAttribute('data-search') || '';
          const catMatch =
            activeCategory === 'All' ||
            (activeCategory === 'Tool Comparisons' ? isComp : cat === activeCategory);
          const textMatch = !q || hay.includes(q);
          const show = catMatch && textMatch;
          card.style.display = show ? 'flex' : 'none';
          if (show) visible++;
        });
        if (countEl) {
          countEl.textContent = (activeCategory === 'All' && !q)
            ? 'Browse by topic or keyword'
            : 'Showing ' + visible + ' matching guide' + (visible === 1 ? '' : 's');
        }
        if (emptyEl) emptyEl.classList.toggle('hidden', visible > 0);
      }

      function selectCategory(cat) {
        activeCategory = cat;
        buttons.forEach((btn) => {
          const isSelected = btn.getAttribute('data-category') === cat;
          btn.setAttribute('aria-pressed', String(isSelected));
          btn.className = isSelected
            ? 'category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors bg-brand-900 text-white border-brand-900'
            : 'category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors bg-white text-stone-700 border-stone-300 hover:bg-stone-100';
        });
        applyFilters();
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => selectCategory(btn.getAttribute('data-category')));
      });

      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          query = e.target.value || '';
          applyFilters();
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          query = '';
          if (searchInput) searchInput.value = '';
          selectCategory('All');
        });
      }
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(GUIDES_DIR, 'index.html'), html, 'utf8');
}

// ---------------------------------------------------------------------------
// 3. Build all 30 individual guide pages
// ---------------------------------------------------------------------------
function buildGuidePage(g) {
  const canonicalPath = `/guides/${g.slug}`;
  const fullUrl = `${SITE_ORIGIN}${canonicalPath}`;

  const GUIDE_PHOTO_MAP = {
    'desired-dough-temperature-ddt-calculator-guide.html': {
      src: '/assets/photos/dough-temp-probe.jpg',
      alt: 'Instant-read thermometer probing internal sourdough dough temperature inside a clear graduated polycarbonate bulk fermentation container',
      caption: 'Checking core dough temperature inside a graduated Cambro tub to verify Desired Dough Temperature (DDT) accuracy.'
    },
    'banneton-proofing-basket-sizing-care-guide.html': {
      src: '/assets/photos/rattan-banneton-proofing.jpg',
      alt: 'Rice-flour-dusted sourdough boule resting in a coiled natural rattan banneton proofing basket next to a walnut UFO bread lame',
      caption: 'Natural coiled rattan banneton dusted with rice flour supporting a shaped high-hydration boule before scoring.'
    },
    'superbaking-kit-vs-saint-germain-doyolla-bannetons.html': {
      src: '/assets/photos/rattan-banneton-proofing.jpg',
      alt: 'Natural rattan banneton proofing basket dusted with rice flour beside a wooden UFO bread lame',
      caption: 'Rattan cane rings wick surface moisture during cold retarding for clean release and crisp scoring.'
    },
    'lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html': {
      src: '/assets/photos/artisan-sourdough-crumb.jpg',
      alt: 'Freshly baked artisan sourdough boule sliced open showing open honeycomb crumb and blistered golden ear',
      caption: 'Open honeycomb crumb and blistered crust achieved via high-steam cast-iron Dutch oven baking.'
    },
    'silicone-dutch-oven-bread-sling-vs-parchment-paper.html': {
      src: '/assets/photos/artisan-sourdough-crumb.jpg',
      alt: 'Freshly baked artisan sourdough boule with golden blistered crust sliced open on an oak board',
      caption: 'Clean transfer into a preheated 475°F Dutch oven preserves delicate proofed gas structure for taller oven spring.'
    }
  };
  const guidePhoto = GUIDE_PHOTO_MAP[g.slug] || null;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    image: guidePhoto ? `${SITE_ORIGIN}${guidePhoto.src}` : (g.diagram ? `${SITE_ORIGIN}${g.diagram.src}` : OG_IMAGE),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': fullUrl
    },
    author: {
      '@type': 'Organization',
      name: 'ProoferGuide Editorial Team',
      url: `${SITE_ORIGIN}/`
    },
    publisher: {
      '@type': 'Organization',
      name: 'ProoferGuide',
      logo: {
        '@type': 'ImageObject',
        url: LOGO_PNG
      }
    },
    datePublished: g.datePublished,
    dateModified: `${g.dateModified}T08:00:00Z`
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: g.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answerPlain
      }
    }))
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_ORIGIN}/guides/` },
      { '@type': 'ListItem', position: 3, name: g.breadcrumb, item: fullUrl }
    ]
  };

  const head = renderHead({
    title: `${g.title} | ProoferGuide`,
    description: g.description,
    canonicalPath,
    ogType: 'article',
    ogTitle: g.title,
    jsonLdBlocks: [articleSchema, faqSchema, breadcrumbSchema]
  });

  const takeawaysHtml = g.takeaways
    .map(
      (t) => `          <li class="flex items-start gap-2">
            <span class="text-brand-600 font-bold" aria-hidden="true">&bull;</span>
            <span>${t}</span>
          </li>`
    )
    .join('\n');

  const tocItemsHtml = [
    ...g.sections.map(
      (s, idx) => `          <li>
            <a href="#${s.id}" class="text-stone-700 hover:text-brand-600 flex items-center gap-1.5 transition-colors">
              <span class="text-stone-500 text-xs font-mono">0${idx + 1}.</span>
              <span class="truncate">${escapeHtml(s.heading)}</span>
            </a>
          </li>`
    ),
    `          <li>
            <a href="#faq" class="text-stone-700 hover:text-brand-600 flex items-center gap-1.5 transition-colors">
              <span class="text-stone-500 text-xs font-mono">0${g.sections.length + 1}.</span>
              <span>Frequently Asked Questions</span>
            </a>
          </li>`
  ].join('\n');

  const photoHtml = guidePhoto
    ? `      <!-- Editorial Kitchen Photograph -->
      <figure class="my-8">
        <img src="${guidePhoto.src}" alt="${escapeHtml(guidePhoto.alt)}" width="1280" height="720" loading="lazy" class="w-full rounded-xl border border-stone-200 shadow-sm aspect-video object-cover">
        <figcaption class="mt-2 text-xs text-stone-600 text-center">${escapeHtml(guidePhoto.caption)}</figcaption>
      </figure>\n`
    : '';

  const diagramHtml = g.diagram
    ? `      <!-- Technical Visual Diagram -->
      <figure class="my-8">
        <img src="${g.diagram.src}" alt="${escapeHtml(g.diagram.alt)}" width="840" height="310" class="w-full rounded-xl border border-stone-200 shadow-sm bg-brand-50">
        <figcaption class="mt-2 text-xs text-stone-600 text-center">${escapeHtml(g.diagram.caption)}</figcaption>
      </figure>\n`
    : '';

  const productCardsHtml = g.products.length
    ? `            <!-- Equipment Solutions Card Box -->
            <div class="not-prose my-6 p-5 bg-amber-50/70 border border-amber-200 rounded-xl">
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  Recommended Proofing Apparatus &amp; Tools
                </span>
                <span class="text-[11px] font-medium text-stone-600 uppercase tracking-wider">Affiliate Links</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
${g.products
  .map(
    (p) => `                <div class="bg-white p-4 rounded-lg border border-amber-200/80 shadow-sm flex flex-col justify-between">
                  <div>
                    <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 uppercase tracking-wider mb-1.5">${escapeHtml(p.badge)}</span>
                    <h3 class="font-bold text-sm text-brand-900 leading-snug mb-1">${escapeHtml(p.title)}</h3>
                    <p class="text-xs text-stone-600 leading-relaxed mb-3">${escapeHtml(p.description)}</p>
                  </div>
                  <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener sponsored nofollow" class="inline-flex items-center justify-center gap-1 w-full text-xs font-bold py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white transition-colors">
                    <span>${escapeHtml(p.ctaText)}</span>
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                  </a>
                </div>`
  )
  .join('\n')}
              </div>
            </div>`
    : '';

  const sectionsHtml = g.sections
    .map((s, idx) => {
      const isLast = idx === g.sections.length - 1;
      return `        <section id="${s.id}" class="scroll-mt-24">
          <h2 class="text-2xl font-serif font-bold text-brand-900 border-b border-stone-200 pb-2 mb-4">
            ${idx + 1}. ${escapeHtml(s.heading)}
          </h2>
          <div class="text-stone-700 leading-relaxed space-y-4">
            ${s.bodyHtml}
          </div>
${isLast ? '\n' + productCardsHtml : ''}
        </section>`;
    })
    .join('\n\n');

  const faqsHtml = g.faqs
    .map(
      (f) => `          <div class="p-4 bg-brand-50 border border-stone-200 rounded-lg">
            <h3 class="text-base font-bold text-brand-900 mb-2">${escapeHtml(f.question)}</h3>
            <p class="text-sm text-stone-700 leading-relaxed">${f.answerHtml}</p>
          </div>`
    )
    .join('\n');

  const relatedHtml = getRelatedGuides(g)
    .map(
      (r) => `        <a href="/guides/${r.slug}" class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <span class="inline-block text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider ${badgeClassFor(r.category)}">${escapeHtml(r.category)}</span>
            <h3 class="font-bold text-sm text-brand-900 group-hover:text-brand-600 transition-colors mt-2 leading-snug">${escapeHtml(r.title)}</h3>
            <p class="text-xs text-stone-600 line-clamp-2 mt-1">${escapeHtml(r.description)}</p>
          </div>
          <div class="flex items-center justify-between text-xs text-stone-600 font-medium mt-3 pt-2 border-t border-stone-100">
            <span>${r.readMinutes} min read</span>
            <span class="text-brand-600 font-bold group-hover:translate-x-0.5 transition-transform">Read &rarr;</span>
          </div>
        </a>`
    )
    .join('\n');

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('guides')}

  <!-- Breadcrumbs & Hero -->
  <div class="bg-brand-100/70 border-b border-stone-200">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav class="flex items-center gap-2 text-xs text-stone-600 mb-4" aria-label="Breadcrumb">
        <a href="/" class="hover:text-brand-900 transition-colors">Home</a>
        <span aria-hidden="true">/</span>
        <a href="/guides/" class="hover:text-brand-900 transition-colors">Guides</a>
        <span aria-hidden="true">/</span>
        <span class="text-brand-900 font-semibold truncate">${escapeHtml(g.breadcrumb)}</span>
      </nav>

      <div class="flex flex-wrap items-center gap-3 mb-3">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClassFor(g.category)}">
          ${escapeHtml(g.category)}
        </span>
        <span class="text-xs text-stone-600 font-medium flex items-center gap-1">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          ${g.readMinutes} min read
        </span>
        <span class="text-xs text-stone-500" aria-hidden="true">&bull;</span>
        <span class="text-xs text-stone-600">Updated: ${escapeHtml(g.updatedLabel)}</span>
      </div>

      <h1 class="text-3xl sm:text-4xl font-serif font-bold text-brand-900 tracking-tight leading-tight mb-3">
        ${escapeHtml(g.title)}
      </h1>
      <p class="text-lg text-stone-700 font-normal leading-relaxed">
        ${escapeHtml(g.subtitle)}
      </p>
    </div>
  </div>

  <!-- Main Article Body -->
  <main id="main-content" class="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
    <article class="bg-white rounded-xl shadow-sm border border-stone-200 p-6 sm:p-10 mb-8">
      <!-- Lead Intro -->
      <p class="text-lg text-stone-800 leading-relaxed mb-6 font-medium border-l-4 border-brand-accent pl-4 py-1 italic bg-brand-50 rounded-r">
        ${g.lead}
      </p>

      <!-- Key Takeaways Box -->
      <section class="bg-brand-50 border border-stone-200 rounded-lg p-5 mb-8" aria-labelledby="takeaways-heading">
        <h2 id="takeaways-heading" class="text-xs font-bold text-brand-900 uppercase tracking-wider mb-3 flex items-center gap-2">
          <svg class="w-4 h-4 text-brand-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
          Key Technical Takeaways
        </h2>
        <ul class="space-y-2 text-sm text-stone-700">
${takeawaysHtml}
        </ul>
      </section>

      <!-- Table of Contents -->
      <nav class="mb-8 p-4 bg-stone-50 border border-stone-200 rounded-lg" aria-label="Table of Contents">
        <span class="text-xs font-bold text-stone-600 uppercase tracking-wider block mb-2">In This Guide:</span>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
${tocItemsHtml}
        </ul>
      </nav>

${photoHtml}${diagramHtml}      <!-- Sections Content -->
      <div class="prose prose-stone max-w-none space-y-8">
${sectionsHtml}
      </div>

      <!-- Calculator Promotion Banner -->
      <div class="my-10 p-6 bg-brand-900 text-white rounded-xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <span class="text-xs font-bold text-brand-400 uppercase tracking-wider block mb-1">Interactive Tool</span>
          <h2 class="text-xl font-heading font-bold">Calculate Water Temp &amp; Proofing Times</h2>
          <p class="text-sm text-stone-300 mt-1 max-w-lg leading-relaxed">
            Eliminate thermal guesswork. Use our free Desired Dough Temperature (DDT) and proofer time calculator to dial in your bake today.
          </p>
        </div>
        <a href="/#calculator" class="shrink-0 px-5 py-2.5 bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-sm rounded-lg transition-all shadow">
          Open Calculator &rarr;
        </a>
      </div>

      <!-- FAQ Section -->
      <section id="faq" class="scroll-mt-24 pt-6 border-t border-stone-200">
        <h2 class="text-2xl font-serif font-bold text-brand-900 mb-4">Frequently Asked Questions</h2>
        <div class="space-y-4">
${faqsHtml}
        </div>
      </section>
    </article>

    <!-- Related Guides -->
    <section class="mb-12" aria-labelledby="related-heading">
      <div class="flex items-center justify-between mb-4">
        <h2 id="related-heading" class="text-lg font-bold font-serif text-brand-900">Related Proofing Guides</h2>
        <a href="/guides/" class="text-xs font-bold text-brand-600 hover:text-brand-700">View All Guides &rarr;</a>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
${relatedHtml}
      </div>
    </section>
  </main>

${renderFooter()}
</body>
</html>
`;

  fs.writeFileSync(path.join(GUIDES_DIR, g.slug), html, 'utf8');
}

// ---------------------------------------------------------------------------
// 4. Build privacy-policy.html, terms.html, and 404.html
// ---------------------------------------------------------------------------
function buildLegalPages() {
  const privacyHtml = `${renderHead({
    title: 'Privacy Policy | ProoferGuide',
    description: 'Privacy Policy for ProoferGuide.com detailing analytics consent, cookies, affiliate disclosures, and contact information.',
    canonicalPath: '/privacy-policy.html'
  })}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('legal')}
  <main id="main-content" class="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
    <div class="bg-white rounded-xl shadow-sm border border-stone-200 p-8 sm:p-12">
      <h1 class="text-3xl font-serif font-bold text-brand-900 mb-3">Privacy Policy</h1>
      <p class="text-sm text-stone-600 mb-8">Last updated: December 3, 2026</p>

      <div class="prose prose-stone max-w-none text-sm leading-relaxed">
        <p>Welcome to <strong>ProoferGuide.com</strong>. Your privacy is important to us. This Privacy Policy explains our practices regarding analytics consent, cookies, and affiliate disclosures.</p>

        <h2>1. Information We Collect</h2>
        <p>ProoferGuide does not require user accounts, logins, or personal financial information. If you opt in via our cookie banner, we collect anonymous aggregate traffic metrics through Google Analytics (such as pages viewed, general region, and device type) with IP anonymization enabled.</p>

        <h2>2. Cookies &amp; Analytics Consent</h2>
        <p>By default, Google Analytics storage is set to <strong>denied</strong> using Google Consent Mode v2 until you click "Accept Analytics" on the consent banner. You can update or withdraw your consent at any time using the <strong>Cookie Preferences</strong> link in the site footer.</p>

        <h2>3. Amazon Affiliate Disclosure</h2>
        <p>ProoferGuide.com is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com. As an Amazon Associate, we earn from qualifying purchases at zero additional cost to you. Clicking an Amazon link may place an Amazon tracking cookie in your browser.</p>

        <h2>4. Contact Information</h2>
        <p>If you have any questions or privacy requests regarding ProoferGuide.com, please email us at <a href="mailto:hello@prooferguide.com">hello@prooferguide.com</a>.</p>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>
`;

  const termsHtml = `${renderHead({
    title: 'Terms of Use | ProoferGuide',
    description: 'Terms of Use for ProoferGuide.com covering educational disclaimers, intellectual property, and external merchant links.',
    canonicalPath: '/terms.html'
  })}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('legal')}
  <main id="main-content" class="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
    <div class="bg-white rounded-xl shadow-sm border border-stone-200 p-8 sm:p-12">
      <h1 class="text-3xl font-serif font-bold text-brand-900 mb-3">Terms of Use</h1>
      <p class="text-sm text-stone-600 mb-8">Last updated: December 3, 2026</p>

      <div class="prose prose-stone max-w-none text-sm leading-relaxed">
        <p>By accessing and using <strong>ProoferGuide.com</strong>, you agree to comply with and be bound by the following terms and conditions.</p>

        <h2>1. Content &amp; Baking Disclaimer</h2>
        <p>All calculators, temperature recommendations, equipment specifications, and fermentation guides published on ProoferGuide are for educational and informational purposes only. Artisan baking outcomes vary by elevation, ambient conditions, flour protein, and starter vigor.</p>

        <h2>2. Intellectual Property</h2>
        <p>All text, diagrams, calculator formulas, schemas, and code published on this site are the property of ProoferGuide.com and protected by applicable copyright laws.</p>

        <h2>3. External Merchant Links</h2>
        <p>ProoferGuide provides affiliate links to external merchant websites (including Amazon.com). We do not control and are not responsible for third-party pricing, stock availability, or merchant business practices.</p>

        <h2>4. Contact</h2>
        <p>Questions about these terms may be sent to <a href="mailto:hello@prooferguide.com">hello@prooferguide.com</a>.</p>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>
`;

  const notFoundHtml = `${renderHead({
    title: 'Page Not Found (404) | ProoferGuide',
    description: 'The requested ProoferGuide page could not be found. Browse our equipment comparison matrix, DDT calculator, or proofing guides.',
    canonicalPath: '/404.html',
    noindex: true
  })}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('')}
  <main id="main-content" class="flex-grow flex items-center justify-center px-4 py-16">
    <div class="max-w-lg w-full bg-white rounded-2xl border border-stone-200 shadow-sm p-8 sm:p-10 text-center">
      <span class="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold uppercase tracking-wider mb-4">Error 404</span>
      <h1 class="text-3xl font-serif font-bold text-brand-900 mb-3">This loaf didn't rise.</h1>
      <p class="text-sm text-stone-600 leading-relaxed mb-8">
        We couldn't find the page you were looking for. It may have been moved or renamed. Jump back into our equipment specs, DDT calculator, or guide library below.
      </p>
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a href="/" class="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-bold transition-colors">
          Go to Spec Index
        </a>
        <a href="/#calculator" class="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-sm font-bold transition-colors">
          Open DDT Calculator
        </a>
        <a href="/guides/" class="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-brand-900 text-sm font-bold transition-colors">
          Browse Guides
        </a>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>
`;

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About ProoferGuide & Equipment Evaluation Methodology',
    url: `${SITE_ORIGIN}/about.html`,
    description: 'Learn how ProoferGuide evaluates dough proofing boxes, starter warmers, bannetons, and sourdough baking hardware.'
  };

  const aboutHtml = `${renderHead({
    title: 'About ProoferGuide & Evaluation Methodology | ProoferGuide',
    description: 'How ProoferGuide evaluates dough proofing chambers, starter warmers, pizza boxes, and sourdough baking tools with thermal and dimensional criteria.',
    canonicalPath: '/about.html',
    jsonLdBlocks: [aboutSchema]
  })}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('about')}
  <main id="main-content" class="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
    <div class="bg-white rounded-xl shadow-sm border border-stone-200 p-8 sm:p-12">
      <span class="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold uppercase tracking-wider mb-3">Editorial Standards</span>
      <h1 class="text-3xl sm:text-4xl font-serif font-bold text-brand-900 mb-4">About ProoferGuide &amp; Our Methodology</h1>
      <p class="text-sm text-stone-600 mb-8">Independent dough fermentation science, spec verification, and baker's tools.</p>

      <div class="prose prose-stone max-w-none text-sm leading-relaxed">
        <p><strong>ProoferGuide.com</strong> was built to solve a frustrating gap in home artisan baking: finding reliable, side-by-side specifications for dough proofers, starter warmers, bulk fermentation tubs, and core sourdough tools without wading through vague marketing claims.</p>

        <h2>How We Evaluate Proofing Equipment</h2>
        <ul>
          <li><strong>Thermal Stability &amp; Heat Transfer:</strong> We distinguish between radiant base heating, Peltier thermoelectric heating/cooling, and passive airtight insulation—and note real-world dough core behavior versus air probe readings.</li>
          <li><strong>Usable Internal Dimensions:</strong> External box footprints can mislead. We focus on usable internal clearance (whether a 6-quart Cambro tub, two 9-inch bannetons, or a standard quart starter jar actually fits).</li>
          <li><strong>Humidity &amp; Crust Protection:</strong> We evaluate whether a chamber maintains 75%–85% RH without dripping condensation onto shaped dough.</li>
          <li><strong>Sanitization &amp; Longevity:</strong> Warm, humid chambers invite mold if poorly designed; we highlight wipe-clean rigid walls, dishwasher-safe tubs, and proper drying practices for rattan bannetons.</li>
        </ul>

        <h2>Interactive Baker's Tools &amp; Printable Charts</h2>
        <p>Our free <a href="/#calculator">DDT &amp; Proofing Calculator</a>, dedicated <a href="/bake-schedule.html">Reverse Bake-Schedule Planner</a>, <a href="/hydration-calculator.html">Sourdough Hydration Calculator</a>, and <a href="/fridge-charts.html">Printable Fridge Charts</a> are built to give bakers instant, unit-synced (°F / °C) reference numbers on the bench.</p>

        <div class="not-prose grid grid-cols-1 sm:grid-cols-3 gap-4 my-8">
          <figure class="bg-brand-50 rounded-xl border border-stone-200 overflow-hidden">
            <img src="/assets/photos/dough-temp-probe.jpg" alt="Measuring core sourdough temperature in a graduated bulk fermentation tub" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
            <figcaption class="p-2.5 text-[11px] text-stone-600">Core dough temperature verification (DDT)</figcaption>
          </figure>
          <figure class="bg-brand-50 rounded-xl border border-stone-200 overflow-hidden">
            <img src="/assets/photos/rattan-banneton-proofing.jpg" alt="Shaped sourdough boule in a coiled rattan banneton beside a walnut UFO bread lame" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
            <figcaption class="p-2.5 text-[11px] text-stone-600">Banneton moisture wicking &amp; lame scoring</figcaption>
          </figure>
          <figure class="bg-brand-50 rounded-xl border border-stone-200 overflow-hidden">
            <img src="/assets/photos/artisan-sourdough-crumb.jpg" alt="Freshly baked artisan sourdough boule sliced open showing open honeycomb crumb" width="1280" height="720" loading="lazy" class="w-full aspect-video object-cover">
            <figcaption class="p-2.5 text-[11px] text-stone-600">Fermentation &amp; steam-baked crumb results</figcaption>
          </figure>
        </div>

        <h2>Reader Support &amp; Affiliate Transparency</h2>
        <p>ProoferGuide is independently funded through the Amazon Services LLC Associates Program. When you purchase a tool through our links, we may earn a small commission at zero extra cost to you. We curate a focused catalog of proven, actively stocked equipment rather than padding lists with unavailable private-label gadgets.</p>

        <h2>Contact &amp; Corrections</h2>
        <p>Spot a spec update or want to suggest a guide? Reach us anytime at <a href="mailto:hello@prooferguide.com">hello@prooferguide.com</a>.</p>
      </div>
    </div>
  </main>
${renderFooter()}
</body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, 'about.html'), aboutHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'privacy-policy.html'), privacyHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'terms.html'), termsHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, '404.html'), notFoundHtml, 'utf8');
}

// ---------------------------------------------------------------------------
// 5. Build robots.txt and HTTPS sitemap.xml
// ---------------------------------------------------------------------------
function buildSeoFiles() {
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

  const lastmod = '2026-12-09';
  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/bake-schedule.html`, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/hydration-calculator.html`, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/fridge-charts.html`, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/guides/`, changefreq: 'weekly', priority: '0.9' },
    ...guides.map((g) => ({
      loc: `${SITE_ORIGIN}/guides/${g.slug}`,
      changefreq: 'monthly',
      priority: '0.8'
    })),
    { loc: `${SITE_ORIGIN}/about.html`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_ORIGIN}/privacy-policy.html`, changefreq: 'yearly', priority: '0.3' },
    { loc: `${SITE_ORIGIN}/terms.html`, changefreq: 'yearly', priority: '0.3' }
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
}

// Run full build
buildHomePage();
buildToolPages();
buildGuidesIndex();
guides.forEach(buildGuidePage);
buildLegalPages();
buildSeoFiles();

console.log(`Built index.html, bake-schedule.html, hydration-calculator.html, fridge-charts.html, guides/index.html, ${guides.length} guides, about.html, privacy-policy.html, terms.html, 404.html, robots.txt, and sitemap.xml.`);
