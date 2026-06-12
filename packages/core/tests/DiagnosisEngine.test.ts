import { describe, it, expect } from "vitest";
import { DiagnosisEngine } from "../src/diagnosis/DiagnosisEngine";
import { GameState, Dimension } from "../src/types";

function makeState(overrides?: Partial<GameState>): GameState {
  return {
    scores: {},
    maxScores: {},
    answers: [],
    consequences: [],
    inventory: [],
    completedZones: [],
    currentScreen: "game",
    timerRemaining: 0,
    timerActive: false,
    timedOutScenarios: 0,
    fastAnswers: 0,
    totalScenarios: 0,
    currentScenarioIndex: 0,
    ...overrides
  };
}

const TEST_DIMENSIONS: Dimension[] = [
  { id: "alpha", name: "Alpha", icon: "α", color: "#f00" },
  { id: "beta", name: "Beta", icon: "β", color: "#0f0" }
];

describe("DiagnosisEngine", () => {
  it("should calculate percentages from scores", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });
    const state = makeState({
      scores: { alpha: 6, beta: 3 },
      maxScores: { alpha: 9, beta: 9 },
      totalScenarios: 3
    });
    const result = engine.diagnose(state);
    expect(result.percentages.alpha).toBe(67);
    expect(result.percentages.beta).toBe(33);
  });

  it("should handle empty scores", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });
    const state = makeState();
    const result = engine.diagnose(state);
    expect(result.percentages.alpha).toBe(0);
    expect(result.percentages.beta).toBe(0);
    expect(result.overallScore).toBe(0);
  });

  it("should assign correct overall type", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });

    const exceptional = engine.diagnose(makeState({ scores: { alpha: 18, beta: 18 }, maxScores: { alpha: 20, beta: 20 } }));
    expect(exceptional.overallType).toBe("exceptional");

    const promising = engine.diagnose(makeState({ scores: { alpha: 12, beta: 12 }, maxScores: { alpha: 20, beta: 20 } }));
    expect(promising.overallType).toBe("promising");

    const developing = engine.diagnose(makeState({ scores: { alpha: 8, beta: 8 }, maxScores: { alpha: 20, beta: 20 } }));
    expect(developing.overallType).toBe("developing");

    const urgent = engine.diagnose(makeState({ scores: { alpha: 2, beta: 2 }, maxScores: { alpha: 20, beta: 20 } }));
    expect(urgent.overallType).toBe("urgent");
  });

  it("should identify strongest and weakest dimensions", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });
    const state = makeState({
      scores: { alpha: 8, beta: 2 },
      maxScores: { alpha: 10, beta: 10 }
    });
    const result = engine.diagnose(state);
    expect(result.strongest.dimension).toBe("alpha");
    expect(result.weakest.dimension).toBe("beta");
  });

  it("should build profile diagnoses with level assignment", () => {
    const engine = new DiagnosisEngine({
      dimensions: TEST_DIMENSIONS,
      thresholds: { high: 70, medium: 40 }
    });
    const state = makeState({
      scores: { alpha: 16, beta: 10, gamma: 4 },
      maxScores: { alpha: 20, beta: 20, gamma: 20 }
    });
    const result = engine.diagnose(state);
    expect(result.overallType).toBe("promising");
    expect(typeof result.overallTitle).toBe("string");
    expect(typeof result.overallDescription).toBe("string");
  });

  it("should generate priority actions for low dimensions", () => {
    const engine = new DiagnosisEngine({
      dimensions: TEST_DIMENSIONS,
      profiles: {
        beta: {
          low: { title: "Faible", description: "À améliorer", actions: ["Action 1", "Action 2", "Action 3"] },
          medium: { title: "Moyen", description: "OK", actions: ["Keep going"] },
          high: { title: "Fort", description: "Excellent", actions: ["Teach others"] }
        }
      },
      thresholds: { high: 70, medium: 40 }
    });

    // beta has no profile for alpha - only beta profile matters
    const state = makeState({
      scores: { alpha: 9, beta: 1 },
      maxScores: { alpha: 10, beta: 10 }
    });
    const result = engine.diagnose(state);
    expect(result.priorityActions.length).toBeGreaterThan(0);
    expect(result.priorityActions[0].priority).toBe("haute");
  });

  it("should not generate priority actions when all high", () => {
    const engine = new DiagnosisEngine({
      dimensions: TEST_DIMENSIONS,
      thresholds: { high: 30, medium: 10 }
    });
    const state = makeState({
      scores: { alpha: 10, beta: 10 },
      maxScores: { alpha: 10, beta: 10 }
    });
    const result = engine.diagnose(state);
    expect(result.priorityActions).toEqual([]);
  });

  it("should handle custom thresholds", () => {
    const engine = new DiagnosisEngine({
      dimensions: TEST_DIMENSIONS,
      thresholds: { high: 50, medium: 20 },
      overallThresholds: { exceptional: 80, promising: 40, developing: 20 }
    });
    // avg = (50+50)/2 = 50 → >= 40 → promising (but not >= 80)
    const state = makeState({
      scores: { alpha: 10, beta: 10 },
      maxScores: { alpha: 20, beta: 20 }
    });
    const result = engine.diagnose(state);
    expect(result.overallType).toBe("promising");
  });

  it("should include answers and scores in result", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });
    const answer = {
      scenarioId: "s1",
      scenarioTitle: "Test",
      dimension: "alpha",
      choiceIndex: 0,
      choiceText: "A",
      scores: { alpha: 3 },
      timedOut: false,
      timeTaken: 5
    };
    const state = makeState({
      scores: { alpha: 3 },
      answers: [answer]
    });
    const result = engine.diagnose(state);
    expect(result.answers).toHaveLength(1);
    expect(result.answers[0].scenarioId).toBe("s1");
    expect(result.scores.alpha).toBe(3);
  });

  it("should return frozen state copy in result", () => {
    const engine = new DiagnosisEngine({ dimensions: TEST_DIMENSIONS });
    const state = makeState({ scores: { alpha: 5 }, maxScores: { alpha: 10 } });
    const result = engine.diagnose(state);
    state.scores.alpha = 99;
    expect(result.scores.alpha).toBe(5);
  });
});

describe("DiagnosisEngine.static factories", () => {
  it("createForExoManager should have 5 dimensions", () => {
    const engine = DiagnosisEngine.createForExoManager();
    const state = makeState({
      scores: { leadership: 5, communication: 5, empathie: 5, strategie: 5, adaptabilite: 5 },
      maxScores: { leadership: 10, communication: 10, empathie: 10, strategie: 10, adaptabilite: 10 }
    });
    const result = engine.diagnose(state);
    expect(Object.keys(result.percentages)).toHaveLength(5);
    expect(result.percentages.leadership).toBe(50);
  });

  it("createForCogniQuest should have 12 dimensions", () => {
    const engine = DiagnosisEngine.createForCogniQuest();
    const state = makeState({
      scores: { logique: 5 },
      maxScores: { logique: 10 }
    });
    const result = engine.diagnose(state);
    expect(Object.keys(result.percentages)).toHaveLength(12);
  });

  it("createForCogniQuest should have 12 dimensions", () => {
    const engine = DiagnosisEngine.createForCogniQuest();
    const state = makeState({
      scores: { logique: 5 },
      maxScores: { logique: 10 }
    });
    const result = engine.diagnose(state);
    expect(Object.keys(result.percentages)).toHaveLength(12);
  });
});