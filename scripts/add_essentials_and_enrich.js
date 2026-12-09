const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GUIDES_JSON = path.join(ROOT, 'src', 'data', 'guides.json');
const TODAY = '2026-12-09';

// Exact curated affiliate cards (ONLY from the 22-item catalog)
const CARD = {
  fp105: {
    badge: 'Folding Proofer',
    title: 'Brød & Taylor Folding Proofer & Slow Cooker (FP-105)',
    description: 'Calibrated radiant base plate with stainless water tray for steady 70°F–120°F proofing and 75%–85% RH.',
    url: 'https://link.amazon/B08eMvBZJ',
    ctaText: 'View on Amazon'
  },
  sh100: {
    badge: 'Heats & Cools',
    title: 'Brød & Taylor Sourdough Home (SH-100)',
    description: 'Thermoelectric mini-chamber that actively heats and cools (41°F–122°F) for clockwork starter schedules.',
    url: 'https://link.amazon/B0jhKWml5',
    ctaText: 'View on Amazon'
  },
  cozyBread: {
    badge: 'Starter Warmer',
    title: 'Cozy Bread Sourdough Starter Warmer Pad',
    description: '1°F precision countertop starter warming pad (70°F–100°F) with timer for active winter levains.',
    url: 'https://link.amazon/B0hxouKNd',
    ctaText: 'View on Amazon'
  },
  sourKeeper: {
    badge: '2-in-1 Warmer',
    title: 'SourKeeper, Larger 2-in-1 Sourdough Starter Warmer',
    description: 'Oversized 2-in-1 warming platform sized for larger starter jars and small bulk dough bowls.',
    url: 'https://link.amazon/B039pEJqD',
    ctaText: 'View on Amazon'
  },
  cambro: {
    badge: 'Graduated Tub',
    title: 'Cambro Camwear 6-Quart Round Graduated Container',
    description: 'Commercial-grade clear polycarbonate bulk fermentation tub with crisp volume markings.',
    url: 'https://link.amazon/B024WJ31i',
    ctaText: 'View on Amazon'
  },
  kneadAce: {
    badge: 'Starter Jar Kit',
    title: 'KneadAce Pro Sourdough Starter Jar Kit',
    description: 'Wide-mouth straight glass starter jar with feeding-day band, thermometer strip, and breathable lid.',
    url: 'https://link.amazon/B08NvLjuN',
    ctaText: 'View on Amazon'
  },
  weck742: {
    badge: 'German Glass Jars',
    title: 'Weck 742 0.5-Liter Tulip Glass Sourdough Jars (Set of 2)',
    description: 'Classic heavy glass jars with loose-fitting glass lids that vent CO2 naturally with zero rust.',
    url: 'https://link.amazon/B00oCeBXt',
    ctaText: 'View on Amazon'
  },
  superbaking: {
    badge: 'All-in-One Kit',
    title: 'Superbaking Banneton Proofing Basket & Sourdough Starter Kit',
    description: 'Complete natural rattan banneton and sourdough baking bundle with linen liners and shaping tools.',
    url: 'https://link.amazon/B09XntIzz',
    ctaText: 'View on Amazon'
  },
  saintGermain: {
    badge: 'Handmade Rattan',
    title: 'Saint Germain Bakery Handmade Rattan Banneton',
    description: 'Chemical-free handmade Indonesian rattan proofing basket with washable linen liner.',
    url: 'https://link.amazon/B08xZRNHq',
    ctaText: 'View on Amazon'
  },
  doyolla: {
    badge: '2-Pack Bannetons',
    title: 'DOYOLLA Oval & Round Banneton 2-Pack',
    description: '9-inch round and 10-inch oval natural rattan baskets with liners for boules and batards.',
    url: 'https://link.amazon/B04MlOFqI',
    ctaText: 'View on Amazon'
  },
  lodgeDouble: {
    badge: 'Double Dutch Oven',
    title: 'Lodge 5-Quart Cast Iron Double Dutch Oven',
    description: 'Flip-and-bake seasoned cast iron pot whose shallow skillet lid loads boules safely with locked-in steam.',
    url: 'https://link.amazon/B0gZd8KJ7',
    ctaText: 'View on Amazon'
  },
  lodgeEnameled: {
    badge: 'Enameled Dutch Oven',
    title: 'Lodge 6-Qt Enameled Dutch Oven',
    description: 'Roomy 6-quart porcelain-enameled cast iron vessel for large 1 kg country loaves with zero seasoning.',
    url: 'https://link.amazon/B0jlGB6Te',
    ctaText: 'View on Amazon'
  },
  oxoScale: {
    badge: 'Pull-Out Scale',
    title: 'OXO Good Grips 11-Pound Stainless Steel Kitchen Scale (Pull-Out Display)',
    description: '1g precision baker’s scale with pull-out screen that stays visible underneath wide dough tubs.',
    url: 'https://link.amazon/B07lYj96w',
    ctaText: 'View on Amazon'
  },
  escaliScale: {
    badge: 'Baker’s Gram Scale',
    title: 'Escali Primo Digital Kitchen Scale',
    description: 'Durable, sealed-button 1g digital kitchen scale trusted for exact hydration and levain ratios.',
    url: 'https://link.amazon/B0aJfVH2v',
    ctaText: 'View on Amazon'
  },
  javelin: {
    badge: 'DDT Core Probe',
    title: 'Lavatools Javelin PRO Duo Instant-Read Thermometer',
    description: 'Fast 2–3 second NIST-traceable digital probe (±0.9°F) for DDT strike water, dough core, and 205°F bakes.',
    url: 'https://link.amazon/B0bX3ovhR',
    ctaText: 'View on Amazon'
  },
  ufoLame: {
    badge: 'Scoring Lame',
    title: 'Wire Monkey UFO Bread Lame',
    description: 'Ergonomic palm-grip wooden scoring lame for effortless, razor-sharp sourdough ears.',
    url: 'https://link.amazon/A0f4Teh06',
    ctaText: 'View on Amazon'
  },
  breadSling: {
    badge: 'Dutch Oven Sling',
    title: 'Silicone Dutch Oven Bread Sling (Long-Handle Mat)',
    description: 'Reusable long-handled silicone mat for safely lowering proofed dough into 475°F Dutch ovens.',
    url: 'https://link.amazon/B052JkAue',
    ctaText: 'View on Amazon'
  },
  doughWhisk: {
    badge: 'Mixing Tool',
    title: 'Zulay Kitchen Danish Dough Whisk',
    description: 'Coiled stainless steel dough whisk that blends shaggy high-hydration sourdough mixes effortlessly.',
    url: 'https://link.amazon/B01HqKmJa',
    ctaText: 'View on Amazon'
  },
  benchScraper: {
    badge: 'Shaping Tool',
    title: 'OXO Good Grips Bench Scraper',
    description: 'Sturdy stainless bench scraper for dividing dough, building boule tension, and lifting pizza balls.',
    url: 'https://link.amazon/B02HgRBDL',
    ctaText: 'View on Amazon'
  }
};

