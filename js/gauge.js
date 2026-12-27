/* ==========================================================================
   COMPASS ABACUS — Animated Central Pressure Gauge
   ========================================================================== */

window.PressureGauge = (function () {
  let pressure = 0; // 0 to 100
  let wrapEl = null;
  let needleEl = null;
  let statusEl = null;
  let barFillEl = null;

  function render() {
    if (!wrapEl) return;
    wrapEl.innerHTML =
      '<svg class="gauge-svg" viewBox="0 0 220 135" role="img" aria-label="Pressure Gauge">' +
      '<defs>' +
      '<linearGradient id="gBrass" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#f4dc85"/>' +
      '<stop offset="100%" stop-color="#8b6516"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M 24 112 A 86 86 0 0 1 196 112" fill="none" stroke="#132946" stroke-width="20" stroke-linecap="round"/>' +
      '<!-- Safe zone (0-40%) -->' +
      '<path d="M 24 112 A 86 86 0 0 1 83 30" fill="none" stroke="#2fbf71" stroke-width="14" stroke-linecap="round"/>' +
      '<!-- Warning zone (40-75%) -->' +
      '<path d="M 88 28 A 86 86 0 0 1 168 48" fill="none" stroke="#f0a500" stroke-width="14" stroke-linecap="round"/>' +
      '<!-- Danger zone (75-100%) -->' +
      '<path d="M 172 52 A 86 86 0 0 1 196 112" fill="none" stroke="#e05252" stroke-width="14" stroke-linecap="round"/>' +
      '<!-- Needle -->' +
      '<g id="gauge-needle" class="gauge-needle" transform="rotate(-90)">' +
      '<polygon points="106,112 110,32 114,112" fill="#f5ecd7"/>' +
      '</g>' +
      '<circle cx="110" cy="112" r="11" fill="url(#gBrass)" stroke="#071426" stroke-width="2"/>' +
      '<text x="34" y="130" font-size="10" fill="#7ef0b0" font-weight="bold">SAFE</text>' +
      '<text x="90" y="18" font-size="10" fill="#ffd166" font-weight="bold">WARN</text>' +
      '<text x="160" y="130" font-size="10" fill="#ff9c9c" font-weight="bold">DANGER</text>' +
      '</svg>';

    needleEl = document.getElementById("gauge-needle");
    updateUI();
  }

  function init() {
    wrapEl = document.getElementById("pressure-gauge-wrap");
    statusEl = document.getElementById("gauge-status");
    barFillEl = document.getElementById("gauge-bar-fill");
    render();
  }

  function getZone() {
    if (pressure >= 75) return "danger";
    if (pressure >= 40) return "warning";
    return "safe";
  }

  function updateUI() {
    const clamped = Math.max(0, Math.min(100, pressure));
    const angle = -90 + (clamped / 100) * 180;
    const zone = getZone();

    if (needleEl) {
      needleEl.style.transform = "rotate(" + angle.toFixed(1) + "deg)";
    }

    if (statusEl) {
      statusEl.className = "gauge-status " + zone;
      const label = zone === "safe" ? "Safe" : zone === "warning" ? "Warning" : "Danger";
      statusEl.textContent = label + " (" + Math.round(clamped) + "%)";
    }

    if (barFillEl) {
      barFillEl.style.width = clamped + "%";
      barFillEl.style.backgroundColor =
        zone === "safe" ? "#2fbf71" : zone === "warning" ? "#f0a500" : "#e05252";
    }
  }

  function triggerShake() {
    if (!wrapEl) return;
    wrapEl.classList.remove("shake");
    void wrapEl.offsetWidth;
    wrapEl.classList.add("shake");
  }

  function set(value) {
    pressure = Math.max(0, Math.min(100, value));
    updateUI();
    return pressure;
  }

  function add(delta) {
    pressure = Math.max(0, Math.min(100, pressure + delta));
    updateUI();
    if (delta > 0) triggerShake();
    return pressure;
  }

  function reset() {
    return set(0);
  }

  function get() {
    return pressure;
  }

  return {
    init,
    set,
    add,
    reset,
    get,
    getZone
  };
})();
