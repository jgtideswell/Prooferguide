(function () {
  const products = window.PROOFER_PRODUCTS || [];
  let currentUnit = 'imperial'; // 'imperial' | 'metric'
  let currentCategory = 'all';
  let currentSort = 'featured';
  let currentSearch = '';

  const tbody = document.getElementById('table-body');
  const mobileContainer = document.getElementById('mobile-cards-container');
  const emptyState = document.getElementById('matrix-empty');
  const searchInput = document.getElementById('matrix-search');
  const sortSelect = document.getElementById('matrix-sort');
  const imperialBtn = document.getElementById('unit-imperial');
  const metricBtn = document.getElementById('unit-metric');

  // Calculator elements
  const doughSelect = document.getElementById('calc-dough');
  const prooferTempSelect = document.getElementById('calc-proofer-temp');
  const riseSelect = document.getElementById('calc-rise');
  const roomInput = document.getElementById('calc-room-temp');
  const flourInput = document.getElementById('calc-flour-temp');
  const levainWrapper = document.getElementById('calc-levain-wrapper');
  const levainInput = document.getElementById('calc-levain-temp');
  const mixingSelect = document.getElementById('calc-mixing');
  const roomLabel = document.getElementById('label-room-temp');
  const flourLabel = document.getElementById('label-flour-temp');
  const levainLabel = document.getElementById('label-levain-temp');

  function fToC(f) {
    return (f - 32) * (5 / 9);
  }
  function cToF(c) {
    return (c * 9) / 5 + 32;
  }
  function fmtTemp(tempF) {
    if (currentUnit === 'imperial') {
      return `${Math.round(tempF)}°F`;
    }
    return `${Math.round(fToC(tempF) * 10) / 10}°C`;
  }
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Update per-category counts on filter buttons
  function updateFilterCounts() {
    const counts = {
      all: products.length,
      chambers: products.filter((p) => p.group === 'chambers').length,
      starter: products.filter((p) => p.group === 'starter').length,
      passive: products.filter((p) => p.group === 'passive').length,
      essentials: products.filter((p) => p.group === 'essentials').length,
      cooling: products.filter((p) => p.canCool === true).length
    };
    Object.entries(counts).forEach(([key, val]) => {
      const el = document.getElementById(`count-${key}`);
      if (el) el.textContent = String(val);
    });
  }

  function getFilteredProducts() {
    const q = currentSearch.trim().toLowerCase();
    const list = products.filter((item) => {
      const catOk =
        currentCategory === 'all'
          ? true
          : currentCategory === 'cooling'
          ? item.canCool === true
          : item.group === currentCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = `${item.brand} ${item.name} ${item.category} ${item.thermalType} ${item.sizeImperial} ${item.sizeMetric} ${item.ourTake}`.toLowerCase();
      return haystack.includes(q);
    });

    if (currentSort === 'price-asc') {
      return [...list].sort((a, b) => a.priceRank - b.priceRank);
    }
    if (currentSort === 'price-desc') {
      return [...list].sort((a, b) => b.priceRank - a.priceRank);
    }
    if (currentSort === 'temp-desc') {
      return [...list].sort((a, b) => b.maxTempF - a.maxTempF);
    }
    return list;
  }

  function renderViews() {
    if (!tbody || !mobileContainer) return;
    tbody.innerHTML = '';
    mobileContainer.innerHTML = '';

    const filtered = getFilteredProducts();
    const countLabel = document.getElementById('matrix-showing-count');
    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${products.length} units`;
    }

    if (emptyState) {
      emptyState.classList.toggle('hidden', filtered.length > 0);
    }

    filtered.forEach((p) => {
      const tempDisplay = currentUnit === 'imperial' ? p.tempF : p.tempC;
      const sizeDisplay = currentUnit === 'imperial' ? p.sizeImperial : p.sizeMetric;
      const coolingBadge = p.canCool
        ? '<span class="inline-block mt-1.5 text-[10px] uppercase font-bold tracking-wider text-blue-800 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">Active Cooling</span>'
        : '';

      // Desktop Row
      const row = document.createElement('tr');
      row.className = 'hover:bg-brand-50/70 transition-colors border-b border-stone-200';
      row.innerHTML = `
        <td class="py-3.5 px-3 sm:px-4 align-top break-words">
          <span class="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">${escapeHtml(p.brand)}</span>
          <div class="font-bold text-brand-900 text-xs sm:text-sm leading-snug mt-0.5">${escapeHtml(p.name)}</div>
          <span class="inline-block mt-1 text-[11px] font-medium text-stone-600">${escapeHtml(p.category)}</span>
          ${coolingBadge ? `<div>${coolingBadge}</div>` : ''}
        </td>
        <td class="py-3.5 px-3 sm:px-4 align-top text-xs text-stone-700 font-medium leading-relaxed break-words">
          ${escapeHtml(sizeDisplay)}
        </td>
        <td class="py-3.5 px-3 sm:px-4 align-top text-xs text-stone-700 leading-relaxed break-words">
          ${escapeHtml(p.thermalType)}
        </td>
        <td class="py-3.5 px-3 sm:px-4 align-top font-semibold text-brand-900 text-xs break-words">
          ${escapeHtml(tempDisplay)}
        </td>
        <td class="py-3.5 px-3 sm:px-4 align-top text-xs text-stone-700 leading-relaxed break-words">
          ${escapeHtml(p.ourTake)}
        </td>
        <td class="py-3.5 px-3 sm:px-4 align-top text-right">
          <div class="flex flex-col items-end gap-2">
            <span class="text-xs font-extrabold text-stone-700 tracking-wider bg-stone-100 border border-stone-200 px-2 py-0.5 rounded">${escapeHtml(p.priceTier)}</span>
            <a href="${escapeHtml(p.url)}" target="_blank" rel="sponsored nofollow noopener" aria-label="View ${escapeHtml(p.name)} on Amazon" class="inline-block bg-brand-accent hover:bg-brand-accentHover text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition shadow-sm whitespace-nowrap">
              View on Amazon &rarr;
            </a>
          </div>
        </td>
      `;
      tbody.appendChild(row);

      // Mobile Card
      const card = document.createElement('article');
      card.className = 'bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3';
      card.innerHTML = `
        <div class="flex justify-between items-start gap-2">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">${escapeHtml(p.brand)}</span>
            <h3 class="font-bold text-brand-900 text-sm leading-snug mt-0.5">${escapeHtml(p.name)}</h3>
            <div class="flex flex-wrap gap-1.5 mt-1.5">
              <span class="inline-block text-[11px] font-semibold bg-stone-100 text-stone-700 border border-stone-300 px-2 py-0.5 rounded">${escapeHtml(p.category)}</span>
              ${coolingBadge}
            </div>
          </div>
          <span class="text-sm font-extrabold text-stone-800 tracking-wider bg-stone-100 border border-stone-200 px-2 py-1 rounded shrink-0">${escapeHtml(p.priceTier)}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-brand-50 p-3 rounded-lg border border-stone-200">
          <div>
            <span class="text-[10px] uppercase font-bold text-stone-600 block">Usable Size / Capacity</span>
            <span class="text-stone-900 font-medium">${escapeHtml(sizeDisplay)}</span>
          </div>
          <div>
            <span class="text-[10px] uppercase font-bold text-stone-600 block">Thermal Mechanics</span>
            <span class="text-stone-900 font-medium">${escapeHtml(p.thermalType)}</span>
          </div>
          <div>
            <span class="text-[10px] uppercase font-bold text-stone-600 block">Operating Temp</span>
            <span class="text-stone-900 font-semibold">${escapeHtml(tempDisplay)}</span>
          </div>
        </div>

        <div class="text-xs text-stone-700 leading-relaxed border-t border-stone-100 pt-2">
          <span class="text-[10px] uppercase font-bold text-stone-600 block mb-0.5">Our Take</span>
          ${escapeHtml(p.ourTake)}
        </div>

        <a href="${escapeHtml(p.url)}" target="_blank" rel="sponsored nofollow noopener" aria-label="View ${escapeHtml(p.name)} on Amazon" class="w-full block text-center bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold py-2.5 rounded-lg transition shadow-sm">
          View on Amazon &rarr;
        </a>
      `;
      mobileContainer.appendChild(card);
    });
  }

  // Sync Calculator Inputs when switching Imperial <-> Metric
  function convertCalculatorInputs(newUnit) {
    if (!roomInput || !flourInput || !levainInput) return;
    const isMetric = newUnit === 'metric';

    [roomInput, flourInput, levainInput].forEach((input) => {
      const val = parseFloat(input.value);
      if (!Number.isNaN(val)) {
        input.value = isMetric
          ? (Math.round(fToC(val) * 2) / 2).toFixed(1).replace(/\.0$/, '')
          : Math.round(cToF(val));
      }
      input.min = isMetric ? '10' : '50';
      input.max = isMetric ? '38' : '100';
      input.step = isMetric ? '0.5' : '1';
    });

    if (roomLabel) roomLabel.textContent = isMetric ? 'Room Temp (°C)' : 'Room Temp (°F)';
    if (flourLabel) flourLabel.textContent = isMetric ? 'Flour Temp (°C)' : 'Flour Temp (°F)';
    if (levainLabel) levainLabel.textContent = isMetric ? 'Levain / Starter Temp (°C)' : 'Levain / Starter Temp (°F)';
  }

  // Interactive DDT & Proofing Time Calculator
  function runCalculator() {
    if (!doughSelect || !prooferTempSelect || !riseSelect) return;

    const dough = doughSelect.value;
    const prooferTempF = parseInt(prooferTempSelect.value, 10);
    const riseTarget = parseInt(riseSelect.value, 10);
    const isSourdough = dough === 'sourdough';

    if (levainWrapper) {
      levainWrapper.classList.toggle('hidden', !isSourdough);
    }

    const rawRoom = parseFloat(roomInput.value);
    const rawFlour = parseFloat(flourInput.value);
    const rawLevain = parseFloat(levainInput.value);

    const roomTempF = Number.isNaN(rawRoom)
      ? 70
      : currentUnit === 'metric'
      ? cToF(rawRoom)
      : rawRoom;
    const flourTempF = Number.isNaN(rawFlour)
      ? 68
      : currentUnit === 'metric'
      ? cToF(rawFlour)
      : rawFlour;
    const levainTempF = Number.isNaN(rawLevain)
      ? 76
      : currentUnit === 'metric'
      ? cToF(rawLevain)
      : rawLevain;
    const frictionF = parseFloat(mixingSelect.value) || 2;

    // Target DDT by dough style (°F)
    let targetDDTF = 78;
    if (dough === 'brioche') targetDDTF = 74;
    else if (dough === 'pizza') targetDDTF = 72;
    else if (dough === 'rye') targetDDTF = 84;
    else if (dough === 'yeast-lean') targetDDTF = 76;

    // 4-factor formula for sourdough/levain; 3-factor for straight doughs
    let waterTempF;
    let formulaText;
    if (isSourdough) {
      waterTempF = Math.round(4 * targetDDTF - (flourTempF + roomTempF + levainTempF + frictionF));
      formulaText = `4-Factor Sourdough DDT (Target ${fmtTemp(targetDDTF)}): (4 × DDT) − (Room + Flour + Levain + Friction)`;
    } else {
      waterTempF = Math.round(3 * targetDDTF - (flourTempF + roomTempF + frictionF));
      formulaText = `3-Factor Straight Dough DDT (Target ${fmtTemp(targetDDTF)}): (3 × DDT) − (Room + Flour + Friction)`;
    }

    const waterTempC = Math.round(fToC(waterTempF));
    const resWaterPrimary = document.getElementById('res-water-temp');
    const resWaterSecondary = document.getElementById('res-water-metric');
    const resFormula = document.getElementById('res-formula-note');

    if (resWaterPrimary && resWaterSecondary) {
      if (currentUnit === 'imperial') {
        resWaterPrimary.textContent = `${waterTempF}°F`;
        resWaterSecondary.textContent = `${waterTempC}°C strike water`;
      } else {
        resWaterPrimary.textContent = `${waterTempC}°C`;
        resWaterSecondary.textContent = `${waterTempF}°F strike water`;
      }
    }
    if (resFormula) {
      resFormula.textContent = formulaText;
    }

    // Estimate Bulk Fermentation Hours (with proper total-minute rounding — never shows Xh 60m)
    let baseHours = 4.5;
    if (dough === 'yeast-lean') baseHours = 1.5;
    else if (dough === 'brioche') baseHours = 3.0;
    else if (dough === 'pizza') baseHours = 6.0;
    else if (dough === 'rye') baseHours = 2.0;

    const tempDelta = 78 - prooferTempF;
    const tempFactor = Math.pow(1.25, tempDelta / 4);
    const riseFactor = riseTarget / 50;

    const totalHours = baseHours * tempFactor * riseFactor;
    const totalMinutes = Math.round(totalHours * 60);
    const displayHours = Math.floor(totalMinutes / 60);
    const displayMins = totalMinutes % 60;

    document.getElementById('res-bulk-time').textContent = `${displayHours}h ${displayMins}m`;
    const lowRange = (totalHours * 0.9).toFixed(1);
    const highRange = (totalHours * 1.1).toFixed(1);
    document.getElementById('res-bulk-range').textContent = `${lowRange}h – ${highRange}h window`;

    // Humidity target
    let rh = '80% RH';
    let rhSub = 'Water tray required';
    if (dough === 'brioche') {
      rh = '70%–75% RH';
      rhSub = 'Gentle moisture; no heavy steam';
    } else if (dough === 'pizza') {
      rh = 'Airtight Box';
      rhSub = 'Sealed dough tray preferred';
    } else if (prooferTempF >= 82) {
      rh = '85% RH';
      rhSub = 'High evaporative loss zone';
    }
    document.getElementById('res-humidity').textContent = rh;
    document.getElementById('res-humidity-sub').textContent = rhSub;

    // Dynamic Status Badge + Extreme Water Temp Warnings
    const badge = document.getElementById('proof-status-badge');
    let badgeText = 'Optimal Activity';
    let badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
    const warnings = [];

    if (waterTempF < 32) {
      badgeText = 'Ice Water Required';
      badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40';
      warnings.push(
        `<p class="text-sky-300 font-semibold">❄️ Extreme Friction / Warm Kitchen Alert: Calculated water temp (${currentUnit === 'imperial' ? waterTempF + '°F' : waterTempC + '°C'}) is below freezing. Replace 15%–25% of your recipe water weight with crushed ice to hit target DDT.</p>`
      );
    } else if (waterTempF > 115) {
      badgeText = 'Yeast Thermal Caution';
      badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/40';
      warnings.push(
        `<p class="text-red-300 font-semibold">⚠️ Hot Strike Water Warning: ${currentUnit === 'imperial' ? waterTempF + '°F' : waterTempC + '°C'} water can scald yeast on direct contact. Mix water into cold flour first (autolyse) before adding starter or commercial yeast.</p>`
      );
    }

    // Critique & Hardware Recommendation
    let critiqueHtml = '';
    let accessoryTitle = 'Brød & Taylor Folding Proofer & Slow Cooker (FP-105)';
    let accessoryDesc = `Radiant base plate with included water tray to maintain ${rh} and hold ${fmtTemp(prooferTempF)} steadily.`;
    let accessoryUrl = 'https://link.amazon/B08eMvBZJ';

    if (dough === 'sourdough') {
      if (prooferTempF <= 70 && warnings.length === 0) {
        badgeText = 'Slow & Tangy Ferment';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40';
      } else if (prooferTempF >= 84 && warnings.length === 0) {
        badgeText = 'Fast High-Acid Zone';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
      }
      critiqueHtml = `<p><strong>Sourdough Fermentation:</strong> Holding a steady <strong>${fmtTemp(prooferTempF)}</strong> keeps wild yeast and lactic acid bacteria balanced. Track aliquot volume rise closely rather than the clock; shape once dough reaches ${riseTarget}% expansion with domed edges.</p>`;
    } else if (dough === 'brioche') {
      accessoryDesc = `Precision digital control keeps enriched butter solids safely below the critical ${fmtTemp(85)} melting point.`;
      if (prooferTempF > 80) {
        badgeText = 'Butter Melt Risk';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
        critiqueHtml = `<p class="text-amber-300 font-semibold">⚠️ Butter Melting Warning: Chamber temps above ${fmtTemp(80)} risk liquifying butter in enriched brioche, causing grease pooling and dense crumb. Lower target to ${fmtTemp(74)}–${fmtTemp(78)}.</p>`;
      } else {
        critiqueHtml = `<p><strong>Enriched Dough Protocol:</strong> Holding <strong>${fmtTemp(prooferTempF)}</strong> protects butter emulsification while supporting steady yeast lift across rich, high-sugar formulas.</p>`;
      }
    } else if (dough === 'pizza') {
      accessoryTitle = 'DoughMate Artisan Dough Tray Kit';
      accessoryDesc = 'Airtight food-grade stacking box protects 6–12 pizza dough balls from crust skinning during ambient or 72h cold ferments.';
      accessoryUrl = 'https://link.amazon/B0b5VbSDT';
      if (warnings.length === 0) {
        badgeText = 'Long Ferment Schedule';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
      }
      critiqueHtml = `<p><strong>Pizza Dough Management:</strong> At <strong>${fmtTemp(prooferTempF)}</strong>, expect a ~${displayHours}h ${displayMins}m bulk rise. For 24–72h cold fermentation, transfer balled dough into stackable airtight trays in the refrigerator.</p>`;
    } else if (dough === 'rye') {
      if (prooferTempF < 82 && warnings.length === 0) {
        badgeText = 'Below Rye Acid Target';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
      }
      critiqueHtml = `<p><strong>Rye Acidification:</strong> High-rye dough performs best at <strong>${fmtTemp(82)}–${fmtTemp(86)}</strong> to rapidly generate lactic acid and suppress amylase enzymes, preventing a gummy "starch attack" crumb.</p>`;
    } else {
      critiqueHtml = `<p><strong>Commercial Yeast Proofing:</strong> Fast, predictable rise at <strong>${fmtTemp(prooferTempF)}</strong>. Keep the chamber water tray filled to prevent dry skinning on lean crusts.</p>`;
    }

    if (badge) {
      badge.textContent = badgeText;
      badge.className = badgeClass;
    }

    document.getElementById('res-critique').innerHTML = warnings.join('') + critiqueHtml;
    document.getElementById('accessory-title').textContent = accessoryTitle;
    document.getElementById('accessory-desc').textContent = accessoryDesc;
    document.getElementById('accessory-btn').href = accessoryUrl;
  }

  // Event Listeners
  document.querySelectorAll('#category-filters button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-filters button').forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
        b.className = 'filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50';
      });
      btn.setAttribute('aria-pressed', 'true');
      btn.className = 'filter-btn active px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-brand-900 text-white border-brand-900';
      currentCategory = btn.getAttribute('data-filter') || 'all';
      renderViews();
    });
  });

  function setUnit(unit) {
    if (currentUnit === unit) return;
    currentUnit = unit;
    if (imperialBtn && metricBtn) {
      const imp = unit === 'imperial';
      imperialBtn.setAttribute('aria-pressed', String(imp));
      metricBtn.setAttribute('aria-pressed', String(!imp));
      imperialBtn.className = imp
        ? 'px-2.5 py-1 text-xs font-semibold rounded-md transition bg-white text-brand-900 shadow-sm'
        : 'px-2.5 py-1 text-xs font-semibold rounded-md transition text-stone-600 hover:text-brand-900';
      metricBtn.className = !imp
        ? 'px-2.5 py-1 text-xs font-semibold rounded-md transition bg-white text-brand-900 shadow-sm'
        : 'px-2.5 py-1 text-xs font-semibold rounded-md transition text-stone-600 hover:text-brand-900';
    }
    convertCalculatorInputs(unit);
    renderViews();
    runCalculator();
  }

  if (imperialBtn) imperialBtn.addEventListener('click', () => setUnit('imperial'));
  if (metricBtn) metricBtn.addEventListener('click', () => setUnit('metric'));

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value || '';
      renderViews();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value || 'featured';
      renderViews();
    });
  }

  const resetBtn = document.getElementById('matrix-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      currentSearch = '';
      currentCategory = 'all';
      currentSort = 'featured';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      const allBtn = document.querySelector('#category-filters button[data-filter="all"]');
      if (allBtn) allBtn.click();
      else renderViews();
    });
  }

  [doughSelect, prooferTempSelect, riseSelect, mixingSelect].forEach((el) => {
    if (el) el.addEventListener('change', runCalculator);
  });
  [roomInput, flourInput, levainInput].forEach((el) => {
    if (el) el.addEventListener('input', runCalculator);
  });

  // Initial render
  updateFilterCounts();
  renderViews();
  runCalculator();
})();
