import { describe, it, expect, vi, beforeEach } from "vitest";
import { EngineBase } from "../src/engine/EngineBase";

const store: Record<string, string> = {};

beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k]);
  vi.stubGlobal("localStorage", {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); })
  });
});

describe("EngineBase", () => {
  let engine: EngineBase;

  beforeEach(() => {
    vi.useFakeTimers();
    engine = new EngineBase({
      appId: "test-app",
      version: "1.0.0",
      storageKey: "test_save"
    });
  });

  it("should initialize with default state", () => {
    const state = engine.getState();
    expect(state.currentScreen).toBe("welcome");
    expect(state.scores).toEqual({});
    expect(state.answers).toEqual([]);
    expect(state.inventory).toEqual([]);
    expect(state.consequences).toEqual([]);
    expect(state.completedZones).toEqual([]);
    expect(state.timerActive).toBe(false);
    expect(state.timerRemaining).toBe(0);
  });

  it("should navigate to screens", () => {
    const callback = vi.fn();
    const navEngine = new EngineBase({
      appId: "test",
      version: "1.0.0",
      storageKey: "test",
      onScreenChange: callback
    });

    navEngine.navigate("game");
    expect(navEngine.getState().currentScreen).toBe("game");
    expect(callback).toHaveBeenCalledWith("game");
  });

  it("should add scores correctly", () => {
    engine.addScore("leadership", 5);
    expect(engine.getScore("leadership")).toBe(5);
    engine.addScore("leadership", 3);
    expect(engine.getScore("leadership")).toBe(8);
  });

  it("should return 0 for unknown dimensions", () => {
    expect(engine.getScore("nonexistent")).toBe(0);
  });

  it("should return all scores as a copy", () => {
    engine.addScore("a", 1);
    engine.addScore("b", 2);
    const scores = engine.getAllScores();
    expect(scores).toEqual({ a: 1, b: 2 });
    scores.a = 999;
    expect(engine.getScore("a")).toBe(1);
  });

  it("should submit answers and update scores", () => {
    engine.submitAnswer({
      scenarioId: "s1",
      scenarioTitle: "Test",
      dimension: "leadership",
      choiceIndex: 0,
      choiceText: "Choice A",
      scores: { leadership: 3, communication: 1 },
      timedOut: false,
      timeTaken: 5
    });

    expect(engine.getScore("leadership")).toBe(3);
    expect(engine.getScore("communication")).toBe(1);
    expect(engine.getState().answers).toHaveLength(1);
  });

  it("should track consequences from answers", () => {
    engine.submitAnswer({
      scenarioId: "s1",
      scenarioTitle: "Test",
      dimension: "leadership",
      choiceIndex: 0,
      choiceText: "Choice A",
      scores: { leadership: 2 },
      timedOut: false,
      timeTaken: 3,
      consequences: ["trust_down", "morale_up"]
    });

    expect(engine.getState().consequences).toContain("trust_down");
    expect(engine.getState().consequences).toContain("morale_up");
  });

  it("should manage inventory", () => {
    expect(engine.hasItem("key")).toBe(false);
    engine.addToInventory("key");
    expect(engine.hasItem("key")).toBe(true);
    expect(engine.getState().inventory).toEqual(["key"]);
    engine.removeFromInventory("key");
    expect(engine.hasItem("key")).toBe(false);
  });

  it("should not duplicate inventory items", () => {
    engine.addToInventory("key");
    engine.addToInventory("key");
    expect(engine.getState().inventory).toEqual(["key"]);
  });

  it("should save and load game state", () => {
    engine.addScore("leadership", 10);
    engine.addToInventory("sword");
    engine.navigate("game");

    const saved = engine.saveGame();
    expect(saved).toBe(true);

    const freshEngine = new EngineBase({
      appId: "test-app",
      version: "1.0.0",
      storageKey: "test_save"
    });
    const loaded = freshEngine.loadGame();
    expect(loaded).toBe(true);
    expect(freshEngine.getScore("leadership")).toBe(10);
    expect(freshEngine.hasItem("sword")).toBe(true);
    expect(freshEngine.getState().currentScreen).toBe("game");
  });

  it("should return false loading with no save", () => {
    const freshEngine = new EngineBase({
      appId: "test-app",
      version: "1.0.0",
      storageKey: "test_nonexistent"
    });
    expect(freshEngine.loadGame()).toBe(false);
  });

  it("should detect existing saves", () => {
    expect(engine.hasSavedGame()).toBe(false);
    engine.saveGame();
    expect(engine.hasSavedGame()).toBe(true);
  });

  it("should reset game state", () => {
    engine.addScore("leadership", 10);
    engine.addToInventory("key");
    engine.navigate("game");
    engine.submitAnswer({
      scenarioId: "s1",
      scenarioTitle: "Test",
      dimension: "leadership",
      choiceIndex: 0,
      choiceText: "A",
      scores: { leadership: 2 },
      timedOut: false,
      timeTaken: 1
    });

    engine.resetGame();
    const state = engine.getState();
    expect(state.scores).toEqual({});
    expect(state.inventory).toEqual([]);
    expect(state.answers).toEqual([]);
    expect(state.currentScreen).toBe("welcome");
    expect(engine.getPlayTime()).toBe(0);
  });

  it("should format time correctly", () => {
    expect(engine.getFormattedTime()).toBe("0:00");
    (engine as any).timer = 65;
    expect(engine.getFormattedTime()).toBe("1:05");
    (engine as any).timer = 3661;
    expect(engine.getFormattedTime()).toBe("61:01");
  });

  it("should emit events on actions", () => {
    const handler = vi.fn();
    engine.onEvent("game:score_change", handler);
    engine.addScore("test", 5);
    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({ dimension: "test", points: 5, total: 5 })
    );
  });

  it("should not throw when emitting with no handlers", () => {
    expect(() => engine.addScore("x", 1)).not.toThrow();
    expect(() => engine.submitAnswer({
      scenarioId: "s1",
      scenarioTitle: "T",
      dimension: "x",
      choiceIndex: 0,
      choiceText: "A",
      scores: { x: 1 },
      timedOut: false,
      timeTaken: 1
    })).not.toThrow();
  });

  it("should destroy and stop timer", () => {
    engine.init();
    engine.destroy();
    expect(engine.getState().timerActive).toBe(false);
  });

  it("should init and start timer", () => {
    engine.init();
    expect(engine.getState().timerActive).toBe(true);
    engine.destroy();
  });
});