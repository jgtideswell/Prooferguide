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

  // DDT Calculator elements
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

  // -------------------------------------------------------------------------
  // 1. Comparison Matrix Logic
  // -------------------------------------------------------------------------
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

    if (currentSort === 'price-asc') return [...list].sort((a, b) => a.priceRank - b.priceRank);
    if (currentSort === 'price-desc') return [...list].sort((a, b) => b.priceRank - a.priceRank);
    if (currentSort === 'temp-desc') return [...list].sort((a, b) => b.maxTempF - a.maxTempF);
    return list;
  }

  function renderViews() {
    if (!tbody || !mobileContainer) return;
    tbody.innerHTML = '';
    mobileContainer.innerHTML = '';

    const filtered = getFilteredProducts();
    const countLabel = document.getElementById('matrix-showing-count');
    if (countLabel) countLabel.textContent = `Showing ${filtered.length} of ${products.length} items`;
    if (emptyState) emptyState.classList.toggle('hidden', filtered.length > 0);

    filtered.forEach((p) => {
      const tempDisplay = currentUnit === 'imperial' ? p.tempF : p.tempC;
      const sizeDisplay = currentUnit === 'imperial' ? p.sizeImperial : p.sizeMetric;
      const coolingBadge = p.canCool
        ? '<span class="inline-block mt-1.5 text-[10px] uppercase font-bold tracking-wider text-blue-800 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">Active Cooling</span>'
        : '';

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

  // -------------------------------------------------------------------------
  // 2. Baker's Tool Suite Tabs (DDT | Reverse Schedule | Hydration %)
  // -------------------------------------------------------------------------
  const toolTabBtns = document.querySelectorAll('.tool-tab-btn');
  const toolPanels = {
    ddt: document.getElementById('tool-panel-ddt'),
    schedule: document.getElementById('tool-panel-schedule'),
    hydration: document.getElementById('tool-panel-hydration')
  };

  function selectToolTab(tabName) {
    toolTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-tool') === tabName;
      btn.setAttribute('aria-selected', String(active));
      btn.className = active
        ? 'tool-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition bg-brand-900 text-white shadow-sm'
        : 'tool-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition bg-brand-50 text-stone-700 border border-stone-200 hover:bg-stone-100';
    });
    Object.entries(toolPanels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle('hidden', key !== tabName);
    });
  }

  toolTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectToolTab(btn.getAttribute('data-tool')));
  });

  // -------------------------------------------------------------------------
  // 3. Tool 1: DDT & Proofing Time Calculator (with URL Sharing)
  // -------------------------------------------------------------------------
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

  function runCalculator() {
    if (!doughSelect || !prooferTempSelect || !riseSelect) return;

    const dough = doughSelect.value;
    const prooferTempF = parseInt(prooferTempSelect.value, 10);
    const riseTarget = parseInt(riseSelect.value, 10);
    const isSourdough = dough === 'sourdough';

    if (levainWrapper) levainWrapper.classList.toggle('hidden', !isSourdough);

    const rawRoom = parseFloat(roomInput.value);
    const rawFlour = parseFloat(flourInput.value);
    const rawLevain = parseFloat(levainInput.value);

    const roomTempF = Number.isNaN(rawRoom) ? 70 : currentUnit === 'metric' ? cToF(rawRoom) : rawRoom;
    const flourTempF = Number.isNaN(rawFlour) ? 68 : currentUnit === 'metric' ? cToF(rawFlour) : rawFlour;
    const levainTempF = Number.isNaN(rawLevain) ? 76 : currentUnit === 'metric' ? cToF(rawLevain) : rawLevain;
    const frictionF = parseFloat(mixingSelect.value) || 2;

    let targetDDTF = 78;
    if (dough === 'brioche') targetDDTF = 74;
    else if (dough === 'pizza') targetDDTF = 72;
    else if (dough === 'rye') targetDDTF = 84;
    else if (dough === 'yeast-lean') targetDDTF = 76;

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
    if (resFormula) resFormula.textContent = formulaText;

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
    document.getElementById('res-bulk-range').textContent = `${(totalHours * 0.9).toFixed(1)}h – ${(totalHours * 1.1).toFixed(1)}h window`;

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

    const badge = document.getElementById('proof-status-badge');
    let badgeText = 'Optimal Activity';
    let badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
    const warnings = [];

    if (waterTempF < 32) {
      badgeText = 'Ice Water Required';
      badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40';
      warnings.push(
        `<p class="text-sky-300 font-semibold">❄️ Extreme Friction / Warm Kitchen Alert: Calculated water temp (${currentUnit === 'imperial' ? waterTempF + '°F' : waterTempC + '°C'}) is below freezing. Replace 15%–25% of your water weight with crushed ice to hit target DDT.</p>`
      );
    } else if (waterTempF > 115) {
      badgeText = 'Yeast Thermal Caution';
      badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/40';
      warnings.push(
        `<p class="text-red-300 font-semibold">⚠️ Hot Strike Water Warning: ${currentUnit === 'imperial' ? waterTempF + '°F' : waterTempC + '°C'} water can scald yeast on direct contact. Mix water into cold flour first (autolyse) before adding levain or yeast.</p>`
      );
    }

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
      critiqueHtml = `<p><strong>Sourdough Fermentation:</strong> Holding a steady <strong>${fmtTemp(prooferTempF)}</strong> keeps wild yeast and lactic acid bacteria balanced. Track volume rise inside a graduated tub rather than the clock; shape at ${riseTarget}% expansion.</p>`;
    } else if (dough === 'brioche') {
      accessoryDesc = `Precision digital control keeps enriched butter solids safely below the critical ${fmtTemp(85)} melting point.`;
      if (prooferTempF > 80) {
        badgeText = 'Butter Melt Risk';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
        critiqueHtml = `<p class="text-amber-300 font-semibold">⚠️ Butter Melting Warning: Chamber temps above ${fmtTemp(80)} risk liquifying butter in enriched brioche. Lower target to ${fmtTemp(74)}–${fmtTemp(78)}.</p>`;
      } else {
        critiqueHtml = `<p><strong>Enriched Dough Protocol:</strong> Holding <strong>${fmtTemp(prooferTempF)}</strong> protects butter emulsification while supporting steady yeast lift.</p>`;
      }
    } else if (dough === 'pizza') {
      accessoryTitle = 'DoughMate Artisan Dough Tray Kit';
      accessoryDesc = 'Airtight commercial stacking trays protect 6–12 pizza dough balls from crust skinning during ambient or 72h cold ferments.';
      accessoryUrl = 'https://link.amazon/B0b5VbSDT';
      if (warnings.length === 0) {
        badgeText = 'Long Ferment Schedule';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
      }
      critiqueHtml = `<p><strong>Pizza Dough Management:</strong> At <strong>${fmtTemp(prooferTempF)}</strong>, expect a ~${displayHours}h ${displayMins}m bulk rise. For 24–72h cold fermentation, transfer balled dough into airtight trays in the refrigerator.</p>`;
    } else if (dough === 'rye') {
      if (prooferTempF < 82 && warnings.length === 0) {
        badgeText = 'Below Rye Acid Target';
        badgeClass = 'px-2.5 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
      }
      critiqueHtml = `<p><strong>Rye Acidification:</strong> High-rye dough performs best at <strong>${fmtTemp(82)}–${fmtTemp(86)}</strong> to rapidly generate lactic acid and prevent gummy starch breakdown.</p>`;
    } else {
      critiqueHtml = `<p><strong>Commercial Yeast Proofing:</strong> Fast, predictable rise at <strong>${fmtTemp(prooferTempF)}</strong>. Keep the chamber water tray filled to prevent crust skinning.</p>`;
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

  // Shareable DDT Link copy
  const shareDdtBtn = document.getElementById('btn-share-ddt');
  if (shareDdtBtn) {
    shareDdtBtn.addEventListener('click', () => {
      const params = new URLSearchParams({
        dough: doughSelect.value,
        temp: prooferTempSelect.value,
        rise: riseSelect.value,
        room: roomInput.value,
        flour: flourInput.value,
        levain: levainInput.value,
        mix: mixingSelect.value,
        unit: currentUnit
      });
      const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}#calculator`;
      window.history.replaceState(null, '', `?${params.toString()}#calculator`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          shareDdtBtn.textContent = '✓ Link Copied!';
          setTimeout(() => {
            shareDdtBtn.textContent = 'Copy Settings Link';
          }, 2200);
        });
      }
    });
  }

  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;
    if (params.get('unit') === 'metric') {
      setUnit('metric', false);
    }
    if (params.get('dough') && doughSelect) doughSelect.value = params.get('dough');
    if (params.get('temp') && prooferTempSelect) prooferTempSelect.value = params.get('temp');
    if (params.get('rise') && riseSelect) riseSelect.value = params.get('rise');
    if (params.get('room') && roomInput) roomInput.value = params.get('room');
    if (params.get('flour') && flourInput) flourInput.value = params.get('flour');
    if (params.get('levain') && levainInput) levainInput.value = params.get('levain');
    if (params.get('mix') && mixingSelect) mixingSelect.value = params.get('mix');
  }

  // -------------------------------------------------------------------------
  // 4. Tool 2: Reverse Bake-Schedule Planner
  // -------------------------------------------------------------------------
  const schedBakeTime = document.getElementById('sched-bake-time');
  const schedTemp = document.getElementById('sched-temp');
  const schedRetard = document.getElementById('sched-retard');
  const schedTimeline = document.getElementById('sched-timeline');
  const schedCopyBtn = document.getElementById('btn-copy-schedule');
  let lastScheduleText = '';

  function formatClock(totalMins) {
    let dayOffset = 0;
    let m = totalMins;
    while (m < 0) {
      m += 1440;
      dayOffset -= 1;
    }
    while (m >= 1440) {
      m -= 1440;
      dayOffset += 1;
    }
    const hrs24 = Math.floor(m / 60);
    const mins = m % 60;
    const ampm = hrs24 >= 12 ? 'PM' : 'AM';
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    const dayTag = dayOffset === 0 ? 'Bake Day' : dayOffset === -1 ? 'Day Before' : `${Math.abs(dayOffset)} Days Before`;
    return {
      time: `${hrs12}:${String(mins).padStart(2, '0')} ${ampm}`,
      day: dayTag
    };
  }

  function runSchedulePlanner() {
    if (!schedBakeTime || !schedTemp || !schedRetard || !schedTimeline) return;
    const [hh, mm] = (schedBakeTime.value || '08:00').split(':').map((n) => parseInt(n, 10) || 0);
    const bakeStartMins = hh * 60 + mm; // Oven load time
    const chamberTempF = parseInt(schedTemp.value, 10) || 78;
    const retardHours = parseInt(schedRetard.value, 10) || 14;

    // Bulk fermentation estimate at temp (baseline 4.5h at 78°F for 50% rise)
    const bulkHours = 4.5 * Math.pow(1.25, (78 - chamberTempF) / 4);
    const bulkMins = Math.round(bulkHours * 60);
    const levainPeakMins = Math.round(5 * Math.pow(1.25, (78 - chamberTempF) / 4) * 60);

    const preheatStart = bakeStartMins - 45;
    const shapeAndBasket = bakeStartMins - retardHours * 60;
    const mixDough = shapeAndBasket - bulkMins;
    const autolyse = mixDough - 45;
    const feedLevain = mixDough - levainPeakMins;
    const fold1 = mixDough + 30;
    const fold2 = mixDough + 60;
    const fold3 = mixDough + 90;
    const uncover = bakeStartMins + 20;
    const bakeDone = bakeStartMins + 45;

    const steps = [
      { at: feedLevain, title: 'Feed Levain (1:2:2)', note: `Hold at ${fmtTemp(chamberTempF)} until domed 2.5×–3× peak.` },
      { at: autolyse, title: 'Autolyse Flour & Water', note: 'Weigh flour + DDT water; rest 45 min for gluten hydration.' },
      { at: mixDough, title: 'Mix Levain & Salt (Bulk Begins)', note: 'Incorporate peak levain & 2% salt; transfer to graduated tub.' },
      { at: fold1, title: 'Coil Fold #1', note: 'Gentle stretch & coil fold; return to proofing chamber.' },
      { at: fold2, title: 'Coil Fold #2', note: 'Build dough tension; check core temp stays near target.' },
      { at: fold3, title: 'Coil Fold #3 (Final Fold)', note: `Let rise undisturbed to ~50% volume (~${(bulkHours).toFixed(1)}h total bulk).` },
      { at: shapeAndBasket, title: 'Shape & Load into Banneton', note: `Dust basket with rice flour, cover, and cold retard (${retardHours}h at 38°F–40°F).` },
      { at: preheatStart, title: 'Preheat Oven & Dutch Oven', note: 'Preheat Lodge Dutch oven at 475°F (245°C) for 45 minutes.' },
      { at: bakeStartMins, title: 'Score & Bake Covered (20 min)', note: 'Score cold dough at 35° angle; load via silicone sling; trap steam.' },
      { at: uncover, title: 'Remove Lid & Bake (25 min)', note: 'Drop oven to 450°F (230°C) until deep mahogany crust & 205°F core.' },
      { at: bakeDone, title: 'Cool on Wire Rack (1+ hour)', note: 'Let crumb set completely before slicing!' }
    ];

    schedTimeline.innerHTML = steps
      .map((st) => {
        const c = formatClock(st.at);
        return `
          <li class="flex items-start gap-3 py-2.5 border-b border-brand-800/80 last:border-0">
            <div class="w-24 shrink-0">
              <span class="text-xs font-extrabold text-brand-400 block">${c.time}</span>
              <span class="text-[10px] uppercase tracking-wider text-stone-400">${c.day}</span>
            </div>
            <div>
              <p class="text-xs sm:text-sm font-bold text-white">${escapeHtml(st.title)}</p>
              <p class="text-xs text-stone-300 mt-0.5">${escapeHtml(st.note)}</p>
            </div>
          </li>
        `;
      })
      .join('');

    lastScheduleText =
      `ProoferGuide Sourdough Schedule (Bake @ ${formatClock(bakeStartMins).time}, Chamber ${fmtTemp(chamberTempF)}, ${retardHours}h Cold Retard)\n` +
      steps.map((st) => {
        const c = formatClock(st.at);
        return `- [${c.day} ${c.time}] ${st.title}: ${st.note}`;
      }).join('\n');
  }

  [schedBakeTime, schedTemp, schedRetard].forEach((el) => {
    if (el) el.addEventListener('change', runSchedulePlanner);
  });

  if (schedCopyBtn) {
    schedCopyBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastScheduleText).then(() => {
          schedCopyBtn.textContent = '✓ Schedule Copied!';
          setTimeout(() => {
            schedCopyBtn.textContent = 'Copy Schedule';
          }, 2200);
        });
      }
    });
  }

  // -------------------------------------------------------------------------
  // 5. Tool 3: Baker's Percentage & Hydration Calculator
  // -------------------------------------------------------------------------
  const hydFlour = document.getElementById('hyd-flour');
  const hydWaterPct = document.getElementById('hyd-water-pct');
  const hydLevainPct = document.getElementById('hyd-levain-pct');
  const hydSaltPct = document.getElementById('hyd-salt-pct');
  const hydLoaves = document.getElementById('hyd-loaves');

  function runHydrationCalc() {
    if (!hydFlour || !hydWaterPct || !hydLevainPct || !hydSaltPct || !hydLoaves) return;
    const loaves = Math.max(1, parseInt(hydLoaves.value, 10) || 1);
    const flourPerLoaf = Math.max(100, parseFloat(hydFlour.value) || 500);
    const waterPct = Math.min(100, Math.max(50, parseFloat(hydWaterPct.value) || 75));
    const levainPct = Math.min(40, Math.max(5, parseFloat(hydLevainPct.value) || 20));
    const saltPct = Math.min(4, Math.max(1, parseFloat(hydSaltPct.value) || 2));

    const totalFlour = Math.round(flourPerLoaf * loaves);
    const totalWater = Math.round((totalFlour * waterPct) / 100);
    const totalLevain = Math.round((totalFlour * levainPct) / 100);
    const totalSalt = Math.round(((totalFlour * saltPct) / 100) * 10) / 10;
    const totalDough = Math.round(totalFlour + totalWater + totalLevain + totalSalt);
    const perLoafWeight = Math.round(totalDough / loaves);

    document.getElementById('hyd-out-flour').textContent = `${totalFlour} g`;
    document.getElementById('hyd-out-water').textContent = `${totalWater} g`;
    document.getElementById('hyd-out-levain').textContent = `${totalLevain} g`;
    document.getElementById('hyd-out-salt').textContent = `${totalSalt} g`;
    document.getElementById('hyd-out-total').textContent = `${totalDough} g`;
    document.getElementById('hyd-out-perloaf').textContent = `${perLoafWeight} g / loaf`;

    let styleNote = 'Balanced Artisan Country Boule (ideal for 9" round or 10" oval banneton).';
    if (waterPct < 68) styleNote = 'Stiff / Beginner-Friendly Dough — holds tight shape easily with minimal sticking.';
    else if (waterPct >= 80) styleNote = 'High-Hydration Open Crumb — use a linen-lined banneton dusted with rice flour and coil folds.';

    let vesselRec = 'Lodge 5-Quart Cast Iron Double Dutch Oven';
    let vesselUrl = 'https://link.amazon/B0gZd8KJ7';
    let basketRec = '9" Round or 10" Oval Banneton (DOYOLLA 2-Pack)';
    if (perLoafWeight >= 1000) {
      vesselRec = 'Lodge 6-Qt Enameled Dutch Oven';
      vesselUrl = 'https://link.amazon/B0jlGB6Te';
      basketRec = '10" Oval Banneton (Saint Germain / Superbaking)';
    }

    document.getElementById('hyd-style-note').innerHTML =
      `<p><strong>Dough Style (${waterPct}% Hydration):</strong> ${escapeHtml(styleNote)}</p>` +
      `<p class="mt-1"><strong>Recommended Gear Sizing:</strong> ${escapeHtml(basketRec)} &bull; <strong>${escapeHtml(vesselRec)}</strong>.</p>`;
    const vesselBtn = document.getElementById('hyd-vessel-btn');
    if (vesselBtn) {
      vesselBtn.href = vesselUrl;
      vesselBtn.textContent = `View ${perLoafWeight >= 1000 ? '6-Qt Enameled' : '5-Qt Double Dutch'} on Amazon →`;
    }
  }

  [hydFlour, hydWaterPct, hydLevainPct, hydSaltPct, hydLoaves].forEach((el) => {
    if (el) el.addEventListener('input', runHydrationCalc);
  });

  // Print buttons
  document.querySelectorAll('.btn-print-page').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  // -------------------------------------------------------------------------
  // 6. Filter, Sort & Unit Switcher Event Listeners
  // -------------------------------------------------------------------------
  document.querySelectorAll('#category-filters button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-filters button').forEach((b) => {
        const isEss = b.getAttribute('data-filter') === 'essentials';
        b.setAttribute('aria-pressed', 'false');
        b.className = isEss
          ? 'filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
          : 'filter-btn px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-white text-stone-700 border-stone-300 hover:bg-stone-50';
      });
      btn.setAttribute('aria-pressed', 'true');
      btn.className = 'filter-btn active px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition bg-brand-900 text-white border-brand-900';
      currentCategory = btn.getAttribute('data-filter') || 'all';
      renderViews();
    });
  });

  function setUnit(unit, shouldConvertInputs = true) {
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
    if (shouldConvertInputs) convertCalculatorInputs(unit);
    renderViews();
    runCalculator();
    runSchedulePlanner();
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
  applyUrlParams();
  renderViews();
  runCalculator();
  runSchedulePlanner();
  runHydrationCalc();
})();
