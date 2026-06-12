import { CQEngine } from "./engine";

export interface NpcPosition {
  id: string;
  x: number;
  y: number;
}

export interface PortalPosition {
  direction: string;
  x: number;
  y: number;
}

export interface ItemPosition {
  id: string;
  x: number;
  y: number;
}

export interface RoomSVGData {
  roomId: string;
  roomName: string;
  zoneId: string;
  zoneName: string;
  zoneIcon: string;
  zoneColor: string;
  floorColor: string;
  wallColor: string;
  exits: Record<string, string>;
  npcs: NpcPosition[];
  items: ItemPosition[];
  hasChallenges: boolean;
  isBossRoom: boolean;
  isFinalBoss: boolean;
  playerX: number;
  playerY: number;
  facing: string;
}

export interface ProximityInfo {
  type: "npc" | "door" | "challenge";
  id?: string;
  direction?: string;
  x?: number;
  y?: number;
  roomId?: string;
  locked?: boolean;
}

export class World {
  static readonly MOVE_STEP = 8;
  static readonly PLAYER_SPEED = 3;
  static readonly VIEWPORT_W = 640;
  static readonly VIEWPORT_H = 480;
  static readonly NPC_INTERACT_DIST = 50;
  static readonly DOOR_INTERACT_DIST = 45;

  private engine: CQEngine;
  private keys: Record<string, boolean> = {};
  private animFrame: number | null = null;
  private facing: string = "down";
  private proximityInfo: ProximityInfo | null = null;
  private onKeyDownHandler: ((e: KeyboardEvent) => void) | null = null;
  private onKeyUpHandler: ((e: KeyboardEvent) => void) | null = null;
  private onInteract: ((npcId: string) => void) | null = null;
  private onDoor: ((direction: string) => void) | null = null;
  private onStartChallenges: (() => void) | null = null;
  private onTimerExpired: (() => void) | null = null;
  private onUpdateView: (() => void) | null = null;

  constructor(engine: CQEngine) {
    this.engine = engine;
  }

  setCallbacks(callbacks: {
    onInteract: (npcId: string) => void;
    onDoor: (direction: string) => void;
    onStartChallenges: () => void;
    onTimerExpired: () => void;
    onUpdateView: () => void;
  }): void {
    this.onInteract = callbacks.onInteract;
    this.onDoor = callbacks.onDoor;
    this.onStartChallenges = callbacks.onStartChallenges;
    this.onTimerExpired = callbacks.onTimerExpired;
    this.onUpdateView = callbacks.onUpdateView;
  }

  init(): void {
    this._bindKeys();
  }

  destroy(): void {
    this._unbindKeys();
    this._stopGameLoop();
  }

  private _bindKeys(): void {
    const moveKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"];
    const interactKeys = [" ", "e", "E"];

    this.onKeyDownHandler = (e: KeyboardEvent) => {
      if (moveKeys.includes(e.key) || interactKeys.includes(e.key)) {
        if (this.engine.currentState.currentScreen === "world") {
          e.preventDefault();
        }
      }
      this.keys[e.key] = true;

      if (interactKeys.includes(e.key) && this.engine.currentState.currentScreen === "world") {
        this._handleInteract();
      }
    };

    this.onKeyUpHandler = (e: KeyboardEvent) => {
      this.keys[e.key] = false;
    };

    document.addEventListener("keydown", this.onKeyDownHandler);
    document.addEventListener("keyup", this.onKeyUpHandler);
  }

  private _unbindKeys(): void {
    if (this.onKeyDownHandler) document.removeEventListener("keydown", this.onKeyDownHandler);
    if (this.onKeyUpHandler) document.removeEventListener("keyup", this.onKeyUpHandler);
    this.keys = {};
  }

  private _handleInteract(): void {
    if (this.engine.currentState.currentScreen !== "world") return;

    const npcResult = this._getNearbyNPC();
    if (npcResult && this.onInteract) {
      this.onInteract(npcResult.id);
      return;
    }

    const doorResult = this._getNearbyDoor();
    if (doorResult && this.onDoor) {
      if (doorResult.locked) {
        return;
      }
      this.onDoor(doorResult.direction);
      return;
    }

    const challengeRoom = this._getRoomWithChallenges();
    if (challengeRoom && this.onStartChallenges) {
      this.onStartChallenges();
    }
  }

