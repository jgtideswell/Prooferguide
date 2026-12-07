const fs = require('fs');
const path = require('path');

const GUIDES_JSON = path.resolve(__dirname, '..', 'src', 'data', 'guides.json');
const existing = JSON.parse(fs.readFileSync(GUIDES_JSON, 'utf8'));

// Keep the original 30 non-comparison guides (or any guide not in our 5 batch files)
const batches = [
  ...require('./data/comparisons-batch-1'),
  ...require('./data/comparisons-batch-2'),
  ...require('./data/comparisons-batch-3'),
  ...require('./data/comparisons-batch-4'),
  ...require('./data/comparisons-batch-5')
];

const newSlugs = new Set(batches.map((b) => b.slug));
const baseGuides = existing.filter((g) => !newSlugs.has(g.slug));

const TODAY = '2026-12-07';

const normalizedNew = batches.map((b) => {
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
  const readMinutes = Math.max(2, Math.round(wordCount / 200));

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
    readMinutes,
    diagram: null,
    lead: b.lead,
    takeaways: b.takeaways,
    sections: b.sections,
    products: b.products,
    faqs
  };
});

const combined = [...baseGuides, ...normalizedNew].map((g, idx) => ({
  ...g,
  number: idx + 1
}));

// Verify uniqueness of slugs
const slugSet = new Set(combined.map((g) => g.slug));
if (slugSet.size !== combined.length) {
  throw new Error(`Duplicate slug detected! Expected ${combined.length}, got ${slugSet.size}`);
}

fs.writeFileSync(GUIDES_JSON, JSON.stringify(combined, null, 2), 'utf8');
console.log(`Merged guides.json successfully: ${baseGuides.length} original + ${normalizedNew.length} new = ${combined.length} total guides.`);
