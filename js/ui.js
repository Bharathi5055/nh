/* ==========================================================================
   COMPASS ABACUS — Screen Navigation, HUD & UI Controller
   ========================================================================== */

window.UIController = (function () {
  const SCREENS = ["home", "instructions", "levels", "game"];

  function showScreen(name) {
    SCREENS.forEach(function (id) {
      const el = document.getElementById("screen-" + id);
      if (el) el.classList.toggle("active", id === name);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function toggleModal(modalId, open) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.toggle("hidden", !open);
  }

  function hideAllModals() {
    ["modal-settings", "modal-pause", "modal-victory", "modal-gameover"].forEach(function (id) {
      toggleModal(id, false);
    });
  }

  function showToast(message, type) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (type ? " " + type : "");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, 2400);
  }

  function setFeedback(message, type) {
    const banner = document.getElementById("feedback-banner");
    if (!banner) return;
    banner.className = "feedback-banner " + (type || "info");
    banner.textContent = message;
  }

  function updateSoundButtons(isMuted) {
    const homeBtn = document.getElementById("btn-sound-home");
    const gameBtn = document.getElementById("btn-sound-game");
    if (homeBtn) {
      homeBtn.textContent = isMuted ? "🔇 Sound: Off" : "🔊 Sound: On";
      homeBtn.setAttribute("aria-pressed", String(isMuted));
    }
    if (gameBtn) {
      gameBtn.textContent = isMuted ? "🔇" : "🔊";
      gameBtn.title = isMuted ? "Unmute Sound" : "Mute Sound";
    }
  }

  function renderStars(count) {
    let html = "";
    for (let i = 1; i <= 3; i++) {
      html += i <= count ? "★" : '<span class="empty">★</span>';
    }
    return html;
  }

  function renderLevels(saveData, onSelectLevel) {
    const grid = document.getElementById("levels-grid");
    if (!grid) return;
    grid.innerHTML = "";

    let totalStars = 0;
    window.GAME_LEVELS.forEach(function (lvl) {
      totalStars += Number(saveData.levelStars[lvl.id] || 0);
    });

    let summary = document.getElementById("voyage-star-summary");
    if (!summary) {
      summary = document.createElement("div");
      summary.id = "voyage-star-summary";
      summary.style.marginBottom = "1rem";
      summary.style.fontSize = "0.95rem";
      summary.style.color = "var(--gold-bright)";
      summary.style.fontWeight = "700";
      grid.parentNode.insertBefore(summary, grid);
    }
    summary.textContent =
      "⚓ Total Stars Earned: " + totalStars + " / 15  •  Unlocked Voyages: " +
      Math.min(5, saveData.unlockedLevel) + " / 5";

    window.GAME_LEVELS.forEach(function (lvl) {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const stars = Number(saveData.levelStars[lvl.id] || 0);
      const bestScore = Number(saveData.levelBestScores[lvl.id] || 0);
      const completed = stars > 0;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (unlocked ? "" : " locked") + (completed ? " completed" : "");
      card.disabled = !unlocked;
      card.innerHTML =
        '<div>' +
        '<div class="level-top">' +
        '<span class="level-num">' + (unlocked ? "⚓" : "🔒") + " Level " + lvl.id + '</span>' +
        '<span class="badge ' + lvl.badgeClass + '">' + lvl.difficulty + '</span>' +
        '</div>' +
        '<h3 class="level-title">' + lvl.name + '</h3>' +
        '<p class="level-desc">' + lvl.description + '</p>' +
        '</div>' +
        '<div>' +
        '<div class="level-meta">' +
        '<span class="stars" aria-label="' + stars + ' out of 3 stars">' + renderStars(stars) + '</span>' +
        '<span class="level-status">' + (unlocked ? (completed ? "Cleared ✓" : "Ready") : "Locked") + '</span>' +
        '</div>' +
        '<div class="level-status" style="color: rgba(245,236,215,0.68);">' +
        (unlocked ? (bestScore > 0 ? "Best: " + bestScore + " pts" : "2 Challenges") : "Complete Level " + (lvl.id - 1)) +
        '</div>' +
        '</div>';

      if (unlocked) {
        card.addEventListener("click", function () {
          onSelectLevel(lvl.id);
        });
      }
      grid.appendChild(card);
    });
  }

  function updateHUD(data) {
    const levelEl = document.getElementById("hud-level");
    const chalEl = document.getElementById("hud-challenge");
    const timerEl = document.getElementById("hud-timer");
    const timerBox = document.getElementById("hud-timer-box");
    const scoreEl = document.getElementById("hud-score");

    if (levelEl && data.levelText !== undefined) levelEl.textContent = data.levelText;
    if (chalEl && data.challengeText !== undefined) chalEl.textContent = data.challengeText;
    if (scoreEl && data.score !== undefined) scoreEl.textContent = String(data.score);

    if (timerEl && data.timeText !== undefined) {
      timerEl.textContent = data.timeText;
    }
    if (timerBox && typeof data.remainingSec === "number") {
      timerBox.classList.remove("timer-warn", "timer-danger");
      if (data.remainingSec <= 15) {
        timerBox.classList.add("timer-danger");
      } else if (data.remainingSec <= 35) {
        timerBox.classList.add("timer-warn");
      }
    }
  }

  function launchConfetti() {
    const layer = document.getElementById("confetti-layer");
    if (!layer) return;
    const colors = ["#f2d56e", "#2db3c4", "#f5ecd7", "#2fbf71", "#e05252"];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.45 + "s";
      piece.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      layer.appendChild(piece);
      setTimeout(function () {
        if (piece.parentNode) piece.parentNode.removeChild(piece);
      }, 2850);
    }
  }

  return {
    showScreen,
    toggleModal,
    hideAllModals,
    showToast,
    setFeedback,
    updateSoundButtons,
    renderStars,
    renderLevels,
    updateHUD,
    launchConfetti
  };
})();
