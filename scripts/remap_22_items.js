const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GUIDES_JSON = path.join(ROOT, 'src', 'data', 'guides.json');
const PRODUCTS_JSON = path.join(ROOT, 'src', 'data', 'products.json');
const CSV_OUT = path.join(ROOT, 'src', 'data', 'affiliate-links.csv');

// Exact 22-item curated catalog (ONLY items allowed anywhere on the site)
const CATALOG = {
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
  vivosun: {
    badge: 'DIY Heat Mat',
    title: 'VIVOSUN Waterproof Seedling Heat Mat (10" × 20.75")',
    description: 'Durable 20W waterproof warming mat for DIY proofing coolers and multi-jar winter starter warming.',
    url: 'https://link.amazon/B0iQyPrBj',
    ctaText: 'View on Amazon'
  },
  cambro: {
    badge: 'Graduated Tub',
    title: 'Cambro Camwear 6-Quart Round Graduated Container',
    description: 'Commercial-grade clear polycarbonate bulk fermentation tub with crisp volume markings.',
    url: 'https://link.amazon/B024WJ31i',
    ctaText: 'View on Amazon'
  },
  doughMate: {
    badge: 'Commercial Pizza Box',
    title: 'DoughMate Artisan Dough Tray Kit',
    description: 'NSF-certified interlocking commercial pizza dough trays with airtight seal and extraction scraper.',
    url: 'https://link.amazon/B0b5VbSDT',
    ctaText: 'View on Amazon'
  },
  chefPomodoro: {
    badge: 'Pizza Proofing Box',
    title: 'Chef Pomodoro Pizza Dough Box',
    description: 'Home-fridge friendly stackable pizza dough proofing box with airtight lid for 24–72h cold ferments.',
    url: 'https://link.amazon/B0f3xMVI9',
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

function pickPairForGuide(g) {
  const s = g.slug.toLowerCase();
  const cat = g.category;

  // Specific topic matching so every guide recommends the 2 most relevant tools
  if (/pizza|doughmate|pomodoro|ooni|gsm|vtopmart|stacking/.test(s)) {
    return /scraper|spatula/.test(s) ? ['doughMate', 'benchScraper'] : ['doughMate', 'chefPomodoro'];
  }
  if (/banneton|brotform|silicone-proofing-baskets|rice-flour/.test(s)) {
    if (/rattan-cane-banneton-vs-wood-pulp/.test(s)) return ['saintGermain', 'doyolla'];
    if (/lined-banneton/.test(s)) return ['superbaking', 'ufoLame'];
    return ['doyolla', 'superbaking'];
  }
  if (/couche|baguette/.test(s)) return ['saintGermain', 'ufoLame'];
  if (/over-proofing-vs-under-proofing|visual-guide/.test(s)) return ['cambro', 'ufoLame'];
  if (/cambro|square-polycarbonate|aliquot/.test(s)) return ['cambro', 'oxoScale'];
  if (/weck|straight-sided-glass-jars/.test(s)) return ['weck742', 'kneadAce'];
  if (/sourdough-home|summer-proofing|wine-cooler|fridge/.test(s)) return ['sh100', 'kneadAce'];
  if (/starter-warmer|graphene|cloche|mug-warmer|probe-starter/.test(s)) {
    return /cloche|2-in-1|band/.test(s) ? ['sourKeeper', 'cozyBread'] : ['cozyBread', 'kneadAce'];
  }
  if (/vivosun|seedling|diy-proofing|ac-infinity/.test(s)) return ['vivosun', 'javelin'];
  if (/ddt|thermometer|thermapen|thermopro|lavatools|infrared|ice-bath|calibrat|probe|strip|hygrometer|inkbird|dual-stage/.test(s)) {
    if (/ddt/.test(s)) return ['javelin', 'oxoScale'];
    if (/hygrometer|strip|inkbird|dual-stage/.test(s)) return ['javelin', 'fp105'];
    return ['javelin', 'escaliScale'];
  }
  if (/silpat|parchment|pullman|baking-pans|focaccia/.test(s)) return ['lodgeDouble', 'breadSling'];
  if (/enriched|brioche|croissant|bagel|pretzel|rye|gluten-free/.test(s)) {
    if (/rye|gluten-free/.test(s)) return ['fp105', 'doughWhisk'];
    if (/bagel|pretzel/.test(s)) return ['oxoScale', 'benchScraper'];
    return ['fp105', 'lodgeEnameled'];
  }
  if (/condensation|skinning|bowl-covers|water-tray|wire-cooling|cleaning|microwave|instant-pot|dehydrator|oven-proof|radiant|rigid|kolice|commercial/.test(s)) {
    if (/bowl-covers/.test(s)) return ['cambro', 'doyolla'];
    if (/wire-cooling/.test(s)) return ['fp105', 'vivosun'];
    if (/oven-proof|baking/.test(s)) return ['fp105', 'lodgeDouble'];
    return ['fp105', 'cambro'];
  }
  if (/yogurt|chocolate|cheese|tempeh/.test(s)) return ['fp105', 'javelin'];
  if (/winter-sourdough|ideal-proofing/.test(s)) return ['fp105', 'sourKeeper'];

  // Category fallbacks
  if (cat === 'Starter & Schedules') return ['sh100', 'cozyBread'];
  if (cat === 'Temperature & DDT') return ['javelin', 'oxoScale'];
  if (cat === 'Humidity & Apparatus') return ['fp105', 'saintGermain'];
  if (cat === 'Dough Styles') return ['lodgeDouble', 'breadSling'];
  if (cat === 'Beyond Bread') return ['fp105', 'javelin'];
  return ['fp105', 'cambro'];
}

const guides = JSON.parse(fs.readFileSync(GUIDES_JSON, 'utf8'));
const usageCount = {};

const updatedGuides = guides.map((g) => {
  const [k1, k2] = pickPairForGuide(g);
  usageCount[k1] = (usageCount[k1] || 0) + 1;
  usageCount[k2] = (usageCount[k2] || 0) + 1;
  return {
    ...g,
    products: [CATALOG[k1], CATALOG[k2]]
  };
});

fs.writeFileSync(GUIDES_JSON, JSON.stringify(updatedGuides, null, 2), 'utf8');

// Regenerate clean 22-row affiliate-links.csv
const products = JSON.parse(fs.readFileSync(PRODUCTS_JSON, 'utf8'));
const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csvLines = ['ID,Group,Product Name,Official Affiliate Link'];
products.forEach((p, idx) => {
  csvLines.push([idx + 1, p.group, p.name, p.url].map(csvEscape).join(','));
});
fs.writeFileSync(CSV_OUT, csvLines.join('\n') + '\n', 'utf8');

console.log(`Remapped all ${updatedGuides.length} guides to ONLY the 22 curated affiliate items.`);
console.log('Catalog item usage across guides:', usageCount);
const unused = Object.keys(CATALOG).filter((k) => !usageCount[k]);
console.log('Unused in guides (still in Homepage Matrix):', unused);
