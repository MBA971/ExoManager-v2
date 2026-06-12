const Game = {
  init() {
    Engine.init();
    UI.initParticles();
  },

  start() {
    UI.showScreen("epreuve");
    UI.renderEpreuveGrid();
  },

  selectEpreuve(epreuveId) {
    Engine.selectEpreuve(epreuveId);
    const epreuve = GAME_DATA.epreuves.find(e => e.id === epreuveId);
    UI.updateAmbient(epreuve.color);
    UI.showScreen("game");
    this._showCurrentScenario();
  },

  _showCurrentScenario() {
    const scenario = Engine.getCurrentScenario();
    if (scenario) {
      UI.renderScenario(scenario);
      Engine.startTimer();
      UI.startTimerDisplay();
    }
  },

  async submitAnswer(choiceIndex) {
    if (!Engine.state.timerActive && Engine.state.timerRemaining <= 0) return;

    Engine.stopTimer();
    UI.stopTimerDisplay();

    const result = Engine.submitAnswer(choiceIndex);
    if (!result) return;

    const choicesContainer = document.getElementById("choices-container");
    choicesContainer.querySelectorAll(".choice-btn").forEach((btn, idx) => {
      if (idx === choiceIndex) btn.classList.add("selected");
      else btn.classList.add("dimmed");
      btn.disabled = true;
    });

    await this._delay(300);
    await UI.showChoiceReaction(result.reactionType, result.scoresGained);
    await this._delay(200);
    await UI.showTransition(result.dimension, result.scoresGained, result.reactionType);

    if (result.isLast) {
      UI.playAnalysis();
    } else {
      this._showCurrentScenario();
    }
  },

  async onTimerExpired() {
    UI.stopTimerDisplay();

    const choicesContainer = document.getElementById("choices-container");
    choicesContainer.querySelectorAll(".choice-btn").forEach(btn => {
      btn.classList.add("dimmed");
      btn.disabled = true;
    });

    await UI.showTimeUpOverlay();

    const result = Engine.submitAnswer(0, true);
    if (!result) return;

    await this._delay(200);
    await UI.showTransition(result.dimension, result.scoresGained, result.reactionType);

    if (result.isLast) {
      UI.playAnalysis();
    } else {
      this._showCurrentScenario();
    }
  },

  showResults() {
    const diagnosis = Engine.generateDiagnosis();
    UI.renderResults(diagnosis);
  },

  restart() {
    Engine.reset();
    const layer = document.getElementById("ambient-layer");
    layer.classList.remove("active");
    UI.showScreen("welcome");
  },

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
