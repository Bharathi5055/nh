/* ==========================================================================
   COMPASS ABACUS — Main Game Controller
   ========================================================================== */

(function () {
  const UI = window.UIController;
  const Storage = window.StorageManager;
  const Audio = window.AudioEngine;
  const MathEng = window.MathEngine;
  const Abacus = window.AbacusWidget;
  const Gauge = window.PressureGauge;
  const Compass = window.CompassWidget;
  const Timer = window.TimerScore;

  let saveData = Storage.load();
  let currentLevel = null;
  let challengeIndex = 0;
  let usedHint = false;
  let isTransitioning = false;
  let transitionTimer = null;
  let isPaused = false;
  let gameActive = false;

  function clearPendingTransition() {
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    isTransitioning = false;
  }

  function getCurrentChallenge() {
    if (!currentLevel) return null;
    return currentLevel.challenges[challengeIndex] || null;
  }

  function applyGuideHighlights(challenge) {
    Abacus.clearHighlights();
    if (!challenge) return;

    const analysis = MathEng.analyzeOperation(challenge.startValue, challenge.targetValue);

    if (challenge.guideMode === "intro") {
      if (challenge.targetValue < 10) {
        Abacus.setRowHighlight("ones", "highlight-borrow");
        UI.setFeedback("Tutorial: Slide " + challenge.targetValue + " beads right on the Ones rod (×1).", "info");
      } else {
        Abacus.setRowHighlight("tens", "highlight-borrow");
        UI.setFeedback("Tutorial: Use both Tens (×10) and Ones (×1) rods to match " + challenge.targetValue + ".", "info");
      }
    } else if (challenge.guideMode === "addition") {
      if (analysis.carryRequired) {
        Abacus.setRowHighlight("ones", "highlight-carry");
        UI.setFeedback("Addition Carry: Ones cross 10! Carry 1 bead into Tens after adding.", "info");
      } else {
        UI.setFeedback("Addition: Slide extra beads right to add onto " + challenge.startValue + ".", "info");
      }
    } else if (challenge.guideMode === "subtraction") {
      if (analysis.borrowRequired) {
        Abacus.setRowHighlight("tens", "highlight-borrow");
        UI.setFeedback("Borrowing Tip: Borrow 1 Ten into 10 Ones before subtracting the Ones column.", "info");
      } else {
        UI.setFeedback("Subtraction: Slide beads back left to subtract from " + challenge.startValue + ".", "info");
      }
    } else if (challenge.guideMode === "navigation") {
      Abacus.setRowHighlight("hundreds", "highlight-borrow");
      UI.setFeedback("Navigation Lock: Align the abacus and compass needle to the target bearing.", "info");
    } else if (challenge.guideMode === "master") {
      Abacus.setRowHighlight("thousands", "highlight-carry");
      UI.setFeedback("Master Passage: Combine all four brass rods to lock the final flagship coordinates!", "info");
    }
  }

  function syncNavigationCompass(currentVal) {
    const card = document.getElementById("nav-compass-card");
    const challenge = getCurrentChallenge();
    if (!card || !currentLevel || !challenge) return;

    const show = Boolean(currentLevel.showCompass);
    card.classList.toggle("hidden", !show);
    if (!show) return;

    const startDeg = MathEng.normalizeHeading(challenge.startValue);
    const curDeg = MathEng.normalizeHeading(currentVal);
    const targetDeg = MathEng.normalizeHeading(challenge.targetValue);

    Compass.updateNav(curDeg, targetDeg, true);
    const startEl = document.getElementById("compass-start-deg");
    const curEl = document.getElementById("compass-current-deg");
    const targetEl = document.getElementById("compass-target-deg");
    if (startEl) startEl.textContent = startDeg + "° " + MathEng.getCardinalDirection(startDeg);
    if (curEl) curEl.textContent = curDeg + "° " + MathEng.getCardinalDirection(curDeg);
    if (targetEl) targetEl.textContent = targetDeg + "° " + MathEng.getCardinalDirection(targetDeg);
  }

  function updateBreakdown(value, counts) {
    const inlineEl = document.getElementById("abacus-total-inline");
    const sumEl = document.getElementById("place-sum-breakdown");
    const carryBtn = document.getElementById("btn-carry-helper");

    if (inlineEl) inlineEl.textContent = String(value);
    if (sumEl) {
      const b = MathEng.formatBreakdown(counts);
      sumEl.innerHTML = b.text + " = <strong>" + b.total + "</strong>";
    }
    if (carryBtn) {
      carryBtn.classList.toggle("hidden", !MathEng.needsCarryOrBorrow(counts));
    }
    syncNavigationCompass(value);
  }

  function handleAbacusChange(value, counts) {
    updateBreakdown(value, counts);
    const challenge = getCurrentChallenge();
    if (!challenge || !gameActive || isPaused || isTransitioning) return;

    if (saveData.settings.autoCheck && value === challenge.targetValue) {
      submitAnswer();
    }
  }

  function loadChallenge() {
    const challenge = getCurrentChallenge();
    if (!challenge || !currentLevel) return;

    usedHint = false;
    isTransitioning = false;

    const tagEl = document.getElementById("challenge-tag");
    const diffEl = document.getElementById("challenge-difficulty");
    const titleEl = document.getElementById("challenge-title");
    const storyEl = document.getElementById("challenge-story");
    const eqEl = document.getElementById("challenge-equation");
    const hintEl = document.getElementById("challenge-hint");

    if (tagEl) tagEl.textContent = "Level " + currentLevel.id + " • Challenge " + (challengeIndex + 1) + " of " + currentLevel.challenges.length;
    if (diffEl) {
      diffEl.textContent = currentLevel.difficulty;
      diffEl.className = "badge " + currentLevel.badgeClass;
    }
    if (titleEl) titleEl.textContent = challenge.title;
    if (storyEl) storyEl.textContent = challenge.story;
    if (eqEl) eqEl.textContent = challenge.equation;
    if (hintEl) {
      hintEl.textContent = "Hint: " + challenge.hint;
      hintEl.classList.add("hidden");
    }

    Abacus.setValue(challenge.startValue, true);
    updateBreakdown(Abacus.getValue(), Abacus.getCounts());
    applyGuideHighlights(challenge);

    UI.updateHUD({
      levelText: currentLevel.id + "/5",
      challengeText: (challengeIndex + 1) + "/" + currentLevel.challenges.length,
      score: Timer.getState().score
    });
  }

  function startLevel(levelId) {
    const found = window.GAME_LEVELS.find(function (l) { return l.id === levelId; });
    if (!found) return;

    Audio.startAmbience();
    clearPendingTransition();
    currentLevel = found;
    challengeIndex = 0;
    isPaused = false;
    gameActive = true;

    Timer.resetScore();
    Gauge.reset();
    UI.hideAllModals();
    UI.showScreen("game");
    Abacus.layoutAll(true);
    loadChallenge();

    Timer.start(
      currentLevel.timeLimit,
      function (sec, text) {
        UI.updateHUD({ timeText: text, remainingSec: sec });
      },
      function () {
        handleGameOver("Time expired! The tide slipped away before your course was locked.");
      }
    );
  }

  function handleLevelVictory() {
    gameActive = false;
    Timer.stop();

    const tState = Timer.getState();
    const bonus = Timer.getTimeBonus();
    const finalScore = tState.score + bonus;
    const stars = Timer.calculateStars();

    saveData = Storage.recordLevelComplete(currentLevel.id, stars, finalScore);
    Audio.playVictory();
    UI.launchConfetti();

    document.getElementById("victory-heading").textContent =
      currentLevel.id === 5 ? "🏆 Master Navigator!" : "🏆 Level " + currentLevel.id + " Complete!";
    document.getElementById("victory-sub").textContent =
      currentLevel.id === 5
        ? "You conquered all 5 voyages and brought the flagship home!"
        : "Chart verified! Level " + (currentLevel.id + 1) + " is now unlocked.";
    document.getElementById("victory-stars").innerHTML = UI.renderStars(stars);
    document.getElementById("vic-score").textContent = String(finalScore);
    document.getElementById("vic-bonus").textContent = "+" + bonus;
    document.getElementById("vic-mistakes").textContent = String(tState.mistakes);

    const nextBtn = document.getElementById("btn-vic-next");
    if (nextBtn) {
      nextBtn.style.display = currentLevel.id < 5 ? "inline-flex" : "none";
    }

    UI.toggleModal("modal-victory", true);
  }

  function handleGameOver(reason) {
    gameActive = false;
    Timer.stop();
    Audio.playAlarm();
    const sub = document.getElementById("gameover-sub");
    if (sub) sub.textContent = reason;
    UI.toggleModal("modal-gameover", true);
  }

  function submitAnswer() {
    const challenge = getCurrentChallenge();
    if (!challenge || !gameActive || isPaused || isTransitioning) return;

    const currentVal = Abacus.getValue();
    const evalRes = MathEng.evaluateChallenge(currentVal, challenge.targetValue);

    if (evalRes.isCorrect) {
      isTransitioning = true;
      const earned = Timer.addChallengePoints(usedHint);
      Gauge.add(-12);
      Audio.playCorrect();
      UI.setFeedback("Course locked! +" + earned + " pts (" + currentVal + " is exact).", "success");
      UI.showToast("Exact match! +" + earned + " pts", "success");
      UI.updateHUD({ score: Timer.getState().score });

      transitionTimer = setTimeout(function () {
        transitionTimer = null;
        if (!gameActive) return;
        if (challengeIndex + 1 < currentLevel.challenges.length) {
          challengeIndex += 1;
          loadChallenge();
        } else {
          handleLevelVictory();
        }
      }, 900);
    } else {
      Timer.applyMistakePenalty();
      const newPressure = Gauge.add(28);
      Audio.playWrong();
      UI.updateHUD({ score: Timer.getState().score });

      const dirHint = evalRes.direction === "low" ? "too low" : "too high";
      UI.setFeedback("Off course (" + currentVal + " is " + dirHint + ")! Pressure rising.", "error");
      UI.showToast("Mistake! −25 pts • Pressure +28%", "error");

      if (newPressure >= 100) {
        handleGameOver("The hull pressure gauge reached 100%! Try steadying your calculations.");
      }
    }
  }

  function pauseGame() {
    if (!gameActive || isPaused) return;
    isPaused = true;
    Timer.pause();
    UI.toggleModal("modal-pause", true);
  }

  function resumeGame() {
    if (!gameActive || !isPaused) return;
    isPaused = false;
    Timer.resume();
    UI.toggleModal("modal-pause", false);
  }

  function leaveGameTo(screenName) {
    clearPendingTransition();
    gameActive = false;
    isPaused = false;
    Timer.stop();
    UI.hideAllModals();
    if (screenName === "levels") {
      UI.renderLevels(saveData, startLevel);
    }
    UI.showScreen(screenName);
  }

  // Expose minimal API for iterative enhancement & debugging
  window.CompassApp = {
    startLevel,
    submitAnswer,
    pauseGame,
    resumeGame,
    leaveGameTo,
    getState: function () {
      return {
        currentLevel: currentLevel ? currentLevel.id : null,
        challengeIndex,
        gameActive,
        isPaused,
        saveData
      };
    },
    _hooks: {
      applyGuideHighlights,
      updateBreakdown,
      handleAbacusChange,
      loadChallenge,
      syncSettingsUI: null
    }
  };

  function bindClick(id, handler) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", function () {
      Audio.startAmbience();
      Audio.playClick();
      handler();
    });
  }

  function bindNavigationEvents() {
    // Home Screen
    bindClick("btn-play", function () {
      UI.renderLevels(saveData, startLevel);
      UI.showScreen("levels");
    });
    bindClick("btn-instructions", function () { UI.showScreen("instructions"); });

    // Instructions Screen
    bindClick("btn-inst-home", function () { UI.showScreen("home"); });
    bindClick("btn-inst-play", function () {
      UI.renderLevels(saveData, startLevel);
      UI.showScreen("levels");
    });
    bindClick("btn-inst-start", function () {
      UI.renderLevels(saveData, startLevel);
      UI.showScreen("levels");
    });

    // Level Selection Screen
    bindClick("btn-levels-inst", function () { UI.showScreen("instructions"); });
    bindClick("btn-levels-home", function () { UI.showScreen("home"); });

    // Gameplay Topbar & Controls
    bindClick("btn-game-back", function () { leaveGameTo("levels"); });
    bindClick("btn-game-home", function () { leaveGameTo("home"); });
    bindClick("btn-pause", pauseGame);
    bindClick("btn-resume", resumeGame);
    bindClick("btn-pause-restart", function () { if (currentLevel) startLevel(currentLevel.id); });
    bindClick("btn-pause-levels", function () { leaveGameTo("levels"); });
    bindClick("btn-pause-home", function () { leaveGameTo("home"); });

    // Gameplay Actions
    bindClick("btn-check-answer", submitAnswer);
    bindClick("btn-reset-abacus", function () {
      const challenge = getCurrentChallenge();
      if (!challenge) return;
      Abacus.setValue(challenge.startValue, false);
      UI.showToast("Beads reset to starting value (" + challenge.startValue + ").");
    });
    bindClick("btn-hint", function () {
      const hintEl = document.getElementById("challenge-hint");
      if (!hintEl) return;
      usedHint = true;
      hintEl.classList.remove("hidden");
      UI.showToast("Hint revealed (−25 pts bonus penalty).");
    });
    bindClick("btn-restart-level", function () {
      if (currentLevel) startLevel(currentLevel.id);
    });
    bindClick("btn-carry-helper", function () {
      Abacus.regroup();
      UI.showToast("Regrouped 10 beads into the next higher rod!");
    });

    // Victory Modal
    bindClick("btn-vic-next", function () {
      if (currentLevel && currentLevel.id < 5) startLevel(currentLevel.id + 1);
    });
    bindClick("btn-vic-replay", function () {
      if (currentLevel) startLevel(currentLevel.id);
    });
    bindClick("btn-vic-levels", function () { leaveGameTo("levels"); });
    bindClick("btn-vic-home", function () { leaveGameTo("home"); });

    // Game Over Modal
    bindClick("btn-go-retry", function () {
      if (currentLevel) startLevel(currentLevel.id);
    });
    bindClick("btn-go-levels", function () { leaveGameTo("levels"); });
    bindClick("btn-go-home", function () { leaveGameTo("home"); });

    // Keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      if (!gameActive) return;
      if (e.key === "Escape") {
        if (isPaused) resumeGame();
        else pauseGame();
      } else if (e.key === "Enter" && !isPaused && e.target.tagName !== "BUTTON") {
        submitAnswer();
      }
    });
  }

  function toggleMute() {
    saveData.settings = Storage.updateSettings({ muted: !saveData.settings.muted });
    Audio.applySettings(saveData.settings);
    UI.updateSoundButtons(saveData.settings.muted);
    syncSettingsUI();
    UI.showToast(saveData.settings.muted ? "Audio muted." : "Audio unmuted.");
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {
          UI.showToast("Fullscreen is unavailable in this browser view.");
        });
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function syncSettingsUI() {
    const mutedEl = document.getElementById("setting-muted");
    const volEl = document.getElementById("setting-volume");
    const ambEl = document.getElementById("setting-ambience");
    const autoEl = document.getElementById("setting-autocheck");
    if (mutedEl) mutedEl.checked = Boolean(saveData.settings.muted);
    if (volEl) volEl.value = String(Math.round((saveData.settings.volume || 0) * 100));
    if (ambEl) ambEl.checked = saveData.settings.ambience !== false;
    if (autoEl) autoEl.checked = Boolean(saveData.settings.autoCheck);
  }

  function bindSettingsAndControls() {
    bindClick("btn-settings-home", function () {
      syncSettingsUI();
      UI.toggleModal("modal-settings", true);
    });
    bindClick("btn-settings-close", function () {
      UI.toggleModal("modal-settings", false);
    });
    bindClick("btn-sound-home", toggleMute);
    bindClick("btn-sound-game", toggleMute);
    bindClick("btn-fullscreen-home", toggleFullscreen);
    bindClick("btn-fullscreen-game", toggleFullscreen);

    const mutedEl = document.getElementById("setting-muted");
    const volEl = document.getElementById("setting-volume");
    const ambEl = document.getElementById("setting-ambience");
    const autoEl = document.getElementById("setting-autocheck");

    if (mutedEl) {
      mutedEl.addEventListener("change", function () {
        saveData.settings = Storage.updateSettings({ muted: mutedEl.checked });
        Audio.applySettings(saveData.settings);
        UI.updateSoundButtons(saveData.settings.muted);
      });
    }
    if (volEl) {
      volEl.addEventListener("input", function () {
        saveData.settings = Storage.updateSettings({ volume: Number(volEl.value) / 100 });
        Audio.applySettings(saveData.settings);
      });
    }
    if (ambEl) {
      ambEl.addEventListener("change", function () {
        saveData.settings = Storage.updateSettings({ ambience: ambEl.checked });
        Audio.applySettings(saveData.settings);
      });
    }
    if (autoEl) {
      autoEl.addEventListener("change", function () {
        saveData.settings = Storage.updateSettings({ autoCheck: autoEl.checked });
      });
    }

    bindClick("btn-reset-progress", function () {
      saveData = Storage.resetAll();
      Audio.applySettings(saveData.settings);
      UI.updateSoundButtons(saveData.settings.muted);
      syncSettingsUI();
      UI.renderLevels(saveData, startLevel);
      UI.showToast("Saved voyage progress reset.");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    Audio.applySettings(saveData.settings);
    UI.updateSoundButtons(saveData.settings.muted);
    Compass.mountHome(document.getElementById("home-compass"));
    Compass.mountNav(document.getElementById("nav-compass-wrap"));
    Gauge.init();
    Abacus.init(document.getElementById("abacus-container"), handleAbacusChange);
    UI.renderLevels(saveData, startLevel);
    bindNavigationEvents();
    bindSettingsAndControls();
  });
})();
