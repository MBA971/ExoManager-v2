import { describe, it, expect } from "vitest";
import {
  AnswerSchema,
  GameStateSchema,
  DimensionSchema,
  ProfileDiagnosisSchema,
  DiagnosisResultSchema,
  SaveDataSchema
} from "../src/data/schema";

describe("DimensionSchema", () => {
  it("should validate valid dimension", () => {
    const result = DimensionSchema.safeParse({ id: "leadership", name: "Leadership", icon: "👑", color: "#000" });
    expect(result.success).toBe(true);
  });

  it("should reject empty id", () => {
    const result = DimensionSchema.safeParse({ id: "", name: "Test" });
    expect(result.success).toBe(false);
  });
});

describe("AnswerSchema", () => {
  it("should validate valid answer", () => {
    const result = AnswerSchema.safeParse({
      scenarioId: "s1",
      choiceId: 0,
      scores: { leadership: 3 }
    });
    expect(result.success).toBe(true);
  });

  it("should reject missing scenarioId", () => {
    const result = AnswerSchema.safeParse({ choiceId: 0, scores: {} });
    expect(result.success).toBe(false);
  });
});

describe("GameStateSchema", () => {
  it("should validate valid game state", () => {
    const result = GameStateSchema.safeParse({
      scores: { leadership: 5 },
      answers: [{ scenarioId: "s1", choiceId: 0, scores: { leadership: 3 } }],
      consequences: [],
      inventory: ["key"],
      completedZones: [],
      currentScreen: "game"
    });
    expect(result.success).toBe(true);
  });

  it("should reject missing required fields", () => {
    const result = GameStateSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("ProfileDiagnosisSchema", () => {
  it("should validate valid profile", () => {
    const result = ProfileDiagnosisSchema.safeParse({
      percentage: 75,
      level: "high",
      title: "Excellent",
      description: "Great profile",
      actions: ["A", "B"]
    });
    expect(result.success).toBe(true);
  });

  it("should reject invalid level", () => {
    const result = ProfileDiagnosisSchema.safeParse({
      percentage: 50,
      level: "super",
      title: "T",
      description: "D",
      actions: []
    });
    expect(result.success).toBe(false);
  });

  it("should reject out-of-range percentage", () => {
    const result = ProfileDiagnosisSchema.safeParse({
      percentage: 150,
      level: "high",
      title: "T",
      description: "D",
      actions: []
    });
    expect(result.success).toBe(false);
  });
});

describe("DiagnosisResultSchema", () => {
  it("should validate valid diagnosis result", () => {
    const result = DiagnosisResultSchema.safeParse({
      overallType: "exceptional",
      overallTitle: "Exceptionnel",
      overallDescription: "Excellent work",
      overallScore: 85,
      percentages: { leadership: 85 },
      profileDiagnoses: {
        leadership: { percentage: 85, level: "high", title: "Fort", description: "OK", actions: [] }
      },
      strongest: { dimension: "leadership", percentage: 85 },
      weakest: { dimension: "adaptabilite", percentage: 40 },
      priorityActions: [{ dimension: "a", dimensionName: "A", dimensionIcon: "!", priority: "haute", action: "Do X" }],
      answers: [],
      scores: { leadership: 85 }
    });
    expect(result.success).toBe(true);
  });
});

describe("SaveDataSchema", () => {
  it("should validate valid save data", () => {
    const result = SaveDataSchema.safeParse({
      version: 2,
      timestamp: Date.now(),
      gameState: { scores: { x: 1 } },
      metadata: { appId: "test", playTime: 60, version: "1.0" }
    });
    expect(result.success).toBe(true);
  });
});