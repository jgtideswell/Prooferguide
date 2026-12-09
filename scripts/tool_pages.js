const fs = require('fs');
const path = require('path');
const {
  SITE_ORIGIN,
  renderHead,
  renderHeader,
  renderFooter
} = require('./templates');

const ROOT = path.resolve(__dirname, '..');

function buildBakeSchedulePage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Sourdough Reverse Bake-Schedule Planner',
    url: `${SITE_ORIGIN}/bake-schedule.html`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    description:
      'Work backwards from your target oven time to compute exact timestamps for levain feeding, autolyse, mixing, coil folds, shaping, overnight cold retard, and Dutch oven baking.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Plan a Sourdough Bake Schedule Backwards From Oven Time',
    description: 'Step-by-step workflow to time levain peak, bulk fermentation, cold retard, and baking so fresh sourdough comes out right on time.',
    step: [
      { '@type': 'HowToStep', name: 'Choose Target Oven Load Time', text: 'Pick the exact hour you want to load your scored loaf into a preheated 475°F Dutch oven.' },
      { '@type': 'HowToStep', name: 'Select Chamber or Kitchen Temp', text: 'Set your proofer or room temperature (70°F–82°F) so bulk fermentation and levain peak hours adjust automatically.' },
      { '@type': 'HowToStep', name: 'Pick Overnight Cold Retard Duration', text: 'Select 10 to 24 hours of 38°F refrigerator retarding for flavor development and crisp scoring.' },
      { '@type': 'HowToStep', name: 'Print or Copy Your Timeline', text: 'Save or print the generated step-by-step timestamps directly for your kitchen fridge.' }
    ]
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How long before mixing should I feed my sourdough starter?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'At 78°F (25.5°C), a 1:2:2 levain peaks in roughly 4.5 to 5 hours. In a cooler 70°F kitchen, allow 7 to 8 hours for the starter to reach a domed 2.5x–3x peak.'
        }
      },
      {
        '@type': 'Question',
        name: 'How long should sourdough cold retard in the refrigerator?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '12 to 16 hours at 38°F–40°F is the classic sweet spot for blistered crusts, clean scoring, and balanced tang without risking over-fermentation.'
        }
      }
    ]
  };

  const head = renderHead({
    title: 'Sourdough Reverse Bake-Schedule Planner & Timeline Calculator | ProoferGuide',
    description:
      'Free sourdough reverse bake-schedule calculator. Enter your target oven time, proofer temperature, and overnight cold retard hours to generate a printable timestamped baking timeline.',
    canonicalPath: '/bake-schedule.html',
    jsonLdBlocks: [webAppSchema, howToSchema, faqSchema]
  });

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('calculator')}

  <main id="main-content" class="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
    <nav class="flex items-center gap-2 text-xs text-stone-600 mb-5 no-print" aria-label="Breadcrumb">
      <a href="/" class="hover:text-brand-900">Home</a>
      <span aria-hidden="true">/</span>
      <span class="font-semibold text-brand-900">Reverse Bake-Schedule Planner</span>
    </nav>

    <header class="max-w-3xl mb-8">
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 mb-3">
        Free Interactive Baker's Tool
      </span>
      <h1 class="text-3xl sm:text-4xl font-serif font-bold text-brand-900 tracking-tight leading-tight">
        Sourdough Reverse Bake-Schedule Planner
      </h1>
      <p class="mt-3 text-base text-stone-600 leading-relaxed">
        Work backwards from your exact target oven time. Enter when you want fresh bread, your proofer or kitchen temperature, and overnight fridge retard hours to generate a printable timestamped schedule.
      </p>
    </header>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
      <div class="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <label for="sched-bake-time" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Target Oven Load Time (Bake Day)
          </label>
          <input type="time" id="sched-bake-time" value="08:00" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
        </div>

        <div>
          <label for="sched-temp" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Proofer / Bulk Fermentation Temp
          </label>
          <select id="sched-temp" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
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
          <select id="sched-retard" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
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
            Print for Fridge
          </button>
        </div>

        <div class="pt-4 border-t border-stone-200 text-xs text-stone-600 space-y-2 no-print">
          <p class="font-bold text-brand-900 uppercase tracking-wider text-[11px]">Pair With Our Other Tools:</p>
          <ul class="space-y-1">
            <li><a href="/#calculator" class="text-brand-600 font-semibold underline">DDT Strike Water Temperature Calculator &rarr;</a></li>
            <li><a href="/hydration-calculator.html" class="text-brand-600 font-semibold underline">Baker's Percentage &amp; Hydration Calculator &rarr;</a></li>
            <li><a href="/fridge-charts.html" class="text-brand-600 font-semibold underline">Printable Sourdough Fridge Reference Charts &rarr;</a></li>
          </ul>
        </div>
      </div>

      <div class="lg:col-span-7 bg-brand-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div class="flex items-center justify-between pb-4 border-b border-brand-800 mb-4">
          <span class="text-xs uppercase font-bold tracking-widest text-brand-400">Reverse Sourdough Bake Timeline</span>
          <span class="text-xs text-stone-300">Auto-computed from oven time</span>
        </div>
        <ol id="sched-timeline" class="divide-y divide-brand-800/60"></ol>
      </div>
    </section>

    <!-- Recommended Hardware Strip -->
    <section class="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 mb-12 no-print">
      <h2 class="text-sm font-bold text-amber-900 uppercase tracking-wider mb-4">Tools That Keep Your Bake Schedule On Time</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 flex flex-col justify-between">
          <div>
            <h3 class="font-bold text-sm text-brand-900">Brød &amp; Taylor Folding Proofer (FP-105)</h3>
            <p class="text-xs text-stone-600 mt-1">Locks bulk fermentation at an exact 78°F so your 4.5-hour rise never drifts to 8 hours.</p>
          </div>
          <a href="https://link.amazon/B08eMvBZJ" target="_blank" rel="sponsored nofollow noopener" class="mt-3 text-center py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold">View on Amazon &rarr;</a>
        </div>
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 flex flex-col justify-between">
          <div>
            <h3 class="font-bold text-sm text-brand-900">Brød &amp; Taylor Sourdough Home (SH-100)</h3>
            <p class="text-xs text-stone-600 mt-1">Heats and cools your starter jar so levains peak right on the exact hour you need to mix.</p>
          </div>
          <a href="https://link.amazon/B0jhKWml5" target="_blank" rel="sponsored nofollow noopener" class="mt-3 text-center py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold">View on Amazon &rarr;</a>
        </div>
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 flex flex-col justify-between">
          <div>
            <h3 class="font-bold text-sm text-brand-900">Lodge 5-Qt Cast Iron Double Dutch Oven</h3>
            <p class="text-xs text-stone-600 mt-1">Flip-and-bake skillet base traps steam cleanly for tall morning oven spring.</p>
          </div>
          <a href="https://link.amazon/B0gZd8KJ7" target="_blank" rel="sponsored nofollow noopener" class="mt-3 text-center py-2 px-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold">View on Amazon &rarr;</a>
        </div>
      </div>
    </section>

    <!-- FAQs -->
    <section class="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
      <h2 class="text-2xl font-serif font-bold text-brand-900">Sourdough Scheduling FAQs</h2>
      <div class="p-4 bg-brand-50 rounded-xl border border-stone-200">
        <h3 class="font-bold text-sm text-brand-900">How long before mixing should I feed my sourdough starter?</h3>
        <p class="text-sm text-stone-700 mt-1">At 78°F (25.5°C), a 1:2:2 levain peaks in roughly 4.5 to 5 hours. In a cooler 70°F kitchen, allow 7 to 8 hours for a domed 2.5×–3× peak.</p>
      </div>
      <div class="p-4 bg-brand-50 rounded-xl border border-stone-200">
        <h3 class="font-bold text-sm text-brand-900">How long should sourdough cold retard in the refrigerator?</h3>
        <p class="text-sm text-stone-700 mt-1">12 to 16 hours at 38°F–40°F is the sweet spot for blistered crusts, clean scoring, and balanced tang without risking over-proofing.</p>
      </div>
    </section>
  </main>

