import { GameState, Answer } from "../types";

export interface SaveData {
  version: number;
  timestamp: number;
  gameState: Partial<GameState>;
  metadata: {
    appId: string;
    playTime: number;
    version: string;
  };
}

export interface StorageManagerOptions {
  storageKey: string;
  appId: string;
  version: string;
  migrate?: (oldData: unknown, oldVersion: number) => SaveData;
}

const CURRENT_SAVE_VERSION = 2;

export class StorageManager {
  private key: string;
  private appId: string;
  private version: string;
  private migrate?: (oldData: unknown, oldVersion: number) => SaveData;

  constructor(options: StorageManagerOptions) {
    this.key = options.storageKey;
    this.appId = options.appId;
    this.version = options.version;
    this.migrate = options.migrate;
  }

  save(state: Partial<GameState>, playTime: number = 0): boolean {
    try {
      const data: SaveData = {
        version: CURRENT_SAVE_VERSION,
        timestamp: Date.now(),
        gameState: state,
        metadata: {
          appId: this.appId,
          playTime,
          version: this.version
        }
      };
      localStorage.setItem(this.key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn("[StorageManager] Save failed:", e);
      return false;
    }
  }

  load(): SaveData | null {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return null;

      const parsed = JSON.parse(raw);

      if (!parsed.version || parsed.version < CURRENT_SAVE_VERSION) {
        return this.migrateSave(parsed);
      }

      return parsed as SaveData;
    } catch (e) {
      console.warn("[StorageManager] Load failed:", e);
      return null;
    }
  }

  private migrateSave(oldData: unknown): SaveData | null {
    if (this.migrate) {
      const oldVersion = (oldData as SaveData)?.version ?? 1;
      return this.migrate(oldData, oldVersion);
    }

    const legacy = oldData as Record<string, unknown>;
    return {
      version: CURRENT_SAVE_VERSION,
      timestamp: Date.now(),
      gameState: {
        scores: (legacy.scores as Record<string, number>) || {},
        inventory: (legacy.inventory as string[]) || [],
        consequences: (legacy.consequences as string[]) || [],
        completedZones: (legacy.completedDungeons as string[]) || [],
        answers: (legacy.answers as Answer[]) || [],
        currentScreen: (legacy.currentScreen as string) || "welcome"
      },
      metadata: {
        appId: this.appId,
        playTime: 0,
        version: this.version
      }
    };
  }

  clear(): void {
    try {
      localStorage.removeItem(this.key);
    } catch (e) {
      console.warn("[StorageManager] Clear failed:", e);
    }
  }

  hasSave(): boolean {
    return !!localStorage.getItem(this.key);
  }

  getSaveInfo(): { timestamp: number; version: number; appId: string } | null {
    const data = this.load();
    if (!data) return null;
    return {
      timestamp: data.timestamp,
      version: data.version,
      appId: data.metadata.appId
    };
  }
}

export function createStorageManager(appId: string, version: string): StorageManager {
  return new StorageManager({
    storageKey: `${appId}_save`,
    appId,
    version
  });
}