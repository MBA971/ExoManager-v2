import { EventBus, GameEvents } from "../events/EventBus";
import { StorageManager } from "../storage/StorageManager";
import { Answer, GameState, Screen } from "../types";

export interface EngineConfig {
  appId: string;
  version: string;
  storageKey: string;
  onScreenChange?: (screen: Screen) => void;
  initialState?: Partial<GameState>;
}

export class EngineBase {
  protected bus: EventBus;
  protected storage: StorageManager;
  protected state: GameState;
  protected config: EngineConfig;
  protected timer: number = 0;
  protected timerInterval?: ReturnType<typeof setInterval>;

  constructor(config: EngineConfig) {
    this.config = config;
    this.bus = new EventBus();
    this.storage = new StorageManager({
      storageKey: config.storageKey,
      appId: config.appId,
      version: config.version
    });
    this.state = this.createInitialState(config.initialState);
  }

  private createInitialState(partial?: Partial<GameState>): GameState {
    return {
      scores: {},
      maxScores: {},
      answers: [],
      consequences: [],
      inventory: [],
      completedZones: [],
      currentScreen: "welcome",
      timerRemaining: 0,
      timerActive: false,
      timedOutScenarios: 0,
      fastAnswers: 0,
      totalScenarios: 0,
      currentScenarioIndex: 0,
      ...partial
    };
  }

  init(): void {
    this.startTimer();
    this.bus.emit("engine:init", { state: this.getState() });
  }

  destroy(): void {
    this.stopTimer();
    this.bus.clear();
  }

  navigate(screen: Screen): void {
    this.state.currentScreen = screen;
    this.config.onScreenChange?.(screen);
    this.bus.emit(GameEvents.SCREEN_CHANGE, { screen });
  }

  submitAnswer(answer: Answer): void {
    this.state.answers.push(answer);

    for (const [dim, points] of Object.entries(answer.scores)) {
      const current = this.state.scores[dim] ?? 0;
      this.state.scores[dim] = current + points;
    }

    if (answer.consequences?.length) {
      this.state.consequences.push(...answer.consequences);
    }

    this.bus.emit(GameEvents.ANSWER_SUBMITTED, { answer, state: this.getState() });
  }

  saveGame(): boolean {
    const saved = this.storage.save(this.state, this.timer);
    if (saved) this.bus.emit(GameEvents.SAVE_GAME, { state: this.state });
    return saved;
  }

  loadGame(): boolean {
    const data = this.storage.load();
    if (!data) return false;

    Object.assign(this.state, data.gameState);
    this.timer = data.metadata.playTime;
    this.bus.emit(GameEvents.LOAD_GAME, { state: this.state });
    return true;
  }

  hasSavedGame(): boolean {
    return this.storage.hasSave();
  }

  resetGame(): void {
    this.storage.clear();
    this.state = this.createInitialState();
    this.timer = 0;
    this.bus.emit("game:reset", { state: this.state });
  }

  addScore(dimension: string, points: number): void {
    const current = this.state.scores[dimension] ?? 0;
    this.state.scores[dimension] = current + points;
    this.bus.emit(GameEvents.SCORE_CHANGE, {
      dimension,
      points,
      total: this.state.scores[dimension]
    });
  }

  getScore(dimension: string): number {
    return this.state.scores[dimension] ?? 0;
  }

  getAllScores(): Record<string, number> {
    return { ...this.state.scores };
  }

  addToInventory(item: string): void {
    if (!this.state.inventory.includes(item)) {
      this.state.inventory.push(item);
      this.bus.emit("game:inventory_change", { item, inventory: [...this.state.inventory] });
    }
  }

  removeFromInventory(item: string): void {
    this.state.inventory = this.state.inventory.filter(i => i !== item);
    this.bus.emit("game:inventory_change", { item, inventory: [...this.state.inventory] });
  }

  hasItem(item: string): boolean {
    return this.state.inventory.includes(item);
  }

  getState(): Readonly<GameState> {
    return Object.freeze({
      ...this.state,
      scores: { ...this.state.scores },
      maxScores: { ...this.state.maxScores },
      answers: [...this.state.answers]
    });
  }

  getPlayTime(): number {
    return this.timer;
  }

  getFormattedTime(): string {
    const totalSec = Math.floor(this.timer);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  }

  onEvent(event: string, handler: (data: unknown) => void): () => void {
    return this.bus.on(event, handler);
  }

  protected startTimer(): void {
    this.state.timerActive = true;
    this.timerInterval = setInterval(() => {
      this.timer++;
      this.bus.emit(GameEvents.TIMER_TICK, { elapsed: this.timer });
    }, 1000);
  }

  protected stopTimer(): void {
    this.state.timerActive = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }
}