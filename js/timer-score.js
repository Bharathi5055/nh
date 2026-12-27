/* ==========================================================================
   COMPASS ABACUS — Countdown Timer & Scoring System
   ========================================================================== */

window.TimerScore = (function () {
  let intervalId = null;
  let remainingSec = 120;
  let totalTimeSec = 120;
  let isPaused = false;
  let score = 0;
  let mistakes = 0;
  let onTickCb = null;
  let onExpireCb = null;

  function formatTime(sec) {
    const safe = Math.max(0, Math.floor(sec));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function start(seconds, onTick, onExpire) {
    stop();
    totalTimeSec = Math.max(10, Math.round(seconds || 120));
    remainingSec = totalTimeSec;
    isPaused = false;
    onTickCb = onTick;
    onExpireCb = onExpire;

    if (typeof onTickCb === "function") onTickCb(remainingSec, formatTime(remainingSec));

    intervalId = setInterval(function () {
      if (isPaused) return;
      remainingSec -= 1;
      if (typeof onTickCb === "function") onTickCb(remainingSec, formatTime(remainingSec));
      if (remainingSec <= 0) {
        stop();
        if (typeof onExpireCb === "function") onExpireCb();
      }
    }, 1000);
  }

  function pause() {
    isPaused = true;
  }

  function resume() {
    isPaused = false;
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    isPaused = false;
  }

  function resetScore() {
    score = 0;
    mistakes = 0;
  }

  function addChallengePoints(usedHint) {
    const base = 150;
    const speedBonus = Math.min(100, Math.round(remainingSec * 0.8));
    const hintPenalty = usedHint ? 25 : 0;
    const earned = Math.max(50, base + speedBonus - hintPenalty);
    score += earned;
    return earned;
  }

  function applyMistakePenalty() {
    mistakes += 1;
    score = Math.max(0, score - 25);
    return score;
  }

  function getTimeBonus() {
    return Math.round(remainingSec * 2);
  }

  function calculateStars() {
    if (mistakes === 0 && remainingSec >= totalTimeSec * 0.35) return 3;
    if (mistakes <= 2 && remainingSec >= 10) return 2;
    return 1;
  }

  function getState() {
    return {
      remainingSec,
      totalTimeSec,
      score,
      mistakes,
      isPaused,
      formattedTime: formatTime(remainingSec)
    };
  }

  return {
    start,
    pause,
    resume,
    stop,
    resetScore,
    addChallengePoints,
    applyMistakePenalty,
    getTimeBonus,
    calculateStars,
    formatTime,
    getState
  };
})();