const NEW_GUIDES = [
  {
    slug: 'lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html',
    category: 'Dough Styles',
    isComparison: true,
    title: 'Lodge 5-Quart Double Dutch Oven vs. Lodge 6-Qt Enameled Dutch Oven for Sourdough',
    subtitle: 'Flip-and-Bake Bare Cast Iron vs. High-Capacity Porcelain Enamel',
    breadcrumb: 'Lodge 5-Qt Double vs. 6-Qt Enameled',
    description: 'Head-to-head comparison of the Lodge 5-Quart Cast Iron Double Dutch Oven and Lodge 6-Quart Enameled Dutch Oven for sourdough oven spring, safety, and crust blister.',
    diagram: {
      src: '/assets/diagrams/double-dutch-oven-steam.svg',
      alt: 'Flip-and-bake Double Dutch Oven steam trapping diagram with silicone bread sling',
      caption: 'Figure 1: Flipping the Lodge 5-Quart Double Dutch Oven turns the shallow skillet lid into a burn-free hearth base.'
    },
    lead: 'Once your dough finishes proofing, trapped baking steam determines whether you get a dramatic bakery ear or a tight, dull crust. Lodge’s two most popular Amazon Dutch ovens—the bare 5-Quart Double Dutch Oven and the 6-Quart Enameled pot—handle 475°F sourdough baking very differently.',
    takeaways: [
      'The Lodge 5-Quart Double Dutch Oven flips upside down so you load dough onto the flat shallow skillet lid—eliminating knuckle burns.',
      'Bare cast iron handles unlimited 500°F+ dry preheats forever; enameled pots can craze or stain if dry-preheated past 500°F repeatedly.',
      'The Lodge 6-Quart Enameled pot gives extra interior room for oversized 1 kg–1.2 kg boules and doubles effortlessly for acidic tomato stews.',
      'Pair either pot with a long-handled Silicone Bread Sling to prevent bottom scorching and simplify loading.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Side-by-Side Sourdough Baking Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Factor</th><th class="p-3 border-b">Lodge 5-Qt Double Dutch Oven</th><th class="p-3 border-b">Lodge 6-Qt Enameled</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Loading Safety</td><td class="p-3">Shallow skillet base (zero drop-in risk)</td><td class="p-3">Deep walls (use a <a href="/guides/silicone-dutch-oven-bread-sling-vs-parchment-paper.html" class="text-brand-600 font-semibold underline">silicone bread sling</a>)</td></tr><tr><td class="p-3 font-semibold">Max Preheat Temp</td><td class="p-3">500°F+ indefinitely</td><td class="p-3">Rated to 500°F (keep to 475°F for longevity)</td></tr><tr><td class="p-3 font-semibold">Best Dough Weight</td><td class="p-3">750g – 950g (classic 500g flour boule)</td><td class="p-3">900g – 1,250g (large country loaves)</td></tr><tr><td class="p-3 font-semibold">Maintenance</td><td class="p-3">Light oil seasoning; zero staining</td><td class="p-3">No seasoning; wash with warm soapy water</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Preventing Burnt Sourdough Bottoms in Cast Iron',
        bodyHtml: `<p>Both Lodge pots hold tremendous thermal mass, which can over-char the bottom crust during a 45-minute bake. Slip a cold aluminum sheet pan onto the oven rack directly below your Dutch oven when you remove the lid at minute 20—this simple heat shield keeps bottom crusts crisp and golden instead of blackened. Check our <a href="/#calculator" class="text-brand-600 font-semibold underline">Baker’s Percentage Calculator</a> to size your loaf weight to your pot.</p>`
      },
      {
        id: 'section-3',
        heading: 'Which Lodge Dutch Oven Should You Buy?',
        bodyHtml: `<p>Buy the <strong>Lodge 5-Quart Double Dutch Oven</strong> if sourdough bread is your primary goal—it costs less, shrugs off 500°F dry preheats, and makes scoring and loading dramatically safer. Buy the <strong>Lodge 6-Quart Enameled Dutch Oven</strong> if you bake oversized 1.1 kg loaves or want one gorgeous everyday pot for both bread and soups.</p>`
      }
    ],
    products: [CARD.lodgeDouble, CARD.lodgeEnameled],
    faqs: [
      { question: 'Should I drop an ice cube inside a Dutch oven for extra steam?', answer: 'In bare cast iron (5-Qt Double), a single ice cube tucked under the bread sling works great. In enameled cast iron, avoid dropping ice directly onto blazing-hot bare enamel to prevent thermal shock crazing.' },
      { question: 'Will a 10-inch oval batard fit inside the Lodge 5-Quart Double Dutch Oven?', answer: 'Yes—a slightly compact 10-inch batard fits diagonally across the 10.25-inch skillet base cleanly.' }
    ]
  },
  {
    slug: 'oxo-good-grips-11-lb-scale-vs-escali-primo-bread-baking.html',
    category: 'Temperature & DDT',
    isComparison: true,
    title: 'OXO Good Grips 11-lb Pull-Out Scale vs. Escali Primo for Bread Baking',
    subtitle: 'Pull-Out Display Ergonomics vs. Bulletproof Sealed-Button Simplicity',
    breadcrumb: 'OXO 11-lb vs. Escali Primo Scale',
    description: 'Compare the OXO Good Grips 11-Pound Stainless Steel Scale against the Escali Primo Digital Scale for weighing flour, hydration ratios, and sourdough levains.',
    lead: 'Consistent fermentation begins with gram-accurate hydration math. On Amazon, two scales dominate sourdough kitchens: the OXO Good Grips 11-lb scale with its signature pull-out screen, and the compact Escali Primo workhorse.',
    takeaways: [
      'OXO’s pull-out display slides 3 inches forward so wide mixing bowls and 6-quart Cambro tubs never block your gram readout.',
      'Escali Primo costs roughly half as much, features sealed flour-proof buttons, and lasts for years on two standard AA batteries.',
      'Both weigh up to 5,000 grams (11 lbs) in 1-gram increments—plenty for double-loaf 2 kg batches.',
      'For ultra-tiny salt or commercial yeast additions under 5g, tare carefully or verify with a 0.1g micro-scale.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Baker’s Scale Feature Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Feature</th><th class="p-3 border-b">OXO Good Grips 11-lb</th><th class="p-3 border-b">Escali Primo</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Max Capacity</td><td class="p-3">11 lb / 5,000 g (1g steps)</td><td class="p-3">11 lb / 5,000 g (1g steps)</td></tr><tr><td class="p-3 font-semibold">Large-Bowl Visibility</td><td class="p-3">Pull-out backlit display</td><td class="p-3">Fixed front screen (can be shadowed)</td></tr><tr><td class="p-3 font-semibold">Cleanup</td><td class="p-3">Removable stainless steel top</td><td class="p-3">Wipe-clean sealed plastic body</td></tr><tr><td class="p-3 font-semibold">Auto-Shutoff</td><td class="p-3">~6 min (ample for mixing)</td><td class="p-3">4 min</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Why Pull-Out Screens Matter with 6-Quart Bulk Tubs',
        bodyHtml: `<p>When you set a wide 9-inch stainless bowl or a <a href="/guides/brod-and-taylor-6l-container-vs-cambro-6-quart-round-tub.html" class="text-brand-600 font-semibold underline">6-quart Cambro bulk tub</a> onto a small scale, the rim overhangs the display and forces you to crouch down to read your water weight. The <strong>OXO 11-lb scale</strong> solves this permanently with its retractable cord screen and removable dishwasher-safe stainless platform.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Choose the <strong>OXO Good Grips 11-lb Scale</strong> if you mix directly inside large bowls or bulk tubs and want maximum visibility. Choose the <strong>Escali Primo</strong> if you want a compact, ultra-reliable \$25 scale that fits in any drawer.</p>`
      }
    ],
    products: [CARD.oxoScale, CARD.escaliScale],
    faqs: [
      { question: 'Is 1-gram accuracy precise enough for sourdough baking?', answer: 'Yes—for 500g–1,000g flour batches, 1g increments are exact for flour, water, levain, and salt (e.g., 10g salt = 2%).' },
      { question: 'Can I calculate my baker’s percentages automatically?', answer: 'Yes—use our <a href="/#calculator" class="text-brand-600 font-semibold underline">Baker’s Percentage &amp; Hydration Calculator</a> on the homepage to generate exact gram weights.' }
    ]
  },
  {
    slug: 'superbaking-kit-vs-saint-germain-doyolla-bannetons.html',
    category: 'Humidity & Apparatus',
    isComparison: true,
    title: 'Superbaking Starter Kit vs. Saint Germain & DOYOLLA Bannetons',
    subtitle: 'All-in-One Sourdough Bundle vs. Standalone Handmade Rattan Baskets',
    breadcrumb: 'Superbaking vs. Saint Germain & DOYOLLA',
    description: 'Compare Amazon’s top-selling Superbaking all-in-one banneton kit against standalone Saint Germain Bakery and DOYOLLA 2-pack rattan proofing baskets.',
    diagram: {
      src: '/assets/diagrams/banneton-sizing-chart.svg',
      alt: 'Banneton sizing and Dutch oven pairing chart by dough weight',
      caption: 'Figure 1: Matching dough weight to 8-inch, 9-inch round, or 10-inch oval bannetons prevents flat spread or rim overflow.'
    },
    lead: 'When buying rattan proofing baskets on Amazon, you face a classic choice: grab an all-in-one Superbaking kit packed with liners, scrapers, and a lame, or buy dedicated rattan baskets from Saint Germain Bakery or DOYOLLA and pick your own standalone tools.',
    takeaways: [
      'Superbaking delivers unmatched beginner value—bundling natural Indonesian rattan baskets, linen liners, lame, whisk, and scrapers in one box.',
      'Saint Germain Bakery focuses on heavier, chemical-free, splinter-free single rattan baskets for bakers who already own scales and lames.',
      'DOYOLLA’s 9" Round + 10" Oval 2-pack is the fastest way to proof a boule and a batard side-by-side on weekend bakes.',
      'Match basket size to dough weight: 9" round or 10" oval is ideal for standard 850g–950g (500g flour) sourdough loaves.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Banneton Brand Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Brand</th><th class="p-3 border-b">What You Get</th><th class="p-3 border-b">Best For</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Superbaking Kit</td><td class="p-3">Banneton(s) + liners + lame + tools</td><td class="p-3">First-time sourdough bakers &amp; gifts</td></tr><tr><td class="p-3 font-semibold">Saint Germain Bakery</td><td class="p-3">Heavy handmade rattan basket + liner</td><td class="p-3">Bakers upgrading single-basket quality</td></tr><tr><td class="p-3 font-semibold">DOYOLLA 2-Pack</td><td class="p-3">9" Round + 10" Oval + cloth liners</td><td class="p-3">Multi-loaf weekend bakers</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Seasoning & Caring for Any Rattan Basket',
        bodyHtml: `<p>Regardless of brand, never soak rattan cane in soapy water. Dust lightly with white rice flour before loading dough (see our <a href="/guides/banneton-proofing-basket-sizing-care-guide.html" class="text-brand-600 font-semibold underline">Banneton Sizing &amp; Care Guide</a>), tap out excess flour after baking, and dry the basket in a warm turned-off oven (150°F residual heat) to keep it mold-free for years.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Starting from scratch? Buy the <strong>Superbaking Kit</strong>. Already own a lame and whisk and want two shapes? Buy the <strong>DOYOLLA 2-Pack</strong>. Want one heirloom-sturdy handmade cane basket? Choose <strong>Saint Germain Bakery</strong>.</p>`
      }
    ],
    products: [CARD.superbaking, CARD.saintGermain],
    faqs: [
      { question: 'Should I choose a 9-inch round or 10-inch oval banneton first?', answer: 'If you bake in a round 5-Qt or 6-Qt Dutch oven, a 9-inch round banneton matches the pot geometry effortlessly; 10-inch ovals produce longer sandwich-friendly slices.' },
      { question: 'Do all three brands include washable linen liners?', answer: 'Yes—use the linen liner dusted with rice flour for wet 78%+ hydration doughs, or remove it for classic spiral flour rings.' }
    ]
  },
  {
    slug: 'kneadace-pro-starter-jar-vs-weck-742-tulip-jars.html',
    category: 'Starter & Schedules',
    isComparison: true,
    title: 'KneadAce Pro Sourdough Starter Jar Kit vs. Weck 742 Tulip Jars',
    subtitle: 'Feature-Packed Straight Cylinder vs. Iconic All-Glass German Pair',
    breadcrumb: 'KneadAce Pro vs. Weck 742',
    description: 'Compare Amazon’s bestselling KneadAce Pro Sourdough Starter Jar Kit against Weck 742 0.5-Liter Tulip Glass Jars on capacity, scraping ease, and tracking tools.',
    diagram: {
      src: '/assets/diagrams/starter-peak-stages.svg',
      alt: 'Sourdough starter peak stages visual guide from freshly fed to domed peak and fallen',
      caption: 'Figure 1: Straight-walled jars and elastic level bands make spotting the exact 2.5×–3× domed peak effortless.'
    },
    lead: 'Two starter jars rule Amazon’s sourdough charts: the modern KneadAce Pro starter kit (complete with thermometer strip, feeding-day tracker band, and spatula) and the timeless German Weck 742 2-pack. Here is how they compare in daily feeding.',
    takeaways: [
      'KneadAce Pro offers larger 24–34 oz capacity, 100% straight vertical sides, a feeding-day elastic band, and an adhesive temperature strip right out of the box.',
      'Weck 742 gives you two heavy 500 ml glass jars with all-glass resting lids—ideal for clean jar-to-jar rotation with zero metal or cloth lids.',
      'KneadAce’s straight walls make judging true 2× and 3× volume rises more accurate than a gently curved tulip jar.',
      'Both fit comfortably inside the Brød & Taylor Sourdough Home or on top of a Cozy Bread warming pad.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Starter Jar Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Spec</th><th class="p-3 border-b">KneadAce Pro Jar Kit</th><th class="p-3 border-b">Weck 742 (Set of 2)</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Capacity</td><td class="p-3">24–34 oz (large multi-loaf levain)</td><td class="p-3">17 oz / 500 ml each (2 jars)</td></tr><tr><td class="p-3 font-semibold">Wall Geometry</td><td class="p-3">Straight vertical cylinder</td><td class="p-3">Subtle tulip curve</td></tr><tr><td class="p-3 font-semibold">Tracking Accessories</td><td class="p-3">Day band + temp strip + spatula</td><td class="p-3">None (add rubber band)</td></tr><tr><td class="p-3 font-semibold">Lid Style</td><td class="p-3">Breathable cloth + solid metal lid</td><td class="p-3">All-glass loose resting lid</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Spotting Peak Activity Without Guessing',
        bodyHtml: `<p>Knowing when your starter hits its domed peak—before it collapses into sharp vinegar acidity—transforms loaf lift. Slide the elastic band right onto the starting line after feeding and watch for a 2.5×–3× convex dome full of fine webbing. Pair your jar with a <a href="/guides/sourdough-home-temperature-scheduling-guide.html" class="text-brand-600 font-semibold underline">controlled starter schedule</a> to hit peak right at mix time.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Pick the <strong>KneadAce Pro Kit</strong> if you want one big, straight-walled starter jar with every tracking accessory built in. Pick the <strong>Weck 742 2-Pack</strong> if you prefer small-batch low-discard maintenance and love swapping into a freshly dishwashed all-glass jar every week.</p>`
      }
    ],
    products: [CARD.kneadAce, CARD.weck742],
    faqs: [
      { question: 'Should I use the cloth cover or solid lid on the KneadAce jar?', answer: 'Use the loose solid lid (unscrewed a half-turn) during daily fermentation to keep the starter surface from drying out; cloth covers let dry kitchen air form a crust on top.' },
      { question: 'Do both jars fit inside the Brød & Taylor Sourdough Home?', answer: 'Yes—both the Weck 742 and the KneadAce jar fit cleanly inside the Sourdough Home.' }
    ]
  },
  {
    slug: 'sourkeeper-2-in-1-warmer-vs-cozy-bread-starter-warmer.html',
    category: 'Starter & Schedules',
    isComparison: true,
    title: 'SourKeeper Larger 2-in-1 Warmer vs. Cozy Bread Starter Warmer Pad',
    subtitle: 'Oversized 2-in-1 Jar & Bowl Platform vs. Compact Countertop Coaster',
    breadcrumb: 'SourKeeper 2-in-1 vs. Cozy Bread',
    description: 'Compare the SourKeeper Larger 2-in-1 Sourdough Starter Warmer against the Cozy Bread Sourdough Starter Warmer Pad on footprint, versatility, and cold-room warmth.',
    lead: 'Dedicated starter warmers eliminate sluggish winter levains without taking over your kitchen counter. Comparing the larger SourKeeper 2-in-1 platform against the slim Cozy Bread coaster clarifies which format matches your jars and bowls.',
    takeaways: [
      'SourKeeper’s larger 2-in-1 design accommodates oversized 34 oz starter jars and smaller bulk dough bowls, giving more versatility than tiny single-jar pads.',
      'Cozy Bread takes up minimal 4.5-inch coaster space and offers crisp 1°F digital increments (70°F–100°F) with an auto-shutoff timer.',
      'Both safely avoid the 130°F yeast-killing heat of standard coffee mug warmers.',
      'In chilly rooms under 65°F, covering a bare pad with an inverted bowl or dome traps uniform warmth around the entire jar.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Feature & Footprint Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Feature</th><th class="p-3 border-b">SourKeeper Larger 2-in-1</th><th class="p-3 border-b">Cozy Bread Warmer Pad</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Platform Size</td><td class="p-3">Oversized (large jars + small bowls)</td><td class="p-3">Compact 4.5" jar coaster</td></tr><tr><td class="p-3 font-semibold">Temp Range</td><td class="p-3">70°F – 100°F yeast-safe band</td><td class="p-3">70°F – 100°F (1°F increments)</td></tr><tr><td class="p-3 font-semibold">Best Use Case</td><td class="p-3">Starters + single-loaf warm-ups</td><td class="p-3">Minimalist daily starter jar</td></tr><tr><td class="p-3 font-semibold">Active Cooling?</td><td class="p-3">No (heating only)</td><td class="p-3">No (heating only)</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'When to Upgrade to Active Heating + Cooling',
        bodyHtml: `<p>Both SourKeeper and Cozy Bread excel from October through April when kitchens dip to 60°F–68°F. If your summer kitchen hits 80°F+ and you want to slow starter feedings down to once a week, step up to the Peltier-cooled <a href="/guides/sourdough-home-temperature-scheduling-guide.html" class="text-brand-600 font-semibold underline">Brød &amp; Taylor Sourdough Home</a>.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Pick the <strong>SourKeeper 2-in-1</strong> if you keep a big levain jar or occasionally want to warm a small dough bowl on the same unit. Pick the <strong>Cozy Bread Pad</strong> if you want the sleekest possible single-jar coaster on a crowded counter.</p>`
      }
    ],
    products: [CARD.sourKeeper, CARD.cozyBread],
    faqs: [
      { question: 'What temperature should I set my starter warmer to?', answer: 'Start at 76°F–78°F (24.5°C–25.5°C) and verify the actual starter core with a digital probe after 2 hours.' },
      { question: 'Can I leave either starter warmer running overnight?', answer: 'Yes—both operate at safe low wattage; using an auto-shutoff timer prevents your levain from over-fermenting and collapsing before morning.' }
    ]
  },
  {
    slug: 'wire-monkey-ufo-lame-vs-traditional-stick-lame-sourdough.html',
    category: 'Humidity & Apparatus',
    isComparison: true,
    title: 'Wire Monkey UFO Bread Lame vs. Traditional Stick Lame for Sourdough Ears',
    subtitle: 'Palm-Grip Precision & 35° Scoring Angles Compared',
    breadcrumb: 'UFO Lame vs. Stick Lame',
    description: 'Compare the Wire Monkey UFO palm-grip bread lame against traditional long-handled stick lames for scoring cold-retarded sourdough boules and decorative patterns.',
    diagram: {
      src: '/assets/diagrams/scoring-angle-ear.svg',
      alt: 'Sourdough scoring blade angle diagram comparing 30 to 45 degree shallow ear cut versus 90 degree vertical cut',
      caption: 'Figure 1: Holding the lame at a shallow 30°–45° angle creates the thin overlapping dough lip that curls into a crisp ear.'
    },
    lead: 'Properly proofed dough still needs a confident, clean slash to open smoothly in a 475°F Dutch oven. Comparing the ergonomic Wire Monkey UFO palm lame against a traditional curved stick lame shows why so many sourdough bakers switch to the UFO.',
    takeaways: [
      'The Wire Monkey UFO places the razor blade right under your fingertips—giving dramatically better angle control for curved 35° ear slashes and wheat-stalk scoring.',
      'Traditional stick lames offer longer reach for scoring deep loaves or quick straight baguette slashes on a hot peel.',
      'The UFO retracts the blade cleanly inside its walnut/maple disc for safe drawer storage with zero loose leather sleeves.',
      'Always score cold-retarded dough straight from the 38°F fridge—chilled dough skin cuts twice as cleanly as warm dough.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'UFO Lame vs. Stick Lame Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Factor</th><th class="p-3 border-b">Wire Monkey UFO Lame</th><th class="p-3 border-b">Traditional Stick Lame</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Grip &amp; Control</td><td class="p-3">Direct fingertip palm grip</td><td class="p-3">Long wooden pen handle</td></tr><tr><td class="p-3 font-semibold">Decorative Scoring</td><td class="p-3">Effortless curves &amp; leaves</td><td class="p-3">Clumsier on tight arcs</td></tr><tr><td class="p-3 font-semibold">Blade Safety</td><td class="p-3">Blade tucks inside wood disc</td><td class="p-3">Requires snap-on cover</td></tr><tr><td class="p-3 font-semibold">Blade Compatibility</td><td class="p-3">Standard double-edge razors</td><td class="p-3">Standard double-edge razors</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Three Rules for Reliable Sourdough Ears',
        bodyHtml: `<p>First, proof dough to the exact sweet spot (use our <a href="/guides/over-proofing-vs-under-proofing-visual-guide.html" class="text-brand-600 font-semibold underline">Poke Test Visual Guide</a>). Second, chill shaped dough for 12–16 hours so the skin firms up. Third, commit to one decisive 0.5-inch-deep slash at a <strong>35° shallow angle</strong>—never saw back and forth.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>For home sourdough boules and batards, the <strong>Wire Monkey UFO Bread Lame</strong> is a massive ergonomic upgrade over cheap stick lames and pays for itself in cleaner ears on the very first bake.</p>`
      }
    ],
    products: [CARD.ufoLame, CARD.doyolla],
    faqs: [
      { question: 'How often should I replace my bread lame razor blade?', answer: 'Swap to a fresh corner or new double-edge blade every 6–10 loaves—a dull blade drags sticky dough and ruins oven spring.' },
      { question: 'Should I wet or oil the razor blade before scoring?', answer: 'Wiping the blade edge with a damp towel or a whisper of olive oil helps it glide through sticky 80%+ hydration dough without snagging.' }
    ]
  },
  {
    slug: 'silicone-dutch-oven-bread-sling-vs-parchment-paper.html',
    category: 'Dough Styles',
    isComparison: true,
    title: 'Silicone Dutch Oven Bread Sling vs. Parchment Paper for Sourdough',
    subtitle: 'Reusable Burn-Free Loading, Bottom Crust Heat & Cost Compared',
    breadcrumb: 'Silicone Sling vs. Parchment',
    description: 'Compare a reusable long-handled silicone Dutch oven bread sling against disposable parchment paper slings for 475°F sourdough baking.',
    lead: 'Lowering a scored boule into a 475°F cast iron Dutch oven with crumpled parchment paper leads to charred paper edges, wrinkled loaf bottoms, and recurring waste. Reusable long-handled silicone bread slings fix all three—with one minor browning quirk.',
    takeaways: [
      'A silicone bread sling replaces hundreds of sheets of parchment paper and provides sturdy long handles for burn-free Dutch oven loading.',
      'Silicone slightly insulates the bottom crust—helping prevent the infamous burnt-black bottom common in blazing-hot cast iron pots.',
      'Parchment paper stays slightly crisper underneath if you bake at 500°F+ (check your silicone sling’s 480°F rating).',
      'Wash silicone slings with warm soapy water right after baking; never slice bread directly on top of the silicone.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Sling vs. Parchment Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Criteria</th><th class="p-3 border-b">Silicone Bread Sling</th><th class="p-3 border-b">Parchment Paper</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Reusability</td><td class="p-3">Hundreds of bakes</td><td class="p-3">Single use (chars at 475°F)</td></tr><tr><td class="p-3 font-semibold">Bottom Scorch Shield</td><td class="p-3">Gentle insulation (golden base)</td><td class="p-3">Minimal insulation</td></tr><tr><td class="p-3 font-semibold">Max Temp Rating</td><td class="p-3">480°F (250°C)</td><td class="p-3">425°F–450°F (browns at 475°F)</td></tr><tr><td class="p-3 font-semibold">Loaf Side Creases</td><td class="p-3">Flat smooth base</td><td class="p-3">Crumpled edges indent crust</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Best Pairing with Lodge Dutch Ovens',
        bodyHtml: `<p>In a deep <a href="/guides/lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html" class="text-brand-600 font-semibold underline">Lodge 6-Quart Enameled Dutch Oven</a>, the extra-long handles of a <strong>silicone bread sling</strong> drape cleanly over the rim so you can drop and lift a 1 kg loaf without ever touching 475°F iron.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>At under \$15, a <strong>Silicone Dutch Oven Bread Sling</strong> pays for itself in 2 months of parchment savings and makes every single Dutch oven bake cleaner and safer.</p>`
      }
    ],
    products: [CARD.breadSling, CARD.lodgeDouble],
    faqs: [
      { question: 'Can I leave the silicone sling handles sticking out under the Dutch oven lid?', answer: 'Tuck the long handles gently inside the pot against the walls before closing the lid so the steam seal remains 100% tight.' },
      { question: 'Why does silicone sometimes smell slightly after high-heat baking?', answer: 'Bake a brand-new sling empty at 400°F for 20 minutes once before first use, and wash with unscented dish soap (scented soaps absorb into silicone).' }
    ]
  },
  {
    slug: 'complete-sourdough-toolkit-budget-vs-pro-setup.html',
    category: 'Proofer Chambers',
    isComparison: true,
    title: 'The Complete Sourdough Toolkit: Under-$120 Starter Setup vs. Pro Precision Setup',
    subtitle: 'Exactly What to Buy First (and What to Upgrade Later) for Bakery-Quality Bread',
    breadcrumb: 'Budget vs. Pro Sourdough Toolkit',
    description: 'Compare a lean under-$120 beginner sourdough baking kit against a pro-grade temperature-controlled setup featuring a folding proofer, Sourdough Home, and precision tools.',
    lead: 'You do not need \$600 of gear to bake extraordinary sourdough—but buying the wrong first tools wastes money fast. Here is the exact comparison between a smart under-\$120 starter kit and a fully temperature-controlled pro home setup.',
    takeaways: [
      'The 4 non-negotiable day-one tools are a 1g digital scale, a steam-trapping Dutch oven, a proofing basket, and a sharp scoring lame.',
      'Adding a graduated 6-quart bulk tub and a 2-second instant-read thermometer eliminates 90% of fermentation guesswork.',
      'Upgrading to the Brød & Taylor FP-105 and Sourdough Home locks in year-round consistency regardless of winter drafts or summer heat.',
      'Use our free homepage DDT Calculator and Reverse Bake-Schedule Planner to pair your tools with predictable timing.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Budget Starter Kit vs. Pro Precision Setup',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Role</th><th class="p-3 border-b">Budget Setup (~$110–$140)</th><th class="p-3 border-b">Pro Precision Setup</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Weighing</td><td class="p-3">Escali Primo Scale</td><td class="p-3">OXO Good Grips 11-lb Pull-Out Scale</td></tr><tr><td class="p-3 font-semibold">Starter Care</td><td class="p-3">Weck 742 Jars + Cozy Bread Pad</td><td class="p-3">KneadAce Pro Jar + Sourdough Home (SH-100)</td></tr><tr><td class="p-3 font-semibold">Bulk &amp; Proofing</td><td class="p-3">Cambro 6Qt Tub + VIVOSUN Mat</td><td class="p-3">Cambro 6Qt + Brød &amp; Taylor FP-105 Proofer</td></tr><tr><td class="p-3 font-semibold">Shaping &amp; Scoring</td><td class="p-3">Superbaking Banneton Kit</td><td class="p-3">Saint Germain Banneton + Wire Monkey UFO Lame</td></tr><tr><td class="p-3 font-semibold">Baking Vessel</td><td class="p-3">Lodge 5-Qt Double Dutch Oven + Sling</td><td class="p-3">Lodge 6-Qt Enameled + Silicone Bread Sling</td></tr><tr><td class="p-3 font-semibold">Temp Verification</td><td class="p-3">Lavatools Javelin PRO Duo</td><td class="p-3">Lavatools Javelin PRO Duo</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Smart Upgrade Order (Zero Wasted Purchases)',
        bodyHtml: `<p>Start with the <strong>Escali/OXO scale</strong>, <strong>Lodge 5-Qt Double Dutch Oven</strong>, <strong>Superbaking kit</strong> (or <strong>DOYOLLA 2-pack</strong>), and a <strong>Cambro 6-quart tub</strong>. Once you bake weekly, add the <strong>Lavatools Javelin PRO</strong> probe and a <strong>Cozy Bread / VIVOSUN</strong> warmer—then graduate to the <strong>Brød &amp; Taylor FP-105</strong> when you want clockwork, all-season fermentation. Plan your first bake with our <a href="/#calculator" class="text-brand-600 font-semibold underline">Reverse Bake-Schedule Planner</a>.</p>`
      },
      {
        id: 'section-3',
        heading: 'Don’t Overlook Small Ergonomic Helpers',
        bodyHtml: `<p>Three inexpensive tools save frustration every single bake: a <strong>Zulay Danish Dough Whisk</strong> for clump-free mixing, an <strong>OXO Bench Scraper</strong> for taut pre-shaping, and a <strong>Silicone Bread Sling</strong> for burn-free loading.</p>`
      }
    ],
    products: [CARD.superbaking, CARD.fp105],
    faqs: [
      { question: 'What is the single most important first tool to buy for sourdough?', answer: 'A 1-gram digital kitchen scale (OXO 11-lb or Escali Primo). Weighing flour and water in grams fixes more failed loaves than any other piece of gear.' },
      { question: 'Can I bake sourdough without a Dutch oven?', answer: 'Yes—on a preheated baking steel with a tray of boiling water underneath—though a Lodge Dutch oven traps steam far more reliably in standard vented home ovens.' }
    ]
  }
];

