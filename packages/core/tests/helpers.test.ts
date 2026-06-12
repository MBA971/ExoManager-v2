import { describe, it, expect } from "vitest";
import {
  clamp,
  randomInt,
  pickRandom,
  shuffle,
  normalizeScore,
  calculateAverageScore,
  findDimensionLevel,
  formatTimestamp,
  generateId,
  safeJsonParse,
  capitalize,
  groupBy,
  truncate
} from "../src/utils/helpers";

describe("clamp", () => {
  it("should clamp values within range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe("randomInt", () => {
  it("should return integer within range", () => {
    for (let i = 0; i < 50; i++) {
      const v = randomInt(3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
      expect(Number.isInteger(v)).toBe(true);
    }
  });
});

describe("pickRandom", () => {
  it("should return an element from the array", () => {
    const arr = [1, 2, 3];
    for (let i = 0; i < 20; i++) {
      expect(arr).toContain(pickRandom(arr));
    }
  });
});

describe("shuffle", () => {
  it("should return all elements in different order", () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = shuffle(arr);
    expect(shuffled).toHaveLength(arr.length);
    expect(shuffled.sort()).toEqual(arr.sort());
  });

  it("should not mutate original", () => {
    const arr = [1, 2, 3];
    const shuffled = shuffle(arr);
    expect(arr).toEqual([1, 2, 3]);
  });
});

describe("normalizeScore", () => {
  it("should calculate percentage", () => {
    expect(normalizeScore(5, 10)).toBe(50);
    expect(normalizeScore(0, 10)).toBe(0);
    expect(normalizeScore(10, 10)).toBe(100);
  });

  it("should return 0 for zero max", () => {
    expect(normalizeScore(5, 0)).toBe(0);
  });
});

describe("calculateAverageScore", () => {
  it("should calculate average", () => {
    expect(calculateAverageScore({ a: 10, b: 20, c: 30 })).toBe(20);
  });

  it("should return 0 for empty", () => {
    expect(calculateAverageScore({})).toBe(0);
  });
});

describe("findDimensionLevel", () => {
  it("should return correct level", () => {
    expect(findDimensionLevel(80, { high: 70, medium: 40 })).toBe("high");
    expect(findDimensionLevel(50, { high: 70, medium: 40 })).toBe("medium");
    expect(findDimensionLevel(20, { high: 70, medium: 40 })).toBe("low");
  });
});

describe("formatTimestamp", () => {
  it("should format date string in French locale", () => {
    const ts = new Date(2026, 0, 15, 14, 30).getTime();
    const formatted = formatTimestamp(ts);
    expect(formatted).toContain("janvier");
    expect(formatted).toContain("2026");
  });
});

describe("generateId", () => {
  it("should generate unique IDs", () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
});

describe("safeJsonParse", () => {
  it("should parse valid JSON", () => {
    expect(safeJsonParse('{"a":1}', {})).toEqual({ a: 1 });
  });

  it("should return fallback for invalid JSON", () => {
    const fallback = { x: 0 };
    expect(safeJsonParse("not json", fallback)).toBe(fallback);
  });
});

describe("capitalize", () => {
  it("should capitalize first letter", () => {
    expect(capitalize("hello")).toBe("Hello");
    expect(capitalize("")).toBe("");
  });
});

describe("groupBy", () => {
  it("should group items by key", () => {
    const items = [
      { type: "a", val: 1 },
      { type: "b", val: 2 },
      { type: "a", val: 3 }
    ];
    const grouped = groupBy(items, x => x.type);
    expect(grouped.a).toHaveLength(2);
    expect(grouped.b).toHaveLength(1);
  });
});

describe("truncate", () => {
  it("should truncate long strings", () => {
    expect(truncate("hello world", 8)).toBe("hello...");
  });

  it("should not truncate short strings", () => {
    expect(truncate("hello", 10)).toBe("hello");
  });
});