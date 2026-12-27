/* ==========================================================================
   COMPASS ABACUS — Mathematical Calculation & Validation Engine
   ========================================================================== */

window.MathEngine = (function () {
  const PLACE_VALUES = [
    { key: "thousands", label: "Thousands", multiplier: 1000 },
    { key: "hundreds", label: "Hundreds", multiplier: 100 },
    { key: "tens", label: "Tens", multiplier: 10 },
    { key: "ones", label: "Ones", multiplier: 1 }
  ];

  function beadsToValue(counts) {
    return (
      (Number(counts.thousands) || 0) * 1000 +
      (Number(counts.hundreds) || 0) * 100 +
      (Number(counts.tens) || 0) * 10 +
      (Number(counts.ones) || 0)
    );
  }

  function valueToBeads(value) {
    const safe = Math.max(0, Math.min(9999, Math.round(Number(value) || 0)));
    return {
      thousands: Math.floor(safe / 1000) % 10,
      hundreds: Math.floor(safe / 100) % 10,
      tens: Math.floor(safe / 10) % 10,
      ones: safe % 10
    };
  }

  function normalizeCounts(counts) {
    return valueToBeads(beadsToValue(counts));
  }

  function needsCarryOrBorrow(counts) {
    return Object.keys(counts).some(function (k) {
      return Number(counts[k]) >= 10;
    });
  }

  function formatBreakdown(counts) {
    const th = (Number(counts.thousands) || 0) * 1000;
    const h = (Number(counts.hundreds) || 0) * 100;
    const t = (Number(counts.tens) || 0) * 10;
    const o = Number(counts.ones) || 0;
    return {
      text: th + " + " + h + " + " + t + " + " + o,
      total: th + h + t + o
    };
  }

  function evaluateChallenge(currentValue, targetValue) {
    const diff = currentValue - targetValue;
    return {
      isCorrect: diff === 0,
      difference: diff,
      direction: diff < 0 ? "low" : diff > 0 ? "high" : "exact"
    };
  }

  function normalizeHeading(value) {
    const mod = ((Math.round(value) % 360) + 360) % 360;
    return mod;
  }

  function getCardinalDirection(deg) {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index = Math.round(normalizeHeading(deg) / 45) % 8;
    return dirs[index];
  }

  function analyzeOperation(start, target) {
    const startBeads = valueToBeads(start);
    const targetBeads = valueToBeads(target);
    const isAddition = target > start;
    const isSubtraction = target < start;
    const carryRequired = isAddition && targetBeads.ones < startBeads.ones;
    const borrowRequired = isSubtraction && targetBeads.ones > startBeads.ones;
    return {
      isAddition: isAddition,
      isSubtraction: isSubtraction,
      carryRequired: carryRequired,
      borrowRequired: borrowRequired
    };
  }

  return {
    PLACE_VALUES,
    beadsToValue,
    valueToBeads,
    normalizeCounts,
    needsCarryOrBorrow,
    formatBreakdown,
    evaluateChallenge,
    normalizeHeading,
    getCardinalDirection,
    analyzeOperation
  };
})();
