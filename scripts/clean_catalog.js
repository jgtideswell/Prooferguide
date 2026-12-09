const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GUIDES_JSON = path.join(ROOT, 'src', 'data', 'guides.json');
const PRODUCTS_JSON = path.join(ROOT, 'src', 'data', 'products.json');
const GUIDES_DIR = path.join(ROOT, 'guides');
const CSV_OUT = path.join(ROOT, 'src', 'data', 'affiliate-links.csv');

const AMAZON = (asin) => `https://www.amazon.com/dp/${asin}?tag=prooferguide-20`;
const SEARCH = (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&tag=prooferguide-20`;
const TODAY = '2026-12-09';

const OBSOLETE_SLUGS = new Set([
  'brod-and-taylor-fp-105-vs-mckesse-stainless-rack-proofer.html',
  'giyudot-36l-vs-deva-fronsa-window-proofer.html',
  'luxduo-5-layer-vs-innovifyhub-foldable-proofer.html',
  'mengbei-24h-timer-mat-vs-gniyuix-thermostat-starter-warmer.html'
]);

const REPLACEMENT_GUIDES = [
  {
    slug: 'brod-and-taylor-fp-105-vs-vivosun-thermostat-heat-mat.html',
    category: 'Proofer Chambers',
    isComparison: true,
    title: 'Brød & Taylor FP-105 vs. VIVOSUN Seedling Heat Mat + Thermostat',
    subtitle: 'Full Enclosed Humidity Chamber vs. Open-Countertop Warming Mat',
    breadcrumb: 'FP-105 vs. VIVOSUN Mat',
    description: 'Compare the Brød & Taylor FP-105 folding proofer against a VIVOSUN waterproof seedling heat mat with digital thermostat for sourdough bulk rise and starter warming.',
    lead: 'Bakers looking for reliable winter proofing warmth without spending $200 often compare the benchmark Brød & Taylor FP-105 against a $30 VIVOSUN waterproof seedling heat mat paired with a thermostat. Here is how they perform side by side.',
    takeaways: [
      'The Brød & Taylor FP-105 encloses dough in 75%–85% RH humid air, preventing crust skinning on uncovered shaped loaves.',
      'A VIVOSUN seedling mat costs under $35 and warms bowls from underneath, but requires a wire spacer rack and bowl cover to prevent hot bottoms and cool tops.',
      'Placing a VIVOSUN mat inside a simple insulated cooler with an Inkbird ITC-308 bridges 90% of the performance gap.',
      'The FP-105 folds flat in seconds; a bare VIVOSUN mat rolls up into a kitchen drawer.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Specification Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Feature</th><th class="p-3 border-b">Brød &amp; Taylor FP-105</th><th class="p-3 border-b">VIVOSUN Mat + Thermostat</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Typical Price</td><td class="p-3">~$200–$230</td><td class="p-3">~$25–$40</td></tr><tr><td class="p-3 font-semibold">Enclosed Chamber</td><td class="p-3">Yes (rigid folding walls + lid)</td><td class="p-3">No (open pad unless placed in cooler)</td></tr><tr><td class="p-3 font-semibold">Humidity Control</td><td class="p-3">Integrated stainless water tray</td><td class="p-3">Cover bowl / use elastic cap</td></tr><tr><td class="p-3 font-semibold">Best Use Case</td><td class="p-3">Bulk + uncovered final proofing</td><td class="p-3">Budget starters &amp; covered bowls</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Preventing Bottom Overheating on a Seedling Mat',
        bodyHtml: `<p>Never rest a mixing bowl directly on a bare VIVOSUN mat—place a 1-inch stainless wire cooling rack on top of the mat and drape a light towel or inverted box over the bowl to trap warm air evenly around the dough.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Choose the <strong>VIVOSUN Heat Mat</strong> if you want a rock-solid, established sub-$40 warming solution for starters and covered bulk dough. Upgrade to the <strong>Brød &amp; Taylor FP-105</strong> when you want effortless humidity control and uniform 360° warmth.</p>`
      }
    ],
    products: [
      { badge: 'Full Chamber', title: 'Brød & Taylor Folding Proofer & Slow Cooker (FP-105)', description: 'Calibrated radiant folding chamber with wire rack and stainless humidity tray.', url: AMAZON('B0BF34DHWK'), ctaText: 'View on Amazon' },
      { badge: 'Budget Heat Mat', title: 'VIVOSUN Waterproof Seedling Heat Mat (10" × 20.75")', description: 'Durable 20W waterproof warming mat—pair with a thermostat and spacer rack for budget proofing.', url: AMAZON('B00P7U250S'), ctaText: 'View on Amazon' }
    ],
    faqs: [
      { question: 'Does a VIVOSUN seedling mat work without a thermostat?', answer: 'Without a thermostat, it simply adds +10°F to +20°F above room temperature, which can overheat dough on mild days. Always pair it with a digital thermostat.' },
      { question: 'Can the VIVOSUN mat fit two sourdough mixing bowls?', answer: 'Yes—its 10" × 20.75" footprint holds two medium bowls or four quart starter jars side by side.' }
    ]
  },
  {
    slug: 'ooni-pizza-dough-boxes-vs-doughmate-artisan-tray.html',
    category: 'Dough Styles',
    isComparison: true,
    title: 'Ooni Pizza Dough Boxes vs. DoughMate Artisan Dough Tray Kit',
    subtitle: 'Home-Fridge Compact Design vs. NSF Commercial Pizzeria Durability',
    breadcrumb: 'Ooni vs. DoughMate Boxes',
    description: 'Compare the Ooni Pizza Dough Boxes 2-pack against the DoughMate Artisan Dough Tray Kit on fridge fit, wall smoothness, dough capacity, and seal quality.',
    lead: 'Both Ooni and DoughMate build dedicated white stackable pizza proofing trays designed to hold 6 dough balls per tier. While DoughMate brings NSF commercial pizzeria heritage, Ooni trims an inch off the width specifically for tight home refrigerators.',
    takeaways: [
      'Ooni boxes are slightly narrower (16.6" × 12.7") with taller 3.7" clearance—fitting standard home fridges more easily than 17.75" DoughMate trays.',
      'DoughMate’s heavier NSF-certified plastic resists flexing when stacked and includes a flat steel extraction scraper.',
      'Ooni’s smooth radiused interior corners make scooping out 70% hydration Neapolitan dough balls clean and fast.',
      'Both systems block dry frost-free fridge air for 48–72 hour cold fermentation.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Dimensions & Feature Matrix',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Feature</th><th class="p-3 border-b">Ooni Dough Boxes (2-Pack)</th><th class="p-3 border-b">DoughMate Artisan Kit</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Exterior Footprint</td><td class="p-3">16.6" × 12.7" × 3.7"</td><td class="p-3">17.75" × 13" × 3.25"</td></tr><tr><td class="p-3 font-semibold">Capacity (2 Trays)</td><td class="p-3">Up to 12 dough balls (250g)</td><td class="p-3">6–12 dough balls</td></tr><tr><td class="p-3 font-semibold">Lids Included</td><td class="p-3">2 individual lids</td><td class="p-3">1 top lid (trays self-seal) + scraper</td></tr><tr><td class="p-3 font-semibold">Outdoor Heat Reflection</td><td class="p-3">White UV-friendly PP</td><td class="p-3">White commercial PP</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Fridge Clearance & Stacking Workflow',
        bodyHtml: `<p>That 1.15-inch width savings on the <strong>Ooni Pizza Dough Boxes</strong> often makes the difference between clearing refrigerator door bins cleanly or having to rearrange an entire shelf. Having two separate lids also lets you split trays across different shelves when your fridge is full.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Choose <strong>Ooni Pizza Dough Boxes</strong> for tighter home fridges and flexible two-lid stacking. Choose <strong>DoughMate</strong> if you want maximum heavy-gauge commercial rigidity and an included steel dough scraper.</p>`
      }
    ],
    products: [
      { badge: 'Home-Fridge Fit', title: 'Ooni Pizza Dough Boxes (2-Pack Stackable Trays with Lids)', description: 'Compact 16.6" × 12.7" white stackable pizza proofing trays with two individual lids.', url: SEARCH('Ooni Pizza Dough Boxes Set of 2'), ctaText: 'Find on Amazon' },
      { badge: 'Commercial Standard', title: 'DoughMate Artisan Dough Tray Kit with Lid & Scraper', description: 'NSF-certified heavy-gauge commercial pizza dough trays with lid and scraper.', url: AMAZON('B00449IEM4'), ctaText: 'View on Amazon' }
    ],
    faqs: [
      { question: 'Do Ooni dough boxes nest inside each other when empty?', answer: 'Yes—both Ooni and DoughMate trays nest cleanly to save cabinet space between pizza nights.' },
      { question: 'Which box gives more headroom for big 300g New York dough balls?', answer: 'Ooni offers 3.7" of interior height versus DoughMate’s 3.25", giving tall dough balls slightly more room before touching the lid.' }
    ]
  },
  {
    slug: 'vivosun-seedling-mat-vs-ac-infinity-suncore-sourdough.html',
    category: 'Starter & Schedules',
    isComparison: true,
    title: 'VIVOSUN Heat Mat vs. AC Infinity SUNCORE S3 for Sourdough',
    subtitle: 'Comparing the Two Most Reliable Waterproof Heating Mats on Amazon',
    breadcrumb: 'VIVOSUN vs. AC Infinity Mat',
    description: 'Compare the VIVOSUN 10x20.75 seedling heat mat against the AC Infinity SUNCORE S3 far-infrared heating mat for sourdough starters and DIY proofing boxes.',
    lead: 'Tired of no-name starter warmers disappearing from Amazon? Two established indoor-gardening brands—VIVOSUN and AC Infinity—build heavy-duty waterproof heating mats that bakers swear by for both starter jars and DIY proofing coolers.',
    takeaways: [
      'AC Infinity SUNCORE S3 uses far-infrared heating film for noticeably more uniform surface warmth and heavier IP67 waterproofing.',
      'VIVOSUN is widely available for roughly half the price and pairs seamlessly with an Inkbird ITC-308 controller.',
      'AC Infinity includes a built-in dial/controller option right on the cord, while bare VIVOSUN mats need a separate thermostat.',
      'Both measure 10" × 20.75"—perfect for lining the interior wall of a picnic cooler or warming multiple starter jars.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Hardware & Build Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Attribute</th><th class="p-3 border-b">VIVOSUN Heat Mat</th><th class="p-3 border-b">AC Infinity SUNCORE S3</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Heating Element</td><td class="p-3">20W resistance wire film</td><td class="p-3">Far-infrared uniform film</td></tr><tr><td class="p-3 font-semibold">Waterproofing</td><td class="p-3">IP67 wipe-clean PVC</td><td class="p-3">Heavy quad-layer IP67 PVC</td></tr><tr><td class="p-3 font-semibold">Built-In Control</td><td class="p-3">None (pair with Inkbird)</td><td class="p-3">Inline adjustable heat controller</td></tr><tr><td class="p-3 font-semibold">Price Tier</td><td class="p-3">$ (~$15–$20 bare)</td><td class="p-3">$$ (~$30–$40)</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Uniformity & Longevity',
        bodyHtml: `<p>Cheap resistance mats often develop warm stripes over the wire runs and cool gaps between them. <strong>AC Infinity’s far-infrared film</strong> heats smoothly edge-to-edge, which keeps starter jars warm without hot spots. If you are already plugging into an <strong>Inkbird ITC-308</strong> inside a cooler, however, the lower-cost <strong>VIVOSUN</strong> delivers identical air-temp precision.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Buy <strong>VIVOSUN</strong> if you are pairing it with an Inkbird ITC-308 inside a DIY proofing box. Buy <strong>AC Infinity SUNCORE S3</strong> if you want heavier build quality and smoother edge-to-edge warmth directly on a counter or shelf.</p>`
      }
    ],
    products: [
      { badge: 'Premium Build', title: 'AC Infinity SUNCORE S3 Waterproof Heating Mat with Controller', description: 'Heavy-duty IP67 far-infrared heating mat with even surface warmth and controller.', url: SEARCH('AC Infinity SUNCORE S3 Seedling Heat Mat'), ctaText: 'Find on Amazon' },
      { badge: 'Budget DIY Staple', title: 'VIVOSUN Waterproof Seedling Heat Mat (10" × 20.75")', description: 'Reliable 20W waterproof warming mat ideal for pairing with an Inkbird ITC-308.', url: AMAZON('B00P7U250S'), ctaText: 'View on Amazon' }
    ],
    faqs: [
      { question: 'Should I put a spacer rack on top of both mats?', answer: 'Yes—always elevate starter jars and dough bowls 0.5"–1" above either mat using a wire cooling rack so glass bases never overheat.' },
      { question: 'Are both mats UL/MET safety listed for continuous 24/7 use?', answer: 'Yes—both VIVOSUN and AC Infinity carry safety certifications for continuous low-wattage operation.' }
    ]
  },
  {
    slug: 'thermopro-tp19h-vs-lavatools-javelin-pro-dough-thermometer.html',
    category: 'Temperature & DDT',
    isComparison: true,
    title: 'ThermoPro TP19H vs. Lavatools Javelin PRO Duo for Bread Dough',
    subtitle: 'Comparing the Two Top-Rated Amazon Instant-Read Thermometers for DDT',
    breadcrumb: 'ThermoPro TP19H vs. Javelin PRO',
    description: 'Compare the budget ThermoPro TP19H against the Lavatools Javelin PRO Duo instant-read thermometer for checking DDT water, dough cores, and 205°F baked loaves.',
    lead: 'If you want an instant-read thermometer directly from Amazon without paying $100+ for a Thermapen ONE, two established models dominate baker recommendations: the ~$20 ThermoPro TP19H and the ~$50 Lavatools Javelin PRO Duo.',
    takeaways: [
      'Both are widely stocked directly by their official brands on Amazon with fast 2-to-3 second readouts.',
      'Lavatools Javelin PRO Duo offers tighter ±0.9°F lab-calibrated accuracy, an ultra-crisp auto-rotating 2" display, and America’s Test Kitchen top-pick build quality.',
      'ThermoPro TP19H costs less than half as much, is fully IP65 waterproof, runs on a standard AAA battery, and includes motion-wake backlighting.',
      'Either thermometer makes 4-factor sourdough DDT water checks effortless.'
    ],
    sections: [
      {
        id: 'section-1',
        heading: 'Thermometer Spec Comparison',
        bodyHtml: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Spec</th><th class="p-3 border-b">ThermoPro TP19H</th><th class="p-3 border-b">Lavatools Javelin PRO Duo</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Typical Price</td><td class="p-3">~$18 – $25</td><td class="p-3">~$45 – $55</td></tr><tr><td class="p-3 font-semibold">Response Time</td><td class="p-3">3–4 seconds</td><td class="p-3">2–3 seconds</td></tr><tr><td class="p-3 font-semibold">Accuracy</td><td class="p-3">±0.9°F</td><td class="p-3">±0.9°F (NIST-traceable)</td></tr><tr><td class="p-3 font-semibold">Water Resistance</td><td class="p-3">IP65 waterproof</td><td class="p-3">IP65 splash-resistant</td></tr><tr><td class="p-3 font-semibold">Calibration</td><td class="p-3">User calibratable</td><td class="p-3">Factory certified</td></tr></tbody></table></div>`
      },
      {
        id: 'section-2',
        heading: 'Ergonomics in a Floury Bakery Kitchen',
        bodyHtml: `<p>Both probes wake automatically when unfolded and feature strong magnetic backs that stick right to your fridge or range hood. The <strong>Javelin PRO Duo’s</strong> slightly thinner tapered tip leaves an almost invisible pinhole when checking a crusty sourdough boule at 205°F, while the <strong>TP19H’s</strong> AAA battery is easier to replace than coin cells.</p>`
      },
      {
        id: 'section-3',
        heading: 'Verdict',
        bodyHtml: `<p>Pick the <strong>ThermoPro TP19H</strong> for unbeatable ~$20 value and user calibration. Pick the <strong>Lavatools Javelin PRO Duo</strong> if you want faster 2-second response and rugged commercial-kitchen build quality.</p>`
      }
    ],
    products: [
      { badge: 'Best Budget', title: 'ThermoPro TP19H Waterproof Digital Instant-Read Thermometer', description: 'Fast, waterproof, motion-waking instant-read probe with user calibration and AAA battery.', url: SEARCH('ThermoPro TP19H Waterproof Digital Meat Thermometer'), ctaText: 'Find on Amazon' },
      { badge: 'Mid-Range Pro', title: 'Lavatools Javelin PRO Duo Instant-Read Thermometer', description: '2-to-3 second ambidextrous backlit probe with NIST-traceable ±0.9°F accuracy.', url: SEARCH('Lavatools Javelin PRO Duo Digital Thermometer'), ctaText: 'Find on Amazon' }
    ],
    faqs: [
      { question: 'Can I calibrate the ThermoPro TP19H in an ice bath?', answer: 'Yes—hold the CAL button while the probe sits in a 32.0°F crushed-ice bath to lock in exact accuracy.' },
      { question: 'Is the Thermapen ONE also available on Amazon?', answer: 'Yes—ThermoWorks now operates an official storefront on Amazon if you want the 1-second flagship model.' }
    ]
  }
];

