import { describe, it, expect, vi, beforeEach } from "vitest";
import { EventBus, GameEvents, globalEventBus } from "../src/events/EventBus";

describe("EventBus", () => {
  it("should register and emit events", () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on("test:event", handler);
    bus.emit("test:event", { data: 42 });
    expect(handler).toHaveBeenCalledWith({ data: 42 });
  });

  it("should support unsubscribing via returned function", () => {
    const bus = new EventBus();
    const handler = vi.fn();
    const unsubscribe = bus.on("test:event", handler);
    unsubscribe();
    bus.emit("test:event", {});
    expect(handler).not.toHaveBeenCalled();
  });

  it("should support off() method", () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on("test:event", handler);
    bus.off("test:event", handler);
    bus.emit("test:event", {});
    expect(handler).not.toHaveBeenCalled();
  });

  it("should handle once() listeners", () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.once("test:event", handler);
    bus.emit("test:event", { first: true });
    bus.emit("test:event", { second: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("should clear all events", () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on("test:event", handler);
    bus.clear();
    bus.emit("test:event", {});
    expect(handler).not.toHaveBeenCalled();
  });

  it("should clear specific event", () => {
    const bus = new EventBus();
    const handlerA = vi.fn();
    const handlerB = vi.fn();
    bus.on("event:a", handlerA);
    bus.on("event:b", handlerB);
    bus.clear("event:a");
    bus.emit("event:a", {});
    bus.emit("event:b", {});
    expect(handlerA).not.toHaveBeenCalled();
    expect(handlerB).toHaveBeenCalled();
  });

  it("should report listener count", () => {
    const bus = new EventBus();
    expect(bus.listenerCount("test")).toBe(0);
    bus.on("test", () => {});
    expect(bus.listenerCount("test")).toBe(1);
    bus.on("test", () => {});
    expect(bus.listenerCount("test")).toBe(2);
  });

  it("should not throw when emitting with no listeners", () => {
    const bus = new EventBus();
    expect(() => bus.emit("nonexistent", {})).not.toThrow();
  });

  it("should handle errors in handlers gracefully", () => {
    const bus = new EventBus();
    const errorHandler = vi.fn().mockImplementation(() => { throw new Error("handler error"); });
    const goodHandler = vi.fn();
    bus.on("test", errorHandler);
    bus.on("test", goodHandler);
    expect(() => bus.emit("test", {})).not.toThrow();
    expect(goodHandler).toHaveBeenCalled();
  });
});

describe("GameEvents", () => {
  it("should have all required event constants", () => {
    expect(GameEvents.SCREEN_CHANGE).toBe("game:screen_change");
    expect(GameEvents.SCENARIO_START).toBe("game:scenario_start");
    expect(GameEvents.SCENARIO_COMPLETE).toBe("game:scenario_complete");
    expect(GameEvents.ANSWER_SUBMITTED).toBe("game:answer_submitted");
    expect(GameEvents.TIMER_TICK).toBe("game:timer_tick");
    expect(GameEvents.TIMER_EXPIRED).toBe("game:timer_expired");
    expect(GameEvents.SCORE_CHANGE).toBe("game:score_change");
    expect(GameEvents.LEVEL_UP).toBe("game:level_up");
    expect(GameEvents.ZONE_COMPLETE).toBe("game:zone_complete");
    expect(GameEvents.BOSS_DEFEATED).toBe("game:boss_defeated");
    expect(GameEvents.GAME_COMPLETE).toBe("game:complete");
    expect(GameEvents.SAVE_GAME).toBe("game:save");
    expect(GameEvents.LOAD_GAME).toBe("game:load");
    expect(GameEvents.ERROR).toBe("game:error");
  });
});

describe("globalEventBus", () => {
  it("should be a singleton EventBus instance", () => {
    expect(globalEventBus).toBeInstanceOf(EventBus);
  });
});