function normalizeNew(b) {
  const faqs = b.faqs.map((f) => ({
    question: f.question,
    answerHtml: f.answer,
    answerPlain: f.answer.replace(/<[^>]+>/g, '')
  }));
  const plainText = [
    b.lead,
    b.takeaways.join(' '),
    b.sections.map((s) => `${s.heading} ${s.bodyHtml}`).join(' '),
    faqs.map((f) => `${f.question} ${f.answerPlain}`).join(' ')
  ]
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = plainText.split(' ').filter(Boolean).length;
  return {
    number: 0,
    slug: b.slug,
    category: b.category,
    isComparison: Boolean(b.isComparison),
    title: b.title,
    subtitle: b.subtitle,
    breadcrumb: b.breadcrumb,
    description: b.description,
    datePublished: `${TODAY}T08:00:00Z`,
    dateModified: TODAY,
    updatedLabel: TODAY,
    wordCount,
    readMinutes: Math.max(2, Math.round(wordCount / 200)),
    diagram: b.diagram || null,
    lead: b.lead,
    takeaways: b.takeaways,
    sections: b.sections,
    products: b.products,
    faqs
  };
}

// Pillar guide enrichment (extra deep-dive section + inline internal cross-links + diagrams)
const PILLAR_ENRICHMENTS = {
  'banneton-proofing-basket-sizing-care-guide.html': {
    diagram: {
      src: '/assets/diagrams/banneton-sizing-chart.svg',
      alt: 'Banneton sizing and Dutch oven pairing chart by dough weight',
      caption: 'Figure 1: Matching total dough weight to 8", 9" round, or 10" oval bannetons and 5-Qt vs 6-Qt Dutch ovens.'
    },
    extraSection: {
      id: 'section-4',
      heading: 'Pairing Basket Size with Dutch Oven Diameter & Scoring Tools',
      bodyHtml: `<p>Your proofing basket should always match your baking vessel: a <strong>9-inch round banneton</strong> drops cleanly into a 5-quart <a href="/guides/lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html" class="text-brand-600 font-semibold underline">Lodge Double Dutch Oven</a>, while oversized 10–11 inch country loaves need a 6-quart pot. For clean scoring after cold retarding, see our <a href="/guides/wire-monkey-ufo-lame-vs-traditional-stick-lame-sourdough.html" class="text-brand-600 font-semibold underline">UFO Lame vs. Stick Lame guide</a> and compare kits in <a href="/guides/superbaking-kit-vs-saint-germain-doyolla-bannetons.html" class="text-brand-600 font-semibold underline">Superbaking vs. Saint Germain &amp; DOYOLLA</a>.</p>`
    }
  },
  'sourdough-home-temperature-scheduling-guide.html': {
    diagram: {
      src: '/assets/diagrams/starter-peak-stages.svg',
      alt: 'Sourdough starter peak stages visual guide from freshly fed to domed peak and fallen',
      caption: 'Figure 1: Visual peak stages inside a straight-walled starter jar—mix dough at Stage 3 (domed peak).'
    },
    extraSection: {
      id: 'section-4',
      heading: 'Choosing the Right Jar & Syncing With Your Bake Timeline',
      bodyHtml: `<p>Pair the Sourdough Home with a straight-walled jar so rise ratios stay crystal clear—see our <a href="/guides/kneadace-pro-starter-jar-vs-weck-742-tulip-jars.html" class="text-brand-600 font-semibold underline">KneadAce Pro vs. Weck 742 comparison</a>. To work backwards from your exact target oven time, plug your starter peak window into our interactive <a href="/#calculator" class="text-brand-600 font-semibold underline">Reverse Bake-Schedule Planner</a> on the homepage.</p>`
    }
  },
  'brod-and-taylor-folding-proofer-setup-guide.html': {
    extraSection: {
      id: 'section-4',
      heading: 'Complete FP-105 Bake-Day Workflow & Common Pitfalls',
      bodyHtml: `<p>For repeatable bakery loaves, preheat the FP-105 to 78°F with 80 ml warm tap water 20 minutes before mixing. Calculate your exact strike water using our <a href="/#calculator" class="text-brand-600 font-semibold underline">4-Factor Sourdough DDT Calculator</a> so dough enters the chamber already at 78°F, and ferment inside a graduated <a href="/guides/brod-and-taylor-6l-container-vs-cambro-6-quart-round-tub.html" class="text-brand-600 font-semibold underline">6-quart Cambro tub</a>. Curious how the FP-105 stacks up against budget heat mats? Read <a href="/guides/brod-and-taylor-fp-105-vs-vivosun-thermostat-heat-mat.html" class="text-brand-600 font-semibold underline">FP-105 vs. VIVOSUN Heat Mat</a>.</p>`
    }
  },
  'ideal-proofing-temperature-for-sourdough.html': {
    extraSection: {
      id: 'section-4',
      heading: 'Matching Temperature to Your Exact Bake Schedule',
      bodyHtml: `<p>Every 4°F shift changes sourdough fermentation speed by roughly 25%. Use our <a href="/#calculator" class="text-brand-600 font-semibold underline">Reverse Bake-Schedule Planner &amp; DDT Calculator</a> to dial in exact hours, and verify your dough core temperature—not just room air—with an instant-read probe (see <a href="/guides/thermopro-tp19h-vs-lavatools-javelin-pro-dough-thermometer.html" class="text-brand-600 font-semibold underline">Instant-Read Dough Thermometer Comparison</a>).</p>`
    }
  },
  'desired-dough-temperature-ddt-calculator-guide.html': {
    extraSection: {
      id: 'section-4',
      heading: 'Step-by-Step Bake-Day DDT Checklist',
      bodyHtml: `<p>1) Weigh flour and water on a <a href="/guides/oxo-good-grips-11-lb-scale-vs-escali-primo-bread-baking.html" class="text-brand-600 font-semibold underline">1g digital baker’s scale</a>. 2) Probe flour, room air, and peak levain with a fast penetration thermometer. 3) Enter all three into our <a href="/#calculator" class="text-brand-600 font-semibold underline">interactive 4-factor DDT Calculator</a> and bookmark your custom URL for winter vs. summer bakes.</p>`
    }
  },
  'over-proofing-vs-under-proofing-visual-guide.html': {
    extraSection: {
      id: 'section-4',
      heading: 'How Scoring & Dutch Oven Steam Amplify Proofing Results',
      bodyHtml: `<p>Even perfectly proofed dough needs a decisive 35° slash and locked-in steam to spring tall. Pair your poke-test diagnostics with our <a href="/guides/wire-monkey-ufo-lame-vs-traditional-stick-lame-sourdough.html" class="text-brand-600 font-semibold underline">Scoring Angle &amp; Lame Guide</a> and <a href="/guides/lodge-5-quart-double-dutch-oven-vs-6-quart-enameled-sourdough.html" class="text-brand-600 font-semibold underline">Dutch Oven Steam Trapping Comparison</a>.</p>`
    }
  }
};

