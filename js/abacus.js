/* ==========================================================================
   COMPASS ABACUS — Interactive Multi-Rod Abacus Component
   ========================================================================== */

window.AbacusWidget = (function () {
  const BEADS_PER_ROD = 10;
  const ROWS = [
    { key: "thousands", name: "Thousands", mult: 1000 },
    { key: "hundreds", name: "Hundreds", mult: 100 },
    { key: "tens", name: "Tens", mult: 10 },
    { key: "ones", name: "Ones", mult: 1 }
  ];

  let containerEl = null;
  let counts = { thousands: 0, hundreds: 0, tens: 0, ones: 0 };
  let onChangeCallback = null;
  let tracks = {};
  let beadsMap = {};
  let countEls = {};
  let rowEls = {};

  function getBeadSize() {
    const sample = containerEl ? containerEl.querySelector(".bead") : null;
    if (sample) {
      return sample.getBoundingClientRect().width || 34;
    }
    return window.innerWidth <= 440 ? 21 : window.innerWidth <= 720 ? 26 : 34;
  }

  function getSpacing(trackWidth, beadWidth) {
    const gap = trackWidth < 280 ? 2 : 4;
    const minLeft = 2;
    const maxRight = Math.max(minLeft, trackWidth - beadWidth - 2);
    const totalBeadSpace = BEADS_PER_ROD * beadWidth + (BEADS_PER_ROD - 1) * gap;
    const slack = Math.max(beadWidth, maxRight - minLeft - totalBeadSpace + beadWidth);
    return { gap, minLeft, maxRight, step: beadWidth + gap, slack };
  }

  function layoutRow(rowKey, silent) {
    const track = tracks[rowKey];
    const rowBeads = beadsMap[rowKey];
    if (!track || !rowBeads) return;

    const trackWidth = track.clientWidth || 320;
    const beadWidth = getBeadSize();
    const { gap, minLeft, maxRight } = getSpacing(trackWidth, beadWidth);
    const activeCount = Math.max(0, Math.min(BEADS_PER_ROD, counts[rowKey] || 0));
    const inactiveCount = BEADS_PER_ROD - activeCount;

    rowBeads.forEach(function (bead, idx) {
      let x;
      if (idx < inactiveCount) {
        // Uncounted beads parked on the LEFT
        x = minLeft + idx * (beadWidth + gap);
        bead.classList.remove("active");
      } else {
        // Counted beads pushed to the RIGHT
        const offsetFromRight = BEADS_PER_ROD - 1 - idx;
        x = maxRight - offsetFromRight * (beadWidth + gap);
        bead.classList.add("active");
      }
      bead.style.left = Math.max(minLeft, Math.min(maxRight, x)) + "px";
    });

    const el = countEls[rowKey];
    const rowDef = ROWS.find(function (r) { return r.key === rowKey; });
    if (el && rowDef) {
      el.digit.textContent = String(activeCount);
      el.contrib.textContent = String(activeCount * rowDef.mult);
    }

    if (!silent && typeof onChangeCallback === "function") {
      onChangeCallback(getValue(), Object.assign({}, counts));
    }
  }

  function setRowCount(rowKey, value, playSound) {
    const clamped = Math.max(0, Math.min(BEADS_PER_ROD, Math.round(value)));
    const changed = counts[rowKey] !== clamped;
    counts[rowKey] = clamped;
    layoutRow(rowKey, !changed);

    if (changed && playSound !== false && window.AudioEngine) {
      const idx = ROWS.findIndex(function (r) { return r.key === rowKey; });
      window.AudioEngine.playBeadClack(3 - idx);
    }
  }

  function build() {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    tracks = {};
    beadsMap = {};
    countEls = {};
    rowEls = {};

    ROWS.forEach(function (row) {
      const rowEl = document.createElement("div");
      rowEl.className = "abacus-row";
      rowEl.dataset.row = row.key;

      const labelEl = document.createElement("div");
      labelEl.className = "rod-label";
      labelEl.innerHTML =
        '<span class="place-name">' + row.name + '</span>' +
        '<span class="place-mult">×' + row.mult + '</span>';

      const trackEl = document.createElement("div");
      trackEl.className = "rod-track";
      trackEl.dataset.row = row.key;

      const rodBar = document.createElement("div");
      rodBar.className = "rod-bar";
      trackEl.appendChild(rodBar);

      const divider = document.createElement("div");
      divider.className = "rod-divider";
      trackEl.appendChild(divider);

      const rowBeads = [];
      for (let i = 0; i < BEADS_PER_ROD; i++) {
        const bead = document.createElement("div");
        // Group 5-and-5 in teal and cream for instant subitizing
        bead.className = "bead " + (i < 5 ? "bead-teal" : "bead-cream");
        bead.dataset.row = row.key;
        bead.dataset.index = String(i);
        bead.setAttribute("role", "button");
        bead.setAttribute("tabindex", "0");
        bead.setAttribute("aria-label", row.name + " bead " + (i + 1));

        bead.addEventListener("click", function () {
          const inactiveCount = BEADS_PER_ROD - counts[row.key];
          if (i < inactiveCount) {
            // Clicking an uncounted bead pushes it and all to its right to the RIGHT
            setRowCount(row.key, BEADS_PER_ROD - i, true);
          } else {
            // Clicking a counted bead pushes it and all to its left back to the LEFT
            setRowCount(row.key, BEADS_PER_ROD - 1 - i, true);
          }
        });

        trackEl.appendChild(bead);
        rowBeads.push(bead);
      }

      const countBox = document.createElement("div");
      countBox.className = "rod-count";
      const digitEl = document.createElement("span");
      digitEl.className = "digit";
      digitEl.textContent = "0";
      const contribEl = document.createElement("span");
      contribEl.className = "contrib";
      contribEl.textContent = "0";
      countBox.appendChild(digitEl);
      countBox.appendChild(contribEl);

      rowEl.appendChild(labelEl);
      rowEl.appendChild(trackEl);
      rowEl.appendChild(countBox);
      containerEl.appendChild(rowEl);

      rowEls[row.key] = rowEl;
      tracks[row.key] = trackEl;
      beadsMap[row.key] = rowBeads;
      countEls[row.key] = { digit: digitEl, contrib: contribEl };
    });

    layoutAll(true);
  }

  function layoutAll(silent) {
    ROWS.forEach(function (row) {
      layoutRow(row.key, true);
    });
    if (!silent && typeof onChangeCallback === "function") {
      onChangeCallback(getValue(), Object.assign({}, counts));
    }
  }

  function init(container, callback) {
    containerEl = container;
    onChangeCallback = callback;
    build();
    window.addEventListener("resize", function () {
      layoutAll(true);
    });
  }

  function setValue(val, silent) {
    counts = window.MathEngine.valueToBeads(val);
    layoutAll(Boolean(silent));
  }

  function getValue() {
    return window.MathEngine.beadsToValue(counts);
  }

  function getCounts() {
    return Object.assign({}, counts);
  }

  function regroup() {
    const normalized = window.MathEngine.normalizeCounts(counts);
    counts = normalized;
    layoutAll(false);
    if (window.AudioEngine) window.AudioEngine.playBeadClack(2);
  }

  function setRowHighlight(rowKey, highlightClass) {
    Object.keys(rowEls).forEach(function (k) {
      if (!highlightClass || k === rowKey) {
        rowEls[k].classList.remove("highlight-carry", "highlight-borrow");
      }
    });
    if (rowKey && highlightClass && rowEls[rowKey]) {
      rowEls[rowKey].classList.add(highlightClass);
    }
  }

  function clearHighlights() {
    Object.keys(rowEls).forEach(function (k) {
      rowEls[k].classList.remove("highlight-carry", "highlight-borrow");
    });
  }

  return {
    init,
    setValue,
    getValue,
    getCounts,
    regroup,
    setRowCount,
    setRowHighlight,
    clearHighlights,
    layoutAll,
    _internal: {
      BEADS_PER_ROD,
      getTracks: function () { return tracks; },
      getBeadsMap: function () { return beadsMap; },
      getBeadSize,
      getSpacing,
      getCounts: function () { return counts; },
      layoutRow
    }
  };
})();