${renderFooter()}
  <script src="/assets/home.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'bake-schedule.html'), html, 'utf8');
}

function buildHydrationCalculatorPage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: "Sourdough Baker's Percentage & Hydration Calculator",
    url: `${SITE_ORIGIN}/hydration-calculator.html`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    description:
      'Calculate exact gram weights for sourdough flour, water, levain, and salt using baker’s percentages, with automatic banneton and Dutch oven sizing recommendations.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is the best sourdough hydration percentage for beginners?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '68% to 72% hydration is ideal for beginners: wet enough for an open artisan crumb, yet sturdy enough to shape tightly without sticking.'
        }
      },
      {
        '@type': 'Question',
        name: 'How much flour makes one standard 9-inch sourdough boule?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '500g of flour at 75% hydration, 20% levain, and 2% salt yields 985g of total dough—an exact fit for a 9-inch round or 10-inch oval banneton and a 5-quart Dutch oven.'
        }
      }
    ]
  };

  const head = renderHead({
    title: "Sourdough Hydration & Baker's Percentage Calculator (Grams + Sizing) | ProoferGuide",
    description:
      'Free sourdough hydration and baker’s percentage calculator. Compute exact gram weights for flour, water, levain, and salt plus matched banneton and Dutch oven sizes.',
    canonicalPath: '/hydration-calculator.html',
    jsonLdBlocks: [webAppSchema, faqSchema]
  });

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('calculator')}

  <main id="main-content" class="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
    <nav class="flex items-center gap-2 text-xs text-stone-600 mb-5 no-print" aria-label="Breadcrumb">
      <a href="/" class="hover:text-brand-900">Home</a>
      <span aria-hidden="true">/</span>
      <span class="font-semibold text-brand-900">Hydration &amp; Baker's % Calculator</span>
    </nav>

    <header class="max-w-3xl mb-8">
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 mb-3">
        Free Interactive Baker's Tool
      </span>
      <h1 class="text-3xl sm:text-4xl font-serif font-bold text-brand-900 tracking-tight leading-tight">
        Sourdough Hydration &amp; Baker's Percentage Calculator
      </h1>
      <p class="mt-3 text-base text-stone-600 leading-relaxed">
        Scale any sourdough recipe cleanly in grams. Enter flour per loaf, hydration %, levain %, salt %, and loaf count to compute exact weights plus the right banneton and Dutch oven size.
      </p>
    </header>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
      <div class="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="hyd-flour" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">Flour per Loaf (g)</label>
            <input type="number" id="hyd-flour" value="500" min="200" max="1500" step="25" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          </div>
          <div>
            <label for="hyd-loaves" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">Number of Loaves</label>
            <input type="number" id="hyd-loaves" value="1" min="1" max="12" step="1" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label for="hyd-water-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">Hydration (%)</label>
            <input type="number" id="hyd-water-pct" value="75" min="55" max="95" step="1" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          </div>
          <div>
            <label for="hyd-levain-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">Levain (%)</label>
            <input type="number" id="hyd-levain-pct" value="20" min="5" max="35" step="1" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          </div>
          <div>
            <label for="hyd-salt-pct" class="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">Salt (%)</label>
            <input type="number" id="hyd-salt-pct" value="2" min="1" max="3.5" step="0.1" class="w-full bg-brand-50 border border-stone-300 rounded-lg px-3 py-2 text-sm font-medium text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-accent">
          </div>
        </div>

        <div class="pt-2 no-print">
          <button type="button" class="btn-print-page px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-brand-900 text-xs font-bold transition-colors">
            Print Formula Sheet
          </button>
        </div>

        <div class="pt-4 border-t border-stone-200 text-xs text-stone-600 space-y-2 no-print">
          <p class="font-bold text-brand-900 uppercase tracking-wider text-[11px]">Next Steps for Bake Day:</p>
          <ul class="space-y-1">
            <li><a href="/#calculator" class="text-brand-600 font-semibold underline">Compute Strike Water Temp (DDT Calculator) &rarr;</a></li>
            <li><a href="/bake-schedule.html" class="text-brand-600 font-semibold underline">Build Your Reverse Bake Schedule &rarr;</a></li>
            <li><a href="/fridge-charts.html" class="text-brand-600 font-semibold underline">Print Banneton &amp; Temp Fridge Charts &rarr;</a></li>
          </ul>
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

        <div class="pt-4 border-t border-brand-800 flex flex-wrap items-center justify-between gap-3 no-print">
          <a href="https://link.amazon/B07lYj96w" target="_blank" rel="sponsored nofollow noopener" class="text-xs font-bold text-brand-400 hover:text-white underline">
            Weigh accurately with the OXO 11-lb Pull-Out Scale &rarr;
          </a>
          <a id="hyd-vessel-btn" href="https://link.amazon/B0gZd8KJ7" target="_blank" rel="sponsored nofollow noopener" class="px-4 py-2 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white font-bold text-xs transition-colors">
            View 5-Qt Double Dutch on Amazon &rarr;
          </a>
        </div>
      </div>
    </section>

    <figure class="mb-12">
      <img src="/assets/diagrams/banneton-sizing-chart.svg" alt="Banneton sizing and Dutch oven pairing chart by total dough weight" width="840" height="300" loading="lazy" class="w-full rounded-2xl border border-stone-200 shadow-sm bg-white">
    </figure>

    <section class="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
      <h2 class="text-2xl font-serif font-bold text-brand-900">Baker's Percentage FAQs</h2>
      <div class="p-4 bg-brand-50 rounded-xl border border-stone-200">
        <h3 class="font-bold text-sm text-brand-900">What is the best sourdough hydration percentage for beginners?</h3>
        <p class="text-sm text-stone-700 mt-1">68% to 72% hydration is ideal for beginners: wet enough for an open artisan crumb, yet sturdy enough to shape tightly without sticking.</p>
      </div>
      <div class="p-4 bg-brand-50 rounded-xl border border-stone-200">
        <h3 class="font-bold text-sm text-brand-900">How much flour makes one standard 9-inch sourdough boule?</h3>
        <p class="text-sm text-stone-700 mt-1">500g of flour at 75% hydration, 20% levain, and 2% salt yields 985g of dough—an exact fit for a 9-inch round or 10-inch oval banneton and a 5-quart Dutch oven.</p>
      </div>
    </section>
  </main>