const existing = JSON.parse(fs.readFileSync(GUIDES_JSON, 'utf8'));
const newSlugs = new Set(NEW_GUIDES.map((g) => g.slug));

const enrichedExisting = existing
  .filter((g) => !newSlugs.has(g.slug))
  .map((g) => {
    const enr = PILLAR_ENRICHMENTS[g.slug];
    if (!enr) return g;
    const sections = g.sections.some((s) => s.id === enr.extraSection.id)
      ? g.sections
      : [...g.sections, enr.extraSection];
    const diagram = enr.diagram || g.diagram;
    const plainText = [
      g.lead,
      g.takeaways.join(' '),
      sections.map((s) => `${s.heading} ${s.bodyHtml}`).join(' '),
      g.faqs.map((f) => `${f.question} ${f.answerPlain}`).join(' ')
    ]
      .join(' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const wordCount = plainText.split(' ').filter(Boolean).length;
    return {
      ...g,
      diagram,
      sections,
      dateModified: TODAY,
      updatedLabel: TODAY,
      wordCount,
      readMinutes: Math.max(2, Math.round(wordCount / 200))
    };
  });

const combined = [...enrichedExisting, ...NEW_GUIDES.map(normalizeNew)].map((g, i) => ({
  ...g,
  number: i + 1
}));

fs.writeFileSync(GUIDES_JSON, JSON.stringify(combined, null, 2), 'utf8');
console.log(`Updated guides.json: ${combined.length} total guides (${NEW_GUIDES.length} newly added, ${Object.keys(PILLAR_ENRICHMENTS).length} pillar guides enriched).`);
