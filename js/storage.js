/* ==========================================================================
   COMPASS ABACUS — Persistent Local Storage Manager
   ========================================================================== */

window.StorageManager = (function () {
  const STORAGE_KEY = "compass_abacus_save_v1";

  function createDefaultState() {
    return {
      unlockedLevel: 1,
      levelStars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      levelBestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      settings: {
        muted: false,
        volume: 0.7,
        ambience: true,
        autoCheck: false
      }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();
      return {
        unlockedLevel: Number(parsed.unlockedLevel) >= 1 ? Number(parsed.unlockedLevel) : 1,
        levelStars: Object.assign({}, defaults.levelStars, parsed.levelStars || {}),
        levelBestScores: Object.assign({}, defaults.levelBestScores, parsed.levelBestScores || {}),
        settings: Object.assign({}, defaults.settings, parsed.settings || {})
      };
    } catch (err) {
      return createDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota / privacy mode errors gracefully
    }
  }

  function recordLevelComplete(levelId, stars, score) {
    const state = load();
    const prevStars = Number(state.levelStars[levelId] || 0);
    const prevBest = Number(state.levelBestScores[levelId] || 0);

    state.levelStars[levelId] = Math.max(prevStars, stars);
    state.levelBestScores[levelId] = Math.max(prevBest, score);

    if (levelId < 5 && state.unlockedLevel < levelId + 1) {
      state.unlockedLevel = levelId + 1;
    }

    save(state);
    return state;
  }

  function updateSettings(partial) {
    const state = load();
    state.settings = Object.assign({}, state.settings, partial);
    save(state);
    return state.settings;
  }

  function resetAll() {
    const fresh = createDefaultState();
    save(fresh);
    return fresh;
  }

  return {
    load,
    save,
    recordLevelComplete,
    updateSettings,
    resetAll
  };
})();