${renderFooter()}
  <script src="/assets/home.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'hydration-calculator.html'), html, 'utf8');
}

function buildFridgeChartsPage() {
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Printable Sourdough Fermentation & Proofing Reference Charts',
    description: 'Four printable kitchen reference charts covering sourdough fermentation temperature zones, poke test diagnostics, banneton & Dutch oven sizing, and scoring angles.',
    step: [
      { '@type': 'HowToStep', name: 'Check Fermentation Temp Band', text: 'Use the 38°F–100°F zone chart to dial in yeast vs. lactic acid flavor.' },
      { '@type': 'HowToStep', name: 'Run the Poke Test', text: 'Verify 3–5 second slow half-rebound before loading dough into the oven.' },
      { '@type': 'HowToStep', name: 'Match Basket & Dutch Oven', text: 'Pair 850g–950g dough with a 9" round / 10" oval banneton and 5-Qt Double Dutch Oven.' },
      { '@type': 'HowToStep', name: 'Score at 30°–45°', text: 'Hold a sharp bread lame shallow to lift a crisp sourdough ear.' }
    ]
  };

  const head = renderHead({
    title: 'Printable Sourdough Fridge Charts (Temp, Poke Test, Sizing & Scoring) | ProoferGuide',
    description:
      'Free printable sourdough reference charts for your kitchen fridge: fermentation temperature zones, poke test visual diagnostic, banneton & Dutch oven sizing, and 35° scoring angle guide.',
    canonicalPath: '/fridge-charts.html',
    jsonLdBlocks: [howToSchema]
  });

  const html = `${head}
<body class="bg-brand-50 text-brand-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-accent selection:text-white">
${renderHeader('guides')}

  <main id="main-content" class="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 mb-3">
          Free Printable Kitchen Reference
        </span>
        <h1 class="text-3xl sm:text-4xl font-serif font-bold text-brand-900 tracking-tight">
          Printable Sourdough Fridge Reference Charts
        </h1>
        <p class="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
          Bookmark or print these four visual sourdough charts for your kitchen counter—clean print styles automatically hide menus and banners.
        </p>
      </div>
      <button type="button" onclick="window.print()" class="no-print shrink-0 px-5 py-3 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs sm:text-sm font-bold shadow-md transition-colors">
        Print All Charts for Fridge
      </button>
    </div>

    <div class="space-y-8">
      <section class="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-serif font-bold text-brand-900 mb-3">1. Sourdough Fermentation Temperature Zones</h2>
        <img src="/assets/diagrams/sourdough-temp-zones.svg" alt="Sourdough fermentation temperature zones from 38°F cold retard to 100°F+ thermal yeast stress" width="840" height="310" class="w-full rounded-xl border border-stone-200">
      </section>

      <section class="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-serif font-bold text-brand-900 mb-3">2. Poke Test Visual Diagnostic (Under vs. Optimal vs. Over-Proofed)</h2>
        <img src="/assets/diagrams/poke-test-diagnostic.svg" alt="Visual diagnostic comparison of under-proofed, optimal, and over-proofed dough poke tests" width="840" height="340" loading="lazy" class="w-full rounded-xl border border-stone-200">
      </section>

      <section class="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-serif font-bold text-brand-900 mb-3">3. Banneton &amp; Dutch Oven Sizing by Dough Weight</h2>
        <img src="/assets/diagrams/banneton-sizing-chart.svg" alt="Banneton sizing and Dutch oven pairing chart by total dough weight" width="840" height="300" loading="lazy" class="w-full rounded-xl border border-stone-200">
      </section>

      <section class="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-serif font-bold text-brand-900 mb-3">4. Scoring Blade Angle &amp; Ear Formation</h2>
        <img src="/assets/diagrams/scoring-angle-ear.svg" alt="Sourdough scoring blade angle diagram comparing 30 to 45 degree shallow ear cut versus 90 degree vertical cut" width="840" height="310" loading="lazy" class="w-full rounded-xl border border-stone-200">
      </section>
    </div>
  </main>

${renderFooter()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'fridge-charts.html'), html, 'utf8');
}

function buildToolPages() {
  buildBakeSchedulePage();
  buildHydrationCalculatorPage();
  buildFridgeChartsPage();
}

module.exports = { buildToolPages };
