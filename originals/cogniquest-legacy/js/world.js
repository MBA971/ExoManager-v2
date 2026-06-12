const World = {
  MOVE_STEP: 8,
  PLAYER_SPEED: 3,
  VIEWPORT_W: 640,
  VIEWPORT_H: 480,
  NPC_INTERACT_DIST: 50,
  DOOR_INTERACT_DIST: 40,
  PORTAL_INTERACT_DIST: 45,

  _keys: {},
  _animFrame: null,
  _playerTargetX: null,
  _playerTargetY: null,
  _isMoving: false,
  _facing: "down",
  _proximityInfo: null,

  init() {
    this._bindKeys();
  },

  destroy() {
    this._unbindKeys();
    if (this._animFrame) {
      cancelAnimationFrame(this._animFrame);
      this._animFrame = null;
    }
  },

  _bindKeys() {
    this._onKeyDown = (e) => {
      const moveKeys = ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d","W","A","S","D"];
      const interactKeys = [" ","e","E"];
      if (moveKeys.includes(e.key) || interactKeys.includes(e.key)) {
        if (Engine.state.currentScreen === "world") {
          e.preventDefault();
        }
      }
      this._keys[e.key] = true;

      if (interactKeys.includes(e.key) && Engine.state.currentScreen === "world") {
        this._handleInteract();
      }
    };
    this._onKeyUp = (e) => {
      this._keys[e.key] = false;
    };
    document.addEventListener("keydown", this._onKeyDown);
    document.addEventListener("keyup", this._onKeyUp);
  },

  _unbindKeys() {
    document.removeEventListener("keydown", this._onKeyDown);
    document.removeEventListener("keyup", this._onKeyUp);
    this._keys = {};
  },

  _handleInteract() {
    if (Engine.state.currentScreen !== "world") return;

    const npcResult = this._getNearbyNPC();
    if (npcResult) {
      Game.interactNPC(npcResult.npcId);
      return;
    }

    const portalResult = this._getNearbyPortal();
    if (portalResult) {
      Game.usePortal(portalResult.direction);
      return;
    }

    const challengeRoom = this._getRoomWithChallenges();
    if (challengeRoom) {
      Game.startRoomChallenges();
    }
  },

  _getNearbyNPC() {
    const room = Engine._getCurrentRoom();
    if (!room || !room.npcs || room.npcs.length === 0) return null;

    const px = Engine.state.playerX;
    const py = Engine.state.playerY;

    const npcPositions = this._getNPCPositions(room);
    for (const npc of npcPositions) {
      const dx = px - npc.x;
      const dy = py - npc.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.NPC_INTERACT_DIST) {
        return { npcId: npc.id, x: npc.x, y: npc.y };
      }
    }
    return null;
  },

  _getNearbyPortal() {
    const room = Engine._getCurrentRoom();
    if (!room || !room.exits) return null;

    const px = Engine.state.playerX;
    const py = Engine.state.playerY;

    const portalPositions = this._getPortalPositions(room);
    for (const portal of portalPositions) {
      const dx = px - portal.x;
      const dy = py - portal.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.PORTAL_INTERACT_DIST) {
        return { direction: portal.direction, x: portal.x, y: portal.y };
      }
    }
    return null;
  },

  _getRoomWithChallenges() {
    const room = Engine._getCurrentRoom();
    if (!room || !room.challenges || room.challenges.length === 0) return null;

    if (Engine.state.roomsCompleted && Engine.state.roomsCompleted.has(room.id)) return null;

    if (Engine.state.currentChallengeIndex > 0 && Engine.state.currentChallengeIndex < Engine.state.totalScenarios) {
      return null;
    }

    return room;
  },

  startGameLoop() {
    this._stopGameLoop();
    this._keys = {};
    const loop = () => {
      this._update();
      this._animFrame = requestAnimationFrame(loop);
    };
    this._animFrame = requestAnimationFrame(loop);
  },

  _stopGameLoop() {
    if (this._animFrame) {
      cancelAnimationFrame(this._animFrame);
      this._animFrame = null;
    }
  },

  _update() {
    if (Engine.state.currentScreen !== "world") return;

    let dx = 0, dy = 0;

    if (this._keys["ArrowUp"] || this._keys["w"] || this._keys["W"]) { dy = -this.PLAYER_SPEED; this._facing = "up"; }
    if (this._keys["ArrowDown"] || this._keys["s"] || this._keys["S"]) { dy = this.PLAYER_SPEED; this._facing = "down"; }
    if (this._keys["ArrowLeft"] || this._keys["a"] || this._keys["A"]) { dx = -this.PLAYER_SPEED; this._facing = "left"; }
    if (this._keys["ArrowRight"] || this._keys["d"] || this._keys["D"]) { dx = this.PLAYER_SPEED; this._facing = "right"; }

    if (dx !== 0 || dy !== 0) {
      this._tryMove(dx, dy);
    }

    this._checkBoundaryPortals();
    this._proximityInfo = this._computeProximityInfo();

    UI.updateWorldView();
  },

  _tryMove(dx, dy) {
    const newX = Engine.state.playerX + dx;
    const newY = Engine.state.playerY + dy;

    const margin = 20;
    const clampedX = Math.max(margin, Math.min(this.VIEWPORT_W - margin, newX));
    const clampedY = Math.max(margin, Math.min(this.VIEWPORT_H - margin, newY));

    const room = Engine._getCurrentRoom();
    if (!room) return;

    const blocked = this._checkNPCCollision(clampedX, clampedY, room);
    if (blocked) return;

    Engine.state.playerX = clampedX;
    Engine.state.playerY = clampedY;
  },

  _checkNPCCollision(px, py, room) {
    if (!room.npcs || room.npcs.length === 0) return false;
    const npcPositions = this._getNPCPositions(room);
    for (const npc of npcPositions) {
      const dx = px - npc.x;
      const dy = py - npc.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 24) return true;
    }
    return false;
  },

  _checkBoundaryPortals() {
    const room = Engine._getCurrentRoom();
    if (!room || !room.exits) return;

    const px = Engine.state.playerX;
    const py = Engine.state.playerY;
    const margin = 22;

    if (py <= margin && room.exits.north) {
      Game.movePlayer("north");
    } else if (py >= this.VIEWPORT_H - margin && room.exits.south) {
      Game.movePlayer("south");
    } else if (px <= margin && room.exits.west) {
      Game.movePlayer("west");
    } else if (px >= this.VIEWPORT_W - margin && room.exits.east) {
      Game.movePlayer("east");
    }
  },

  _getNPCPositions(room) {
    if (!room.npcs || room.npcs.length === 0) return [];

    const positions = [];
    const count = room.npcs.length;

    room.npcs.forEach((npcId, idx) => {
      let x, y;
      if (npcId.startsWith("boss_")) {
        x = 320;
        y = 80;
      } else if (npcId.startsWith("sage_")) {
        x = 200 + idx * 120;
        y = 200;
      } else if (npcId.startsWith("gardien_")) {
        x = 320;
        y = 350;
      } else {
        x = 320;
        y = 180;
      }
      positions.push({ id: npcId, x, y });
    });

    return positions;
  },

  _getPortalPositions(room) {
    if (!room.exits) return [];

    const portals = [];
    const w = this.VIEWPORT_W;
    const h = this.VIEWPORT_H;

    if (room.exits.north) portals.push({ direction: "north", x: w / 2, y: 15 });
    if (room.exits.south) portals.push({ direction: "south", x: w / 2, y: h - 15 });
    if (room.exits.west) portals.push({ direction: "west", x: 15, y: h / 2 });
    if (room.exits.east) portals.push({ direction: "east", x: w - 15, y: h / 2 });
    if (room.exits.portal) portals.push({ direction: "portal", x: w / 2, y: room.exits.north ? 10 : h - 10 });

    return portals;
  },

  _getItemPositions(room) {
    if (!room.items || room.items.length === 0) return [];

    const positions = [];
    room.items.forEach((itemId, idx) => {
      if (Engine.state.inventory.includes(itemId)) return;
      let x = 400 + idx * 60;
      let y = 280;
      positions.push({ id: itemId, x, y });
    });

    return positions;
  },

  getRoomSVGData() {
    const room = Engine._getCurrentRoom();
    const zone = Engine._findZoneByRoomId(Engine.state.currentRoomId);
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
      npcs: this._getNPCPositions(room),
      items: this._getItemPositions(room),
      hasChallenges: room.challenges && room.challenges.length > 0 && !(Engine.state.roomsCompleted && Engine.state.roomsCompleted.has(room.id)),
      isBossRoom: room.boss || false,
      isFinalBoss: room.finalBoss || false,
      playerX: Engine.state.playerX,
      playerY: Engine.state.playerY,
      facing: this._facing
    };
  },

  _computeProximityInfo() {
    const npcResult = this._getNearbyNPC();
    if (npcResult) return { type: "npc", id: npcResult.npcId, x: npcResult.x, y: npcResult.y };

    const portalResult = this._getNearbyPortal();
    if (portalResult) return { type: "portal", direction: portalResult.direction, x: portalResult.x, y: portalResult.y };

    const challengeRoom = this._getRoomWithChallenges();
    if (challengeRoom) return { type: "challenge", roomId: challengeRoom.id };

    return null;
  },

  getProximityInfo() {
    return this._proximityInfo;
  },

  getPlayerEntryPosition(roomId, fromDirection) {
    const room = Engine._findRoomById(roomId);
    if (!room) return { x: 320, y: 240 };

    const w = this.VIEWPORT_W;
    const h = this.VIEWPORT_H;
    const margin = 40;

    switch (fromDirection) {
      case "north": return { x: w / 2, y: h - margin };
      case "south": return { x: w / 2, y: margin };
      case "west": return { x: w - margin, y: h / 2 };
      case "east": return { x: margin, y: h / 2 };
      case "portal": return { x: w / 2, y: h - margin };
      default: return { x: room.x, y: room.y };
    }
  }
};