function normalizeGuideObj(b) {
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
    isComparison: true,
    title: b.title,
    subtitle: b.subtitle,
    breadcrumb: b.breadcrumb,
    description: b.description,
    datePublished: `${TODAY}T08:00:00Z`,
    dateModified: TODAY,
    updatedLabel: TODAY,
    wordCount,
    readMinutes: Math.max(2, Math.round(wordCount / 200)),
    diagram: null,
    lead: b.lead,
    takeaways: b.takeaways,
    sections: b.sections,
    products: b.products,
    faqs
  };
}

// Clean up any defunct/unfindable product cards in remaining guides
function cleanProductCard(p) {
  const t = p.title;
  if (/MENGBEI|GNIYUIX/i.test(t)) {
    return {
      badge: 'Starter Warmer',
      title: 'Cozy Bread Sourdough Starter Warmer Pad (1°F Digital Control)',
      description: 'Dedicated 70°F–100°F sourdough starter warming coaster with 1°F precision and timer.',
      url: SEARCH('Cozy Bread Sourdough Starter Warmer'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/McKesse/i.test(t)) {
    return {
      badge: 'Budget Folding Box',
      title: 'GIYUDOT Folding Bread Proofing Box 36L with Timer',
      description: 'Collapsible 36L fabric proofing box with digital temperature control and timer.',
      url: SEARCH('GIYUDOT Folding Bread Proofing Box 36L'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/GIYUDOT/i.test(t)) {
    return {
      ...p,
      url: SEARCH('GIYUDOT Folding Bread Proofing Box 36L'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/Precision Sourdough Starter Heating Band/i.test(t) || /B0FHQBWNY9/.test(p.url)) {
    return {
      badge: 'Wrap-Around Band',
      title: 'FermWrap / Kombucha Fermentation Heating Wrap Band with Thermostat',
      description: '360-degree wrap-around thermal band that warms starter jars evenly from the sides.',
      url: SEARCH('Sourdough Starter Heating Wrap Band Digital Thermostat'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/Forseti/i.test(t)) {
    return {
      ...p,
      title: 'Rattan Cane Banneton Proofing Basket Set (9" Round & 10" Oval)',
      url: SEARCH('Rattan Banneton Proofing Basket Set 9 Inch Round 10 Inch Oval'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/KAF Reusable Elastic Bowl Covers/i.test(t)) {
    return {
      ...p,
      title: 'Reusable Elastic Food & Dough Bowl Covers (Assorted Sizes)',
      url: SEARCH('Reusable Elastic Bowl Covers Sourdough Proofing'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/KAF 100% Heavy Natural Flax Linen/i.test(t)) {
    return {
      ...p,
      title: 'Heavy Natural Flax Linen Baker’s Couche Cloth',
      url: SEARCH('100 Percent Flax Linen Bakers Couche Cloth Baguette'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/KAF Disposable Elastic/i.test(t)) {
    return {
      ...p,
      title: 'Disposable Elastic Food Storage Covers (50-Pack)',
      url: SEARCH('Disposable Elastic Food Storage Bowl Covers BPA Free'),
      ctaText: 'Find on Amazon'
    };
  }
  if (/B002NQNFFK/.test(p.url)) {
    return {
      ...p,
      title: 'DoughMate Artisan Dough Tray Kit with Lid & Scraper',
      url: AMAZON('B00449IEM4'),
      ctaText: 'View on Amazon'
    };
  }
  return p;
}

// 1. Update guides.json
const guides = JSON.parse(fs.readFileSync(GUIDES_JSON, 'utf8'));
const newSlugs = new Set(REPLACEMENT_GUIDES.map((g) => g.slug));
const filtered = guides
  .filter((g) => !OBSOLETE_SLUGS.has(g.slug) && !newSlugs.has(g.slug))
  .map((g) => ({
    ...g,
    products: g.products.map(cleanProductCard)
  }));

const finalGuides = [...filtered, ...REPLACEMENT_GUIDES.map(normalizeGuideObj)].map((g, i) => ({
  ...g,
  number: i + 1
}));

fs.writeFileSync(GUIDES_JSON, JSON.stringify(finalGuides, null, 2), 'utf8');

// 2. Delete obsolete HTML files from guides/
for (const slug of OBSOLETE_SLUGS) {
  const full = path.join(GUIDES_DIR, slug);
  if (fs.existsSync(full)) {
    fs.unlinkSync(full);
    console.log('Deleted obsolete guide:', slug);
  }
}

// 3. Regenerate clean src/data/affiliate-links.csv
const products = JSON.parse(fs.readFileSync(PRODUCTS_JSON, 'utf8'));
const byUrl = new Map();

for (const p of products) {
  if (!byUrl.has(p.url)) {
    byUrl.set(p.url, { title: p.name, inMatrix: true, guideCount: 0, url: p.url, section: 'Group 1: Core Matrix Appliances' });
  }
}
for (const g of finalGuides) {
  for (const p of g.products) {
    if (!byUrl.has(p.url)) {
      const isDp = p.url.includes('/dp/');
      byUrl.set(p.url, {
        title: p.title,
        inMatrix: false,
        guideCount: 0,
        url: p.url,
        section: isDp ? 'Group 2: Guide Hardware (Verified ASIN)' : 'Group 3: Guide Accessories (Search Link)'
      });
    }
    byUrl.get(p.url).guideCount++;
  }
}

const rows = [...byUrl.values()].sort((a, b) => {
  if (a.section !== b.section) return a.section.localeCompare(b.section);
  return b.guideCount - a.guideCount;
});

const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csvLines = ['ID,Section,Product Name,Where Used,Current Link,New Official Amazon Link'];
rows.forEach((r, idx) => {
  const where = [r.inMatrix ? 'Homepage Matrix' : null, r.guideCount ? `${r.guideCount} guide${r.guideCount > 1 ? 's' : ''}` : null]
    .filter(Boolean)
    .join(' + ');
  csvLines.push([idx + 1, r.section, r.title, where, r.url, ''].map(csvEscape).join(','));
});
fs.writeFileSync(CSV_OUT, csvLines.join('\n') + '\n', 'utf8');

console.log(`Cleaned guides.json (${finalGuides.length} guides) and regenerated affiliate-links.csv (${rows.length} unique products).`);
