/* ==========================================================================
   COMPASS ABACUS — Animated SVG Nautical Compass Widget
   ========================================================================== */

window.CompassWidget = (function () {
  function buildSvg(needleId) {
    return (
      '<svg viewBox="0 0 220 220" role="img" aria-label="Nautical Compass">' +
      '<defs>' +
      '<radialGradient id="cDial_' + needleId + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#fbf5e6"/>' +
      '<stop offset="76%" stop-color="#e5d3ad"/>' +
      '<stop offset="100%" stop-color="#bfa370"/>' +
      '</radialGradient>' +
      '<linearGradient id="cRim_' + needleId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#f6df87"/>' +
      '<stop offset="50%" stop-color="#c99b2e"/>' +
      '<stop offset="100%" stop-color="#7c5712"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<circle cx="110" cy="110" r="105" fill="url(#cRim_' + needleId + ')"/>' +
      '<circle cx="110" cy="110" r="94" fill="#0b1f3a"/>' +
      '<circle cx="110" cy="110" r="87" fill="url(#cDial_' + needleId + ')"/>' +
      '<circle cx="110" cy="110" r="72" fill="none" stroke="#1e7f8c" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<text x="110" y="37" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#0b1f3a">N</text>' +
      '<text x="110" y="191" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#0b1f3a">S</text>' +
      '<text x="187" y="115" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#0b1f3a">E</text>' +
      '<text x="33" y="115" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#0b1f3a">W</text>' +
      '<g id="' + needleId + '_target_marker" transform="rotate(0 110 110)" opacity="0">' +
      '<polygon points="110,28 116,40 104,40" fill="#2fbf71"/>' +
      '</g>' +
      '<g id="' + needleId + '" transform="rotate(0 110 110)" style="transition: transform 0.55s cubic-bezier(0.22,1.15,0.36,1);">' +
      '<polygon points="110,36 119,110 110,101 101,110" fill="#d94444"/>' +
      '<polygon points="110,184 119,110 110,119 101,110" fill="#122d52"/>' +
      '<circle cx="110" cy="110" r="8" fill="url(#cRim_' + needleId + ')" stroke="#0b1f3a" stroke-width="2"/>' +
      '</g>' +
      '</svg>'
    );
  }

  let homeTimer = null;

  function mountHome(containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = buildSvg("home-needle");
    const needle = document.getElementById("home-needle");
    let angle = -22;
    if (needle) needle.setAttribute("transform", "rotate(" + angle + " 110 110)");
    if (homeTimer) clearInterval(homeTimer);
    homeTimer = setInterval(function () {
      const el = document.getElementById("home-needle");
      if (!el) return;
      angle += (Math.random() - 0.5) * 34;
      if (angle > 48) angle = 42;
      if (angle < -48) angle = -42;
      el.setAttribute("transform", "rotate(" + angle.toFixed(1) + " 110 110)");
    }, 2200);
  }

  function mountNav(containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = buildSvg("nav-needle");
  }

  function updateNav(currentDeg, targetDeg, showTarget) {
    const needle = document.getElementById("nav-needle");
    const marker = document.getElementById("nav-needle_target_marker");
    if (needle) {
      const norm = window.MathEngine ? window.MathEngine.normalizeHeading(currentDeg) : currentDeg % 360;
      needle.setAttribute("transform", "rotate(" + norm + " 110 110)");
    }
    if (marker) {
      const normT = window.MathEngine ? window.MathEngine.normalizeHeading(targetDeg) : targetDeg % 360;
      marker.setAttribute("transform", "rotate(" + normT + " 110 110)");
      marker.setAttribute("opacity", showTarget ? "1" : "0");
    }
  }

  return {
    mountHome,
    mountNav,
    updateNav
  };
})();
