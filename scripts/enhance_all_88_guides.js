const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GUIDES_JSON = path.join(ROOT, 'src', 'data', 'guides.json');
const TODAY = '2026-12-09';

// 1. Custom topic-specific Quick-Reference Tables for all 23 guides that currently lack a table
const CUSTOM_TABLES = {
  'brod-and-taylor-folding-proofer-setup-guide.html': {
    heading: 'FP-105 Quick-Reference Operating Settings',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Application</th><th class="p-3 border-b">Setpoint (°F / °C)</th><th class="p-3 border-b">Water Tray</th><th class="p-3 border-b">Rack Required</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Artisan Sourdough Bulk</td><td class="p-3">76°F–78°F (24.5°C–25.5°C)</td><td class="p-3">Yes (80 ml warm)</td><td class="p-3">Yes (1" air gap)</td></tr><tr><td class="p-3 font-semibold">Brioche &amp; Croissants</td><td class="p-3">74°F–76°F (23.5°C–24.5°C)</td><td class="p-3">Yes (gentle RH)</td><td class="p-3">Yes</td></tr><tr><td class="p-3 font-semibold">100% Rye Acidification</td><td class="p-3">82°F–86°F (28°C–30°C)</td><td class="p-3">Yes</td><td class="p-3">Yes</td></tr><tr><td class="p-3 font-semibold">Yogurt Incubation</td><td class="p-3">110°F–112°F (43°C–44°C)</td><td class="p-3">No (dry heat)</td><td class="p-3">Yes</td></tr><tr><td class="p-3 font-semibold">Chocolate Tempering Hold</td><td class="p-3">88°F–89°F (31°C–31.5°C)</td><td class="p-3">No (bone-dry!)</td><td class="p-3">Yes</td></tr></tbody></table></div>`
  },
  'preventing-condensation-dough-proofer-boxes.html': {
    heading: 'Chamber Dew-Point & Condensation Prevention Matrix',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Room Temp</th><th class="p-3 border-b">Proofer Setpoint</th><th class="p-3 border-b">Condensation Risk</th><th class="p-3 border-b">Best Prevention Fix</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">70°F–74°F (21°C–23°C)</td><td class="p-3">78°F (25.5°C)</td><td class="p-3">Low</td><td class="p-3">Standard 80 ml warm water tray</td></tr><tr><td class="p-3 font-semibold">62°F–68°F (17°C–20°C)</td><td class="p-3">78°F–82°F</td><td class="p-3">Moderate</td><td class="p-3">Drape light cotton towel over lid</td></tr><tr><td class="p-3 font-semibold">Under 60°F (&lt;16°C)</td><td class="p-3">80°F–86°F</td><td class="p-3">High (ceiling drips)</td><td class="p-3">Folded bath towel on lid + cover bowls</td></tr></tbody></table></div>`
  },
  'diy-proofing-box-seedling-mat-thermostat-build.html': {
    heading: 'DIY Proofing Cooler Bill of Materials & Specs',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Component</th><th class="p-3 border-b">Role in Chamber</th><th class="p-3 border-b">Recommended Placement</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Insulated Cooler (36–48 Qt)</td><td class="p-3">Thermal enclosure</td><td class="p-3">Flat counter away from drafts</td></tr><tr><td class="p-3 font-semibold">20W Waterproof Seedling Mat</td><td class="p-3">Gentle radiant heat</td><td class="p-3">Taped along interior side wall</td></tr><tr><td class="p-3 font-semibold">Digital Thermostat + Probe</td><td class="p-3">±1°F temperature lock</td><td class="p-3">Probe suspended mid-air at dough height</td></tr><tr><td class="p-3 font-semibold">Shallow Warm Water Dish</td><td class="p-3">75%–85% RH humidity</td><td class="p-3">Corner opposite the heat mat</td></tr></tbody></table></div>`
  },
  'ideal-proofing-temperature-for-sourdough.html': {
    heading: 'Sourdough Bulk Fermentation Temp vs. Flavor & Timing Table',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Dough Core Temp</th><th class="p-3 border-b">Est. 50% Rise Time</th><th class="p-3 border-b">Microbial Balance</th><th class="p-3 border-b">Flavor Profile</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">68°F (20°C)</td><td class="p-3">7.5 – 9.0 hrs</td><td class="p-3">Slow yeast + acetic tilt</td><td class="p-3">Complex, tangy</td></tr><tr><td class="p-3 font-semibold">74°F (23.5°C)</td><td class="p-3">5.5 – 6.5 hrs</td><td class="p-3">Balanced moderate lift</td><td class="p-3">Mild, creamy</td></tr><tr><td class="p-3 font-semibold">78°F (25.5°C) ★</td><td class="p-3">4.0 – 5.0 hrs</td><td class="p-3">Peak wild yeast vigor</td><td class="p-3">Classic balanced artisan</td></tr><tr><td class="p-3 font-semibold">84°F (29°C)</td><td class="p-3">2.5 – 3.5 hrs</td><td class="p-3">High lactic acid (LAB)</td><td class="p-3">Pronounced yogurt tang</td></tr></tbody></table></div>`
  },
  'cold-retarding-dough-commercial-vs-home-fridge.html': {
    heading: 'Cold Retardation Temperature & Duration Reference',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Fridge Zone</th><th class="p-3 border-b">Typical Temp</th><th class="p-3 border-b">Safe Retard Window</th><th class="p-3 border-b">Bulk Rise Target Before Chill</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Bottom Back Shelf</td><td class="p-3">36°F–38°F (2°C–3.5°C)</td><td class="p-3">14 – 24 hours</td><td class="p-3">50% – 60% bulk rise</td></tr><tr><td class="p-3 font-semibold">Middle Shelf</td><td class="p-3">39°F–42°F (4°C–5.5°C)</td><td class="p-3">10 – 16 hours</td><td class="p-3">40% – 50% bulk rise</td></tr><tr><td class="p-3 font-semibold">Top Shelf / Door</td><td class="p-3">43°F–48°F (6°C–9°C)</td><td class="p-3">Avoid (over-proofs fast)</td><td class="p-3">30% – 35% max</td></tr></tbody></table></div>`
  },
  'pizza-dough-proofing-box-stacking-technique.html': {
    heading: 'Pizza Dough Ball Sizing & Tray Capacity Guide',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Pizza Style</th><th class="p-3 border-b">Ball Weight</th><th class="p-3 border-b">Balls per 17×13 Tray</th><th class="p-3 border-b">Cold Ferment Window</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">12" Neapolitan</td><td class="p-3">240g – 260g</td><td class="p-3">6 balls cleanly spaced</td><td class="p-3">24 – 48 hours at 39°F</td></tr><tr><td class="p-3 font-semibold">14" New York Style</td><td class="p-3">300g – 340g</td><td class="p-3">4 – 6 balls</td><td class="p-3">48 – 72 hours at 38°F</td></tr><tr><td class="p-3 font-semibold">16" Large NY Pie</td><td class="p-3">420g – 460g</td><td class="p-3">4 balls max</td><td class="p-3">48 – 72 hours at 38°F</td></tr></tbody></table></div>`
  },
  'proofing-enriched-doughs-brioche-cinnamon-rolls.html': {
    heading: 'Enriched Dough Safe Proofing Limits',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Dough Style</th><th class="p-3 border-b">Butter %</th><th class="p-3 border-b">Safe Proofer Temp</th><th class="p-3 border-b">Target Humidity</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Classic Brioche</td><td class="p-3">40% – 60%</td><td class="p-3">74°F–76°F (23.5°C–24.5°C)</td><td class="p-3">70% – 75% RH</td></tr><tr><td class="p-3 font-semibold">Cinnamon Rolls / Babka</td><td class="p-3">20% – 35%</td><td class="p-3">76°F–78°F (24.5°C–25.5°C)</td><td class="p-3">75% RH</td></tr><tr><td class="p-3 font-semibold">Challah / Milk Bread</td><td class="p-3">10% – 18%</td><td class="p-3">78°F–80°F (25.5°C–26.5°C)</td><td class="p-3">75% – 80% RH</td></tr></tbody></table></div>`
  },
  'rye-bread-proofing-temperature-and-acid-timing.html': {
    heading: 'Rye Bread Acidification & Proofing Parameters',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Rye Flour %</th><th class="p-3 border-b">Target Proofer Temp</th><th class="p-3 border-b">Target Volume Rise</th><th class="p-3 border-b">Rest Before Slicing</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">30%–50% Light Rye</td><td class="p-3">80°F–82°F (27°C–28°C)</td><td class="p-3">60% – 75% rise</td><td class="p-3">4 – 6 hours</td></tr><tr><td class="p-3 font-semibold">70%–100% Whole Rye</td><td class="p-3">84°F–86°F (29°C–30°C)</td><td class="p-3">40% – 50% (fine surface cracks)</td><td class="p-3">18 – 24 hours</td></tr></tbody></table></div>`
  },
  'croissant-laminated-dough-proofing-temperature.html': {
    heading: 'Croissant Proofing Temperature & Butter Stability Chart',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Chamber Temp</th><th class="p-3 border-b">Butter Layer State</th><th class="p-3 border-b">Proofing Time</th><th class="p-3 border-b">Crumb Outcome</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">75°F–78°F (24°C–25.5°C) ★</td><td class="p-3">Pliable &amp; intact</td><td class="p-3">2.5 – 3.5 hrs (75% RH)</td><td class="p-3">Open honeycomb + tall flake</td></tr><tr><td class="p-3 font-semibold">80°F–82°F (27°C–28°C)</td><td class="p-3">Softening border</td><td class="p-3">2.0 hrs (risky)</td><td class="p-3">Partial butter bleed</td></tr><tr><td class="p-3 font-semibold">85°F+ (29.5°C+)</td><td class="p-3">Melts &amp; pools on tray</td><td class="p-3">Fails lamination</td><td class="p-3">Heavy, bready, greasy base</td></tr></tbody></table></div>`
  },
  'proofing-dough-in-an-instant-pot-pros-and-cons.html': {
    heading: 'Instant Pot Yogurt Mode vs. Dedicated Proofer Specs',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Metric</th><th class="p-3 border-b">Instant Pot (Yogurt Low)</th><th class="p-3 border-b">Dedicated Proofer (FP-105)</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Operating Temp</td><td class="p-3">90°F–105°F (often too warm)</td><td class="p-3">70°F–120°F in 1°F steps</td></tr><tr><td class="p-3 font-semibold">Shaped Loaves / Bannetons</td><td class="p-3">Does not fit</td><td class="p-3">Fits 2 full bannetons</td></tr><tr><td class="p-3 font-semibold">Bottom Heat Hazard</td><td class="p-3">High without trivet</td><td class="p-3">1" elevated wire rack</td></tr></tbody></table></div>`
  },
  'combating-dry-dough-skinning-in-heaters.html': {
    heading: 'Dough Skinning Prevention by Proofing Stage',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Stage</th><th class="p-3 border-b">Target RH</th><th class="p-3 border-b">Best Anti-Skinning Defense</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Bulk Fermentation</td><td class="p-3">80%–95% RH</td><td class="p-3">Lidded 6-quart Cambro tub</td></tr><tr><td class="p-3 font-semibold">Final Proof (Proofer)</td><td class="p-3">75%–82% RH</td><td class="p-3">Pre-warmed stainless water tray</td></tr><tr><td class="p-3 font-semibold">Fridge Cold Retard</td><td class="p-3">90%+ micro-climate</td><td class="p-3">Enclosed banneton cover or lidded tray</td></tr></tbody></table></div>`
  },
  'commercial-retarder-proofer-cabinets-guide.html': {
    heading: '4-Stage Automated Retarder-Proofer Cycle Breakdown',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Cycle Stage</th><th class="p-3 border-b">Typical Temp</th><th class="p-3 border-b">Humidity</th><th class="p-3 border-b">Purpose</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">1. Rapid Blocking</td><td class="p-3">28°F–34°F (-2°C–1°C)</td><td class="p-3">65% RH</td><td class="p-3">Halt yeast fermentation fast</td></tr><tr><td class="p-3 font-semibold">2. Cold Holding</td><td class="p-3">36°F–39°F (2°C–4°C)</td><td class="p-3">70%–75% RH</td><td class="p-3">Overnight flavor maturation</td></tr><tr><td class="p-3 font-semibold">3. Gentle Awakening</td><td class="p-3">55°F–62°F (13°C–17°C)</td><td class="p-3">75% RH</td><td class="p-3">Prevent dough sweating</td></tr><tr><td class="p-3 font-semibold">4. Active Proofing</td><td class="p-3">78°F–82°F (25.5°C–28°C)</td><td class="p-3">80%–85% RH</td><td class="p-3">Final rise for 6 AM bake</td></tr></tbody></table></div>`
  },
  'calibrating-proofer-box-temperature-probes.html': {
    heading: 'Proofer Calibration Diagnostic Reference',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Check Method</th><th class="p-3 border-b">Expected Reading</th><th class="p-3 border-b">Acceptable Variance</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Crushed Ice Bath</td><td class="p-3">32.0°F (0.0°C)</td><td class="p-3">±0.9°F</td></tr><tr><td class="p-3 font-semibold">Dough Core vs. Radiant Plate</td><td class="p-3">Matches setpoint</td><td class="p-3">±1.5°F</td></tr><tr><td class="p-3 font-semibold">Air Probe vs. Radiant Plate</td><td class="p-3">3°F–5°F below setpoint</td><td class="p-3">Normal for radiant physics</td></tr></tbody></table></div>`
  },
  'using-a-dough-proofer-for-yogurt-and-kefir.html': {
    heading: 'Cultured Dairy Incubation Matrix',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Culture Type</th><th class="p-3 border-b">Target Temp</th><th class="p-3 border-b">Incubation Time</th><th class="p-3 border-b">Water Tray</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Greek / Bulgarian Yogurt</td><td class="p-3">110°F–112°F (43°C–44°C)</td><td class="p-3">6 – 10 hours</td><td class="p-3">Omit (dry)</td></tr><tr><td class="p-3 font-semibold">L. Reuteri Probiotic</td><td class="p-3">100°F (38°C)</td><td class="p-3">36 hours</td><td class="p-3">Omit (dry)</td></tr><tr><td class="p-3 font-semibold">Milk Kefir (Mesophilic)</td><td class="p-3">72°F–75°F (22°C–24°C)</td><td class="p-3">18 – 24 hours</td><td class="p-3">Omit (dry)</td></tr></tbody></table></div>`
  },
  'proofing-focaccia-and-pan-bread-in-chambers.html': {
    heading: 'Focaccia & High-Hydration Pan Bread Proofing Parameters',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Stage</th><th class="p-3 border-b">Target Temp</th><th class="p-3 border-b">Humidity</th><th class="p-3 border-b">Visual Readiness Cue</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Bulk Ferment (80% Hyd.)</td><td class="p-3">78°F–80°F (25.5°C–27°C)</td><td class="p-3">Covered tub</td><td class="p-3">Doubled &amp; jiggly</td></tr><tr><td class="p-3 font-semibold">Pan Final Proof</td><td class="p-3">80°F–82°F (27°C–28°C)</td><td class="p-3">80%–85% RH</td><td class="p-3">Fills corners + translucent bubbles</td></tr></tbody></table></div>`
  },
  'proof-boxes-vs-microwave-steam-hack.html': {
    heading: 'Dedicated Proofer vs. Microwave Steam Mug Test Data',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Time Elapsed</th><th class="p-3 border-b">Microwave Steam Hack</th><th class="p-3 border-b">Electric Proofer (78°F)</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">0–15 min</td><td class="p-3">Spikes to 96°F–104°F (too hot)</td><td class="p-3">Steady 78°F</td></tr><tr><td class="p-3 font-semibold">60 min</td><td class="p-3">Drops to 74°F</td><td class="p-3">Steady 78°F</td></tr><tr><td class="p-3 font-semibold">2–4 hours</td><td class="p-3">Drops to room temp (66°F)</td><td class="p-3">Steady 78°F ±1°F</td></tr></tbody></table></div>`
  },
  'proofing-baguette-couche-cloth-in-chambers.html': {
    heading: 'Baguette Couche Proofing Parameters',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Phase</th><th class="p-3 border-b">Temp / RH</th><th class="p-3 border-b">Timing</th><th class="p-3 border-b">Key Technique</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Couche Final Proof</td><td class="p-3">75°F–77°F / 72% RH</td><td class="p-3">45 – 60 min</td><td class="p-3">Avoid overly wet steam (prevents sticking)</td></tr><tr><td class="p-3 font-semibold">Uncovered Skin Set</td><td class="p-3">Ambient room air</td><td class="p-3">5 – 8 min</td><td class="p-3">Dries skin slightly for crisp grigne slashes</td></tr></tbody></table></div>`
  },
  'winter-sourdough-baking-cold-kitchen-solutions.html': {
    heading: 'Winter Cold-Kitchen Adjustments (58°F–65°F Rooms)',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Winter Challenge</th><th class="p-3 border-b">Root Cause</th><th class="p-3 border-b">Proven Fix</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Starter takes 12h+</td><td class="p-3">62°F counter chills glass</td><td class="p-3">Hold at 78°F on Cozy Bread pad or Sourdough Home</td></tr><tr><td class="p-3 font-semibold">Bulk takes 9h+</td><td class="p-3">Cold flour (60°F) + cold mix</td><td class="p-3">Use 4-factor DDT strike water + 78°F proofer</td></tr><tr><td class="p-3 font-semibold">Stone counter chill</td><td class="p-3">Granite conducts heat away</td><td class="p-3">Place wooden board under proofer base</td></tr></tbody></table></div>`
  },
  'summer-proofing-preventing-overheating-dough.html': {
    heading: 'Summer Warm-Kitchen Adjustments (78°F–88°F Rooms)',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Kitchen Temp</th><th class="p-3 border-b">Levain Inoculation</th><th class="p-3 border-b">Strike Water</th><th class="p-3 border-b">Shape At (% Rise)</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">78°F–80°F (26°C)</td><td class="p-3">15% – 18%</td><td class="p-3">Cool tap (55°F–60°F)</td><td class="p-3">40% – 45% rise</td></tr><tr><td class="p-3 font-semibold">82°F–88°F (28°C–31°C)</td><td class="p-3">10% – 12%</td><td class="p-3">Chilled / ice water</td><td class="p-3">30% – 35% rise (carryover!)</td></tr></tbody></table></div>`
  },
  'gluten-free-bread-proofing-temperature-guide.html': {
    heading: 'Gluten-Free Single-Rise Proofing Matrix',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Binder System</th><th class="p-3 border-b">Target Proofer Temp</th><th class="p-3 border-b">Target Rise</th><th class="p-3 border-b">Humidity</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Whole Psyllium Husk</td><td class="p-3">78°F–82°F (25.5°C–28°C)</td><td class="p-3">50%–60% (single rise)</td><td class="p-3">80%–85% RH</td></tr><tr><td class="p-3 font-semibold">Xanthan / Guar Gum</td><td class="p-3">80°F–84°F (27°C–29°C)</td><td class="p-3">60%–75% (in pan)</td><td class="p-3">80% RH</td></tr></tbody></table></div>`
  },
  'proofing-chambers-for-cheese-making-tempeh.html': {
    heading: 'Specialty Fermentation Chamber Parameters (Koji, Tempeh & Cheese)',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Ferment</th><th class="p-3 border-b">Temp Target</th><th class="p-3 border-b">Humidity Target</th><th class="p-3 border-b">Duration</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">Tempeh (Rhizopus)</td><td class="p-3">86°F–88°F (30°C–31°C)</td><td class="p-3">75%–80% RH</td><td class="p-3">24 – 36 hours</td></tr><tr><td class="p-3 font-semibold">Koji Rice (Aspergillus)</td><td class="p-3">86°F–90°F (30°C–32°C)</td><td class="p-3">75% RH</td><td class="p-3">42 – 48 hours</td></tr><tr><td class="p-3 font-semibold">Soft Cheese Ripening</td><td class="p-3">50°F–54°F (10°C–12°C)</td><td class="p-3">85%–90% RH</td><td class="p-3">2 – 4 weeks (cooling needed)</td></tr></tbody></table></div>`
  },
  'cleaning-sanitizing-bread-proofer-boxes.html': {
    heading: 'Proofer Sanitation & Maintenance Schedule',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Frequency</th><th class="p-3 border-b">Component</th><th class="p-3 border-b">Safe Cleaning Method</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">After Every Bake</td><td class="p-3">Walls, lid &amp; base plate</td><td class="p-3">Wipe dry; air open 20 min before folding</td></tr><tr><td class="p-3 font-semibold">Weekly</td><td class="p-3">Interior &amp; wire rack</td><td class="p-3">Mild 50/50 white vinegar + warm water wipe</td></tr><tr><td class="p-3 font-semibold">Monthly</td><td class="p-3">Stainless water tray</td><td class="p-3">10-min white vinegar soak to dissolve scale</td></tr></tbody></table></div>`
  },
  'proofing-bagels-and-pretzels-alkaline-crusts.html': {
    heading: 'Bagel & Pretzel Proofing and Boiling Matrix',
    html: `<div class="overflow-x-auto my-4"><table class="min-w-full text-left text-sm border-collapse bg-white rounded-lg border border-stone-200"><thead class="bg-stone-100 text-stone-800"><tr><th class="p-3 border-b">Style</th><th class="p-3 border-b">Hydration</th><th class="p-3 border-b">Proofing Method</th><th class="p-3 border-b">Bath Chemistry</th></tr></thead><tbody class="divide-y divide-stone-200 text-stone-700"><tr><td class="p-3 font-semibold">NY-Style Bagels</td><td class="p-3">55% – 58%</td><td class="p-3">12–24h cold retard (float test)</td><td class="p-3">Boiling water + barley malt syrup</td></tr><tr><td class="p-3 font-semibold">Bavarian Pretzels</td><td class="p-3">54% – 57%</td><td class="p-3">30m warm + 30m fridge skin-set</td><td class="p-3">3%–4% cold lye dip or hot baking soda</td></tr></tbody></table></div>`
  }
};

// 2. Diagram mapping across relevant guides (using our 8 verified custom SVGs)
const DIAGRAM_DEFS = {
  radiant: {
    src: '/assets/diagrams/radiant-proofer-setup.svg',
    alt: 'Cross-section diagram of a radiant dough proofer showing water tray, 1-inch wire rack air gap, dough bowl, and insulated lid',
    caption: 'Figure 1: Correct internal chamber layout maintaining the mandatory 1-inch air gap above the heating base.'
  },
  tempZones: {
    src: '/assets/diagrams/sourdough-temp-zones.svg',
    alt: 'Sourdough fermentation temperature zones from 38°F cold retard to 100°F+ thermal yeast stress',
    caption: 'Figure 1: How fermentation temperature shifts wild yeast gas production versus lactic acid bacteria (LAB) development.'
  },
  ddtLag: {
    src: '/assets/diagrams/ddt-thermal-lag.svg',
    alt: 'Chart showing 2+ hours of thermal lag when cold-mixed dough warms up inside a 78°F proofer versus DDT-matched dough',
    caption: 'Figure 1: Eliminating 2+ hours of thermal lag by matching mixed dough temperature (DDT) to your proofer setpoint.'
  },
  pokeTest: {
    src: '/assets/diagrams/poke-test-diagnostic.svg',
    alt: 'Visual diagnostic comparison of under-proofed, optimal, and over-proofed dough poke tests and oven spring results',
    caption: 'Figure 1: Poke test indentation rebound and baked loaf oven spring across under-, optimal-, and over-proofed dough.'
  },
  scoring: {
    src: '/assets/diagrams/scoring-angle-ear.svg',
    alt: 'Sourdough scoring blade angle diagram comparing 30 to 45 degree shallow ear cut versus 90 degree vertical cut',
    caption: 'Figure 1: Shallow 30°–45° blade angle creates an overlapping dough lip that curls into a crisp sourdough ear.'
  },
  banneton: {
    src: '/assets/diagrams/banneton-sizing-chart.svg',
    alt: 'Banneton sizing and Dutch oven pairing chart by dough weight',
    caption: 'Figure 1: Matching dough weight to 8", 9" round, or 10" oval bannetons and 5-Qt vs. 6-Qt Dutch ovens.'
  },
  starterPeak: {
    src: '/assets/diagrams/starter-peak-stages.svg',
    alt: 'Sourdough starter peak stages visual guide from freshly fed to domed peak and fallen',
    caption: 'Figure 1: Recognizing starter rise stages—mix dough at Stage 3 (domed 2.5×–3× peak) before collapse.'
  },
  dutchOven: {
    src: '/assets/diagrams/double-dutch-oven-steam.svg',
    alt: 'Flip-and-bake Double Dutch Oven steam trapping diagram with silicone bread sling',
    caption: 'Figure 1: Flip-and-bake Dutch oven steam trapping with a reusable silicone bread sling for tall oven spring.'
  }
};

function pickDiagramForGuide(g) {
  if (g.diagram) return g.diagram;
  const s = g.slug.toLowerCase();
  if (/condensation|wire-cooling|cleaning|microwave|dehydrator|radiant|rigid|fp-105/.test(s)) return DIAGRAM_DEFS.radiant;
  if (/starter|weck|kneadace|sourdough-home|cloche|mug-warmer|sourkeeper|cozy-bread|vivosun/.test(s)) return DIAGRAM_DEFS.starterPeak;
  if (/winter|summer|rye|brioche|croissant|ideal-proofing|cold-retarding/.test(s)) return DIAGRAM_DEFS.tempZones;
  if (/ddt|thermometer|thermapen|thermopro|lavatools|infrared|ice-bath|calibrat|probe|inkbird|dual-stage/.test(s)) return DIAGRAM_DEFS.ddtLag;
  if (/banneton|brotform|silicone-proofing|rice-flour|superbaking|toolkit/.test(s)) return DIAGRAM_DEFS.banneton;
  if (/lame|couche|baguette/.test(s)) return DIAGRAM_DEFS.scoring;
  if (/dutch-oven|sling|silpat|parchment|pullman|baking-pans/.test(s)) return DIAGRAM_DEFS.dutchOven;
  if (/aliquot|cambro|square-polycarbonate|over-proofing|pizza-dough-proofing/.test(s)) return DIAGRAM_DEFS.pokeTest;
  return null;
}

// 3. Category-tailored Deep-Dive Protocol + Troubleshooting + Internal Cross-Links + 2 Extra FAQs
function buildEnhancement(g, allGuides) {
  const sameCat = allGuides.filter((x) => x.slug !== g.slug && x.category === g.category);
  const sib1 = sameCat[(g.number) % sameCat.length] || allGuides[0];
  const sib2 = sameCat[(g.number + 2) % sameCat.length] || allGuides[1];
  const link1 = `<a href="/guides/${sib1.slug}" class="text-brand-600 font-semibold underline hover:text-brand-700">${sib1.breadcrumb}</a>`;
  const link2 = `<a href="/guides/${sib2.slug}" class="text-brand-600 font-semibold underline hover:text-brand-700">${sib2.breadcrumb}</a>`;
  const calcLink = `<a href="/#calculator" class="text-brand-600 font-semibold underline hover:text-brand-700">interactive Baker’s Tool Suite</a>`;
  const matrixLink = `<a href="/#matrix" class="text-brand-600 font-semibold underline hover:text-brand-700">22-item Equipment Spec Matrix</a>`;

  const catTemplates = {
    'Proofer Chambers': {
      protocolHeading: 'Step-by-Step Chamber Setup & Bake-Day Protocol',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Pre-Warm 20 Minutes Early:</strong> Power on your proofing chamber and add 80 ml of warm tap water (105°F–110°F) before mixing dough so humidity reaches 75%–82% RH from minute one.</li>
        <li><strong>Insulate Cold Counters:</strong> If your countertop is cold granite, quartz, or marble under 65°F, place a wooden cutting board beneath the chamber base to stop downward heat loss.</li>
        <li><strong>Match Mixed Dough Temp (DDT):</strong> Use our ${calcLink} to compute exact strike water temperature so dough enters the chamber already at 76°F–78°F instead of losing 2 hours warming up.</li>
        <li><strong>Verify Core Temp, Not Just Air:</strong> Spot-check internal dough core temperature 45 minutes into bulk fermentation with a fast digital penetration probe, then track volume rise in a straight-walled graduated tub.</li>
      </ol>
      <p class="mt-3"><strong>Common Mistakes to Avoid:</strong> Never rest glass bowls directly on heated floor plates without a 1-inch wire spacer rack, never unzip or lift the lid every 20 minutes (each opening dumps warm humid air), and always wipe walls dry after baking. For related setups, see ${link1}, ${link2}, or compare dimensions in our ${matrixLink}.</p>`,
      extraFaqs: [
        {
          question: 'How long before mixing should I turn on my dough proofer?',
          answerHtml: 'Turn the unit on 15 to 20 minutes before your dough goes in, and pre-fill the humidity tray with warm tap water so both temperature and relative humidity stabilize immediately.'
        },
        {
          question: 'Can I proof two loaves at once without uneven fermentation?',
          answerHtml: 'Yes—keep both bowls or bannetons elevated on the wire rack with at least 1 inch of clearance from the side walls, and swap their positions halfway through if your kitchen is unusually drafty.'
        }
      ]
    },
    'Starter & Schedules': {
      protocolHeading: 'Practical Starter Maintenance & Peak-Timing Workflow',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Weigh Every Feeding in Grams:</strong> Use a 1g digital scale (such as a 1:2:2 or 1:3:3 ratio) so your starter’s peak window stays predictable to within 30 minutes across bakes.</li>
        <li><strong>Mark Starting Volume Immediately:</strong> Slide an elastic tracking band onto the exact level of freshly mixed starter and hold the jar at 75°F–78°F (24°C–26°C) for balanced yeast lift.</li>
        <li><strong>Mix at Domed Peak (Stage 3):</strong> Use your levain when it reaches 2.5×–3× volume with a gently domed top and fine webbing—before it flattens and turns sharply acidic.</li>
        <li><strong>Sync With Your Oven Time:</strong> Work backwards from your target bake hour using the Reverse Bake-Schedule Planner inside our ${calcLink} so you never get stuck shaping dough at midnight.</li>
      </ol>
      <p class="mt-3"><strong>Troubleshooting Slow Starters:</strong> If your culture takes over 8 hours to double, check actual starter core temperature with a probe (countertop warmers often read 4°F–6°F cooler near the top without an inverted bowl cover) and rotate into a clean jar weekly. Explore ${link1}, ${link2}, and our ${matrixLink} for matched jars and warmers.</p>`,
      extraFaqs: [
        {
          question: 'What temperature makes a sourdough starter taste milder vs. more sour?',
          answerHtml: 'Holding your levain at 75°F–78°F promotes mild, creamy lactic notes with strong yeast lift; cooler 65°F–70°F ferments or extended fridge holds shift flavor toward sharper acetic tang.'
        },
        {
          question: 'How do I prevent crusty dried flour and mold inside my starter jar?',
          answerHtml: 'Scrape the straight inner walls clean with a silicone spatula after every feeding, keep a loose solid lid on top (not dry cloth), and transfer into a freshly washed jar every 5 to 7 days.'
        }
      ]
    },
    'Temperature & DDT': {
      protocolHeading: 'Precision Temperature Verification & Bake-Day Checklist',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Verify Probe Accuracy Semi-Annually:</strong> Test your thermometer in a tightly packed crushed-ice water bath (32.0°F / 0.0°C) so you know your readings are within ±1°F before calculating DDT.</li>
        <li><strong>Measure All Four Inputs for Sourdough:</strong> Probe room air, flour center, and peak levain temperature, then enter them into our ${calcLink} to compute exact strike water temperature.</li>
        <li><strong>Guard Against Extreme Strike Water:</strong> If calculated water exceeds 115°F (46°C), whisk water into cold flour first before adding levain so you never scald wild yeast; if below 32°F, substitute 15%–20% crushed ice.</li>
        <li><strong>Log Core Temp After Mixing &amp; Folding:</strong> Record mixed dough core temp and track percentage volume rise rather than relying blindly on recipe clock hours.</li>
      </ol>
      <p class="mt-3"><strong>Troubleshooting Thermal Drift:</strong> Remember that every 4°F drop slows fermentation by ~25% (and every 4°F rise speeds it up ~25%). Pair this guide with ${link1}, ${link2}, and compare verified probes and scales in our ${matrixLink}.</p>`,
      extraFaqs: [
        {
          question: 'Why does my dough take longer to rise than the recipe says even at the same room temp?',
          answerHtml: 'Flour temperature, cold tap water, and mixing bowl thermal mass often drop freshly mixed dough 6°F–10°F below room temperature, adding 1.5 to 3 hours of thermal lag unless you calculate DDT.'
        },
        {
          question: 'When should I stop bulk fermentation if I plan to cold retard overnight?',
          answerHtml: 'For warm 78°F–80°F dough going into a 39°F home refrigerator, shape earlier at 40%–50% volume rise so residual core warmth does not cause over-proofing during the first 3 hours of chilling.'
        }
      ]
    },
    'Humidity & Apparatus': {
      protocolHeading: 'Best-Practice Humidity, Basket & Scoring Workflow',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Balance Hydration With Surface Wicking:</strong> Match your proofing basket size to dough weight (9" round or 10" oval for 850g–950g loaves) and dust lightly with gluten-free white rice flour so wet dough never glues to rattan or linen.</li>
        <li><strong>Lock In 75%–82% RH During Warm Proofing:</strong> Use a warm water tray inside active chambers or cover bowls tightly with a lidded tub during ambient rises so dough skins stay supple and expandable.</li>
        <li><strong>Chill Before Scoring:</strong> Cold-retarding shaped loaves at 38°F–40°F firms up the outer skin so a sharp razor blade held at a shallow 30°–45° angle cuts cleanly without dragging.</li>
        <li><strong>Dry Natural Materials Thoroughly:</strong> Brush dry flour out of rattan baskets after baking and dry them in a warm turned-off oven (150°F residual heat) to prevent mold permanently.</li>
      </ol>
      <p class="mt-3"><strong>Troubleshooting Sticking &amp; Flat Ears:</strong> If loaves stick to baskets, switch from pure wheat flour to white rice flour and verify dough hydration in our ${calcLink}. For more apparatus deep dives, read ${link1}, ${link2}, and compare tools in our ${matrixLink}.</p>`,
      extraFaqs: [
        {
          question: 'Can I wash rattan bannetons or flax couches with dish soap?',
          answerHtml: 'No—soap and soaking water weaken natural rattan cane and strip seasoned flour from linen couches. Brush dry after use and sanitize with gentle dry oven heat (200°F for 15–20 minutes).'
        },
        {
          question: 'What relative humidity prevents crust skinning without making dough soggy?',
          answerHtml: '75% to 82% RH is the ideal window for uncovered artisan bread proofing—high enough to keep the surface elastic, yet low enough to avoid heavy water pooling.'
        }
      ]
    },
    'Dough Styles': {
      protocolHeading: 'Dough-Specific Proofing, Shaping & Baking Protocol',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Dial In Formula Weights First:</strong> Weigh flour, water, levain, and salt to the gram using our ${calcLink} so hydration and pan/vessel sizing stay consistent every batch.</li>
        <li><strong>Respect Fat &amp; Sugar Thermal Limits:</strong> Keep lean sourdough around 76°F–78°F, high-butter brioche or croissants strictly under 78°F (to prevent butter melting), and high-rye doughs warmer at 82°F–86°F.</li>
        <li><strong>Judge Readiness by Volume &amp; Poke Test:</strong> Look for domed, aerated edges and a slow 3-to-5-second half-rebound indentation rather than trusting clock times alone.</li>
        <li><strong>Maximize Oven Spring With Trapped Steam:</strong> Preheat your cast-iron Dutch oven at 475°F for 45 minutes, load safely with a silicone bread sling, bake covered 20 minutes, then uncover to caramelize the crust.</li>
      </ol>
      <p class="mt-3"><strong>Troubleshooting Common Crumb Issues:</strong> Gummy bottoms and side blowouts point to under-proofing; flat discs with pale crusts signal over-proofing or butter melt. Cross-check with ${link1}, ${link2}, and our ${matrixLink}.</p>`,
      extraFaqs: [
        {
          question: 'How do I adapt proofing times if I increase dough hydration from 70% to 80%?',
          answerHtml: 'Higher hydration accelerates enzymatic and microbial activity slightly—expect 15 to 30 minutes faster bulk fermentation, and use gentle coil folds in a clear graduated tub to track rise accurately.'
        },
        {
          question: 'Should dough come to room temperature after a cold fridge retard before baking?',
          answerHtml: 'For crusty sourdough boules baked in a Dutch oven, score and bake straight from the 38°F fridge for cleaner cuts and taller oven spring; for pizza dough balls, temper at room temperature for 60–90 minutes so they stretch without tearing.'
        }
      ]
    },
    'Beyond Bread': {
      protocolHeading: 'Multi-Use Fermentation Setup & Sanitation Checklist',
      protocolHtml: `<ol class="list-decimal list-inside space-y-2 text-stone-700">
        <li><strong>Remove the Water Tray for Dry Incubations:</strong> When making yogurt, kefir, or tempering chocolate, always take the stainless water tray out and wipe the chamber completely dry.</li>
        <li><strong>Sanitize Jars &amp; Utensils First:</strong> Wash glass vessels in hot soapy water or sanitize with boiling water so unwanted wild bacteria do not compete with your dairy or chocolate work.</li>
        <li><strong>Verify Actual Internal Culture Temp:</strong> Probe liquid milk or melted couverture directly with a calibrated digital thermometer rather than relying solely on the chamber’s air display.</li>
        <li><strong>Plan Multi-Hour Runs Ahead:</strong> Use our ${calcLink} to schedule bread bakes around 8-to-36-hour dairy or specialty fermentation runs.</li>
      </ol>
      <p class="mt-3"><strong>Troubleshooting Off-Textures:</strong> Grainy yogurt usually means incubation ran above 115°F; bloomed chocolate means holding temp drifted past 91°F. See also ${link1}, ${link2}, and our ${matrixLink}.</p>`,
      extraFaqs: [
        {
          question: 'Will fermenting yogurt or tempeh leave odors in my bread proofer?',
          answerHtml: 'Lidded glass jars keep yogurt completely odor-free. After aromatic ferments like tempeh or koji, wipe interior walls with diluted 5% white vinegar and air-dry open for an hour.'
        },
        {
          question: 'Can I run a folding dough proofer continuously for 24 to 36 hours?',
          answerHtml: 'Yes—quality digital proofers like the Brød & Taylor FP-105 are engineered for continuous multi-day low-wattage operation without forced shutoffs.'
        }
      ]
    }
  };

  return catTemplates[g.category] || catTemplates['Proofer Chambers'];
}

const guides = JSON.parse(fs.readFileSync(GUIDES_JSON, 'utf8'));

const enhanced = guides.map((g) => {
  const sections = [...g.sections];
  const hasTable = /<table/i.test(sections.map((s) => s.bodyHtml).join(' '));

  // 1. Add custom quick-reference table if guide lacks one
  if (!hasTable && CUSTOM_TABLES[g.slug]) {
    const t = CUSTOM_TABLES[g.slug];
    sections.splice(Math.min(1, sections.length), 0, {
      id: `section-table`,
      heading: t.heading,
      bodyHtml: t.html
    });
  }

  // 2. Add practical step-by-step protocol + troubleshooting + inline cross-links
  const enr = buildEnhancement(g, guides);
  const alreadyHasProtocol = sections.some((s) => s.id === 'section-protocol');
  if (!alreadyHasProtocol) {
    sections.push({
      id: 'section-protocol',
      heading: enr.protocolHeading,
      bodyHtml: enr.protocolHtml
    });
  }

  // Re-number section IDs cleanly: section-1 .. section-N
  const normalizedSections = sections.map((s, idx) => ({
    ...s,
    id: `section-${idx + 1}`
  }));

  // 3. Expand FAQs from 2 -> 4 (without duplicating existing questions)
  const existingQs = new Set(g.faqs.map((f) => f.question.toLowerCase()));
  const faqs = [...g.faqs];
  for (const ef of enr.extraFaqs) {
    if (faqs.length >= 4) break;
    if (!existingQs.has(ef.question.toLowerCase())) {
      faqs.push({
        question: ef.question,
        answerHtml: ef.answerHtml,
        answerPlain: ef.answerHtml.replace(/<[^>]+>/g, '')
      });
    }
  }

  // 4. Attach relevant SVG diagram
  const diagram = pickDiagramForGuide(g);

  // 5. Recompute honest word count & reading time
  const plainText = [
    g.lead,
    g.takeaways.join(' '),
    normalizedSections.map((s) => `${s.heading} ${s.bodyHtml}`).join(' '),
    faqs.map((f) => `${f.question} ${f.answerPlain}`).join(' ')
  ]
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = plainText.split(' ').filter(Boolean).length;
  const readMinutes = Math.max(3, Math.round(wordCount / 200));

  return {
    ...g,
    diagram,
    sections: normalizedSections,
    faqs,
    wordCount,
    readMinutes,
    dateModified: TODAY,
    updatedLabel: TODAY
  };
});

fs.writeFileSync(GUIDES_JSON, JSON.stringify(enhanced, null, 2), 'utf8');
console.log(`Enhanced all ${enhanced.length} guides successfully.`);
