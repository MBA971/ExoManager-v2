type EventHandler<T = unknown> = (payload: T) => void;
type EventMap = Record<string, EventHandler[]>;

export class EventBus {
  private events: EventMap = {};

  on<T>(event: string, handler: EventHandler<T>): () => void {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(handler as EventHandler);
    return () => this.off(event, handler);
  }

  off<T>(event: string, handler: EventHandler<T>): void {
    const handlers = this.events[event];
    if (!handlers) return;
    const idx = handlers.indexOf(handler as EventHandler);
    if (idx !== -1) handlers.splice(idx, 1);
  }

  emit<T>(event: string, payload: T): void {
    const handlers = this.events[event];
    if (!handlers) return;
    handlers.forEach(h => {
      try {
        h(payload);
      } catch (e) {
        console.error(`[EventBus] Error in handler for ${event}:`, e);
      }
    });
  }

  once<T>(event: string, handler: EventHandler<T>): () => void {
    const wrapper = (payload: T) => {
      handler(payload);
      this.off(event, wrapper);
    };
    return this.on(event, wrapper);
  }

  clear(event?: string): void {
    if (event) delete this.events[event];
    else this.events = {};
  }

  listenerCount(event: string): number {
    return this.events[event]?.length ?? 0;
  }
}

export const globalEventBus = new EventBus();

export const GameEvents = {
  SCREEN_CHANGE: "game:screen_change",
  SCENARIO_START: "game:scenario_start",
  SCENARIO_COMPLETE: "game:scenario_complete",
  ANSWER_SUBMITTED: "game:answer_submitted",
  TIMER_TICK: "game:timer_tick",
  TIMER_EXPIRED: "game:timer_expired",
  SCORE_CHANGE: "game:score_change",
  LEVEL_UP: "game:level_up",
  ZONE_COMPLETE: "game:zone_complete",
  BOSS_DEFEATED: "game:boss_defeated",
  GAME_COMPLETE: "game:complete",
  SAVE_GAME: "game:save",
  LOAD_GAME: "game:load",
  ERROR: "game:error"
} as const;