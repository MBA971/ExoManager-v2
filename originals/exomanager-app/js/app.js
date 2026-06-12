const Game = {
    init() {
        Engine.init();
        UI.initParticles();
        UI.renderCompanyGrid();
        UI.renderEpreuveGrid();
        UI.renderModeSelector();
        UI.renderHistoryPanel();
    },

    start(mode) {
        if (mode) Engine.setMode(mode);
        const currentMode = Engine.state.gameMode || 'manager';
        if (currentMode === 'employee') {
            UI.showScreen("employee-intro");
        } else {
            UI.showScreen("epreuve");
        }
    },

    startEmployeeMode() {
        Engine.setMode('employee');
        UI.showScreen("epreuve");
    },

    selectEpreuve(epreuveId) {
        Engine.selectEpreuve(epreuveId);
        UI.showScreen("company");
    },

    skipEpreuve() {
        Engine.selectEpreuve(null);
        UI.showScreen("company");
    },

    selectCompany(companyId) {
        Engine.selectCompany(companyId);
        const company = GAME_DATA.companies.find(c => c.id === companyId);
        UI.updateAmbient(company.color);
        UI.showScreen("game");
        this._showCurrentScenario();
    },

    _showCurrentScenario() {
        const scenario = Engine.getCurrentScenario();
        if (scenario) {
            const mode = Engine.state.gameMode;
            UI.renderScenario(scenario, mode);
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
        // Save to LocalStorage
        const session = Engine.saveSession(diagnosis);
        const history = Engine.getHistory();
        const trend = Engine.getProgressTrend();
        UI.renderResults(diagnosis, session, history, trend);
    },

    restart() {
        Engine.reset();
        const layer = document.getElementById("ambient-layer");
        layer.classList.remove("active");
        UI.showScreen("welcome");
        UI.renderEpreuveGrid();
        UI.renderHistoryPanel();
    },

    clearHistory() {
        Engine.clearHistory();
        UI.renderHistoryPanel();
    },

    exportPDF() {
        UI.triggerPDFExport();
    },

    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

document.addEventListener("DOMContentLoaded", () => {
    Game.init();
});
