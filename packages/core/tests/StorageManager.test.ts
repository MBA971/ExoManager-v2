import { describe, it, expect, beforeEach, vi } from "vitest";
import { StorageManager } from "../src/storage/StorageManager";

// Mock localStorage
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

describe("StorageManager", () => {
  it("should save and load game state", () => {
    const sm = new StorageManager({ storageKey: "test_save", appId: "test", version: "1.0" });
    const saved = sm.save({ scores: { leadership: 5 } }, 120);
    expect(saved).toBe(true);

    const loaded = sm.load();
    expect(loaded).not.toBeNull();
    expect(loaded!.gameState.scores).toEqual({ leadership: 5 });
    expect(loaded!.metadata.playTime).toBe(120);
    expect(loaded!.metadata.appId).toBe("test");
    expect(loaded!.version).toBe(2);
  });

  it("should return null when no save exists", () => {
    const sm = new StorageManager({ storageKey: "nonexistent", appId: "test", version: "1.0" });
    expect(sm.load()).toBeNull();
  });

  it("should detect existing saves", () => {
    const sm = new StorageManager({ storageKey: "test_exists", appId: "test", version: "1.0" });
    expect(sm.hasSave()).toBe(false);
    sm.save({});
    expect(sm.hasSave()).toBe(true);
  });

  it("should clear saves", () => {
    const sm = new StorageManager({ storageKey: "test_clear", appId: "test", version: "1.0" });
    sm.save({ scores: { x: 1 } });
    expect(sm.hasSave()).toBe(true);
    sm.clear();
    expect(sm.hasSave()).toBe(false);
  });

  it("should get save info", () => {
    const before = Date.now();
    const sm = new StorageManager({ storageKey: "test_info", appId: "my-app", version: "2.0" });
    sm.save({}, 60);
    const info = sm.getSaveInfo();
    expect(info).not.toBeNull();
    expect(info!.appId).toBe("my-app");
    expect(info!.version).toBe(2);
    expect(info!.timestamp).toBeGreaterThanOrEqual(before);
  });

  it("should return null info when no save", () => {
    const sm = new StorageManager({ storageKey: "none", appId: "test", version: "1.0" });
    expect(sm.getSaveInfo()).toBeNull();
  });

  it("should handle migration via callback", () => {
    store["test_migrate"] = JSON.stringify({
      version: 1,
      scores: { leadership: 10 },
      inventory: ["sword"]
    });

    const migrate = vi.fn((oldData: unknown, oldVersion: number) => ({
      version: 2,
      timestamp: Date.now(),
      gameState: { scores: (oldData as any).scores, inventory: (oldData as any).inventory },
      metadata: { appId: "test", playTime: 0, version: "2.0" }
    }));

    const sm = new StorageManager({
      storageKey: "test_migrate",
      appId: "test",
      version: "2.0",
      migrate
    });

    const loaded = sm.load();
    expect(loaded).not.toBeNull();
    expect(loaded!.gameState.scores).toEqual({ leadership: 10 });
    expect(loaded!.gameState.inventory).toEqual(["sword"]);
    expect(migrate).toHaveBeenCalled();
  });

  it("should fallback to legacy migration when no migrate callback", () => {
    store["test_legacy"] = JSON.stringify({
      scores: { leadership: 5 },
      inventory: ["key"],
      currentScreen: "game"
    });

    const sm = new StorageManager({
      storageKey: "test_legacy",
      appId: "test",
      version: "1.0"
    });

    const loaded = sm.load();
    expect(loaded).not.toBeNull();
    expect(loaded!.gameState.scores).toEqual({ leadership: 5 });
    expect(loaded!.gameState.inventory).toEqual(["key"]);
    expect(loaded!.gameState.currentScreen).toBe("game");
  });

  it("should handle localStorage errors gracefully", () => {
    const sm = new StorageManager({ storageKey: "test_err", appId: "test", version: "1.0" });
    vi.stubGlobal("localStorage", {
      ...localStorage,
      setItem: vi.fn(() => { throw new Error("Quota exceeded"); })
    });

    const result = sm.save({}, 0);
    expect(result).toBe(false);
  });
});