  private _getNearbyNPC(): NpcPosition | null {
    const room = this.engine._getCurrentRoom();
    if (!room || !room.npcs || room.npcs.length === 0) return null;

    const px = this.engine.playerX;
    const py = this.engine.playerY;

    const npcPositions = this._getNPCPositions(room.npcs);
    for (const npc of npcPositions) {
      const dx = px - npc.x;
      const dy = py - npc.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < World.NPC_INTERACT_DIST) {
        return npc;
      }
    }
    return null;
  }

  private _getNearbyDoor(): (PortalPosition & { locked: boolean }) | null {
    const room = this.engine._getCurrentRoom();
    if (!room || !room.exits) return null;

    const px = this.engine.playerX;
    const py = this.engine.playerY;

    const doorPositions = this._getDoorPositions(room.exits);
    for (const door of doorPositions) {
      const dx = px - door.x;
      const dy = py - door.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < World.DOOR_INTERACT_DIST) {
        const locked = this.engine._isExitLocked(room.id, door.direction);
        return { ...door, locked };
      }
    }
    return null;
  }

  private _getRoomWithChallenges(): { id: string } | null {
    const room = this.engine._getCurrentRoom();
    if (!room || !room.challenges || room.challenges.length === 0) return null;
    if (this.engine.roomsCompleted.has(room.id)) return null;
    return room;
  }

  startGameLoop(): void {
    this._stopGameLoop();
    this.keys = {};
    const loop = () => {
      if (this.engine.currentState.currentScreen === "world") {
        this._update();
      }
      this.animFrame = requestAnimationFrame(loop);
    };
    this.animFrame = requestAnimationFrame(loop);
  }

  private _stopGameLoop(): void {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  }

  private _update(): void {
    let dx = 0, dy = 0;

    if (this.keys["ArrowUp"] || this.keys["w"] || this.keys["W"]) { dy = -World.PLAYER_SPEED; this.facing = "up"; }
    if (this.keys["ArrowDown"] || this.keys["s"] || this.keys["S"]) { dy = World.PLAYER_SPEED; this.facing = "down"; }
    if (this.keys["ArrowLeft"] || this.keys["a"] || this.keys["A"]) { dx = -World.PLAYER_SPEED; this.facing = "left"; }
    if (this.keys["ArrowRight"] || this.keys["d"] || this.keys["D"]) { dx = World.PLAYER_SPEED; this.facing = "right"; }

    if (dx !== 0 || dy !== 0) {
      this._tryMove(dx, dy);
    }

    this.proximityInfo = this._computeProximityInfo();

    if (this.onUpdateView) this.onUpdateView();
  }

  private _tryMove(dx: number, dy: number): void {
    const newX = this.engine.playerX + dx;
    const newY = this.engine.playerY + dy;

    const margin = 20;
    this.engine.playerX = Math.max(margin, Math.min(World.VIEWPORT_W - margin, newX));
    this.engine.playerY = Math.max(margin, Math.min(World.VIEWPORT_H - margin, newY));
  }

  _getNPCPositions(npcIds: string[]): NpcPosition[] {
    const positions: NpcPosition[] = [];
    npcIds.forEach((npcId, idx) => {
      let x: number, y: number;
      if (npcId.startsWith("boss_")) {
        x = 320; y = 120;
      } else if (npcId.startsWith("sage_")) {
        x = 200 + idx * 120; y = 240;
      } else if (npcId.startsWith("gardien_")) {
        x = 320; y = 300;
      } else {
        x = 320; y = 200;
      }
      positions.push({ id: npcId, x, y });
    });
    return positions;
  }

  _getDoorPositions(exits: Record<string, string>): PortalPosition[] {
    const doors: PortalPosition[] = [];
    const w = World.VIEWPORT_W;
    const h = World.VIEWPORT_H;

    if (exits.north) doors.push({ direction: "north", x: w / 2, y: 20 });
    if (exits.south) doors.push({ direction: "south", x: w / 2, y: h - 20 });
    if (exits.west) doors.push({ direction: "west", x: 20, y: h / 2 });
    if (exits.east) doors.push({ direction: "east", x: w - 20, y: h / 2 });

    return doors;
  }

  _getItemPositions(room: { items?: string[] }): ItemPosition[] {
    if (!room.items || room.items.length === 0) return [];

    const positions: ItemPosition[] = [];
    room.items.forEach((itemId, idx) => {
      if (this.engine.currentState.inventory.includes(itemId)) return;
      const x = 400 + idx * 60;
      const y = 300;
      positions.push({ id: itemId, x, y });
    });
    return positions;
  }

  getRoomSVGData(): RoomSVGData | null {
    const room = this.engine._getCurrentRoom();
    const zone = this.engine._findZoneByRoomId(this.engine.currentState.currentRoomId as string);
    if (!room || !zone) return null;

    return {
      roomId: room.id,
      roomName: room.name,
      zoneId: zone.id,
      zoneName: zone.name,
      zoneIcon: zone.icon,
      zoneColor: zone.color,
      floorColor: zone.floorColor,
      wallColor: zone.wallColor,
      exits: room.exits || {},
      npcs: this._getNPCPositions(room.npcs || []),
      items: this._getItemPositions(room),
      hasChallenges: !!(room.challenges && room.challenges.length > 0 && !this.engine.roomsCompleted.has(room.id)),
      isBossRoom: room.boss || false,
      isFinalBoss: room.finalBoss || false,
      playerX: this.engine.playerX,
      playerY: this.engine.playerY,
      facing: this.facing
    };
  }

  private _computeProximityInfo(): ProximityInfo | null {
    const npcResult = this._getNearbyNPC();
    if (npcResult) return { type: "npc", id: npcResult.id, x: npcResult.x, y: npcResult.y };

    const doorResult = this._getNearbyDoor();
    if (doorResult) return { type: "door", direction: doorResult.direction, x: doorResult.x, y: doorResult.y, locked: doorResult.locked };

    const challengeRoom = this._getRoomWithChallenges();
    if (challengeRoom) return { type: "challenge", roomId: challengeRoom.id };

    return null;
  }

  getProximityInfo(): ProximityInfo | null {
    return this.proximityInfo;
  }

  getPlayerEntryPosition(roomId: string, fromDirection: string): { x: number; y: number } {
    const room = this.engine._findRoomById(roomId);
    if (!room) return { x: 320, y: 240 };

    const w = World.VIEWPORT_W;
    const h = World.VIEWPORT_H;
    const margin = 50;

    switch (fromDirection) {
      case "north": return { x: w / 2, y: h - margin };
      case "south": return { x: w / 2, y: margin };
      case "west": return { x: w - margin, y: h / 2 };
      case "east": return { x: margin, y: h / 2 };
      default: return { x: room.x, y: room.y };
    }
  }
}
