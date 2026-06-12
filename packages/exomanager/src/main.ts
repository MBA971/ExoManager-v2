import "./styles.css";
import { GAME_DATA } from "./data";
import { ExoEngine } from "./engine";
import { UI } from "./ui";

const engine = new ExoEngine();
engine.onTimerExpired = () => Game.onTimerExpired();
const ui = new UI(engine);

function showCurrentScenario(): void {
  const sc = engine.getCurrentScenario();
  if (sc) {
    ui.renderScenario(sc, engine.gameMode);
    engine.startScenarioTimer();
    ui.startTimerDisplay();
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

const Game = {
  init(): void {
    engine.resetState();
    ui.initParticles();
    ui.renderCompanyGrid();
    ui.renderEpreuveGrid();
    ui.renderHistoryPanel();
  },

  start(mode?: string): void {
    if (mode) engine.setMode(mode);
    const currentMode = engine.gameMode || "manager";
    if (currentMode === "employee") {
      ui.showScreen("employee-intro");
    } else {
      ui.showScreen("epreuve");
    }
  },

  selectEpreuve(epreuveId: string): void {
    engine.selectEpreuve(epreuveId);
    ui.showScreen("company");
  },

  skipEpreuve(): void {
    engine.selectEpreuve(null);
    ui.showScreen("company");
  },

  selectCompany(companyId: string): void {
    engine.selectCompany(companyId);
    const company = GAME_DATA.companies.find(c => c.id === companyId);
    if (company) ui.updateAmbient(company.color);
    ui.showScreen("game");
    showCurrentScenario();
  },

  async submitAnswer(choiceIndex: number): Promise<void> {
    if (!engine.timerActive && engine.timerRemaining <= 0) return;
    engine.stopScenarioTimer();
    ui.stopTimerDisplay();
    const result = engine.processAnswer(choiceIndex);
    if (!result) return;

    const container = document.getElementById("choices-container");
    if (container) {
      container.querySelectorAll(".choice-btn").forEach((btn, idx) => {
        if (idx === choiceIndex) btn.classList.add("selected");
        else btn.classList.add("dimmed");
        (btn as HTMLButtonElement).disabled = true;
      });
    }

    await delay(300);
    await ui.showChoiceReaction(result.reactionType, result.scoresGained);
    await delay(200);
    await ui.showTransition(result);

    if (result.isLast) {
      ui.playAnalysis();
    } else {
      showCurrentScenario();
    }
  },

  async onTimerExpired(): Promise<void> {
    ui.stopTimerDisplay();
    const container = document.getElementById("choices-container");
    if (container) {
      container.querySelectorAll(".choice-btn").forEach(btn => {
        btn.classList.add("dimmed");
        (btn as HTMLButtonElement).disabled = true;
      });
    }
    await ui.showTimeUpOverlay();
    const result = engine.processAnswer(0, true);
    if (!result) return;
    await delay(200);
    await ui.showTransition(result);
    if (result.isLast) {
      ui.playAnalysis();
    } else {
      showCurrentScenario();
    }
  },

  showResults(): void {
    const diagnosis = engine.generateDiagnosis();
    const session = engine.saveSession(diagnosis);
    const history = engine.getHistory();
    const trend = engine.getProgressTrend();
    ui.renderResults(diagnosis, session as Record<string, unknown> | null, history, trend);
  },

  restart(): void {
    engine.resetState();
    const layer = document.getElementById("ambient-layer");
    if (layer) layer.classList.remove("active");
    ui.showScreen("welcome");
    ui.renderEpreuveGrid();
    ui.renderHistoryPanel();
  },

  clearHistory(): void {
    engine.clearHistory();
    ui.renderHistoryPanel();
  },

  exportPDF(): void {
    ui.triggerPDFExport();
  }
};

(window as any).Game = Game;
document.addEventListener("DOMContentLoaded", () => Game.init());

export { Game, engine, ui };