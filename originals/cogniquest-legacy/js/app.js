const Game = {
  init() {
    Engine.init();
    UI.initParticles();
  },

  start() {
    Engine.reset();
    Engine.state.currentScreen = "world";
    UI.showScreen("world");
    UI.updateAmbient("#6366F1");

    World.init();
    World.startGameLoop();
    UI.updateWorldView();

    if (Engine.state.showTutorial) {
      UI.showTutorial();
    }
  },

  dismissTutorial() {
    UI.hideTutorial();
  },

  movePlayer(direction) {
    const result = Engine.movePlayer(direction);
    if (!result) return;

    if (result.blocked) {
      UI.showDialog({ icon: "🔒", name: "Porte verrouillée", greeting: result.message, dialogues: [] }, "greeting", null);
      setTimeout(() => UI.hideDialog(), 2500);
      return;
    }

    if (result.moved) {
      const zone = result.zone;
      UI.updateAmbient(zone.color);

      const fromDir = this._getOppositeDirection(direction);
      const entry = World.getPlayerEntryPosition(Engine.state.currentRoomId, fromDir);
      Engine.state.playerX = entry.x;
      Engine.state.playerY = entry.y;

      UI.hideDialog();
      UI.updateWorldView();

      if (Engine.state.currentZoneId !== "hub" && !Engine.state.zonesCompleted.includes(zone.id)) {
        const wasInZone = Engine.state.roomsVisited.size > 1;
        const firstVisit = !Engine.state.npcsSpokenTo.has("guide") || wasInZone;
        const room = Engine._getCurrentRoom();
        if (room && room.exits && room.exits.portal && direction === "portal") {
          UI.showZoneTransition(zone.name, zone.icon, zone.color);
        }
      }
    }
  },

  usePortal(direction) {
    this.movePlayer(direction);
  },

  interactNPC(npcId) {
    const result = Engine.interactNPC(npcId);
    if (!result) return;

    if (result.type === "key_received") {
      UI.showToast("🗝️", `Clé obtenue : ${result.item.replace(/_/g, " ")}`, "#FFD93D");
    }

    if (result.type === "boss") {
      UI.showDialog(result.npc, "boss", result.bossId);
    } else {
      UI.showDialog(result.npc, result.type, result.item || null);
    }
  },

  startBossFight(bossId) {
    UI.hideDialog();
    const challenge = Engine.startBossChallenge(bossId);
    if (!challenge) return;

    Engine.state.currentScreen = "challenge";
    UI.showScreen("challenge");
    UI.renderChallenge(challenge);
    Engine.startTimer();
    UI.startTimerDisplay();
  },

  startRoomChallenges() {
    const started = Engine.startRoomChallenges();
    if (!started) return;

    Engine.state.currentScreen = "challenge";
    UI.showScreen("challenge");
    World._stopGameLoop();

    const challenge = Engine.getCurrentChallenge();
    if (challenge) {
      UI.renderChallenge(challenge);
      Engine.startTimer();
      UI.startTimerDisplay();
    }
  },

  async submitAnswer(choiceIndex) {
    if (!Engine.state.timerActive && Engine.state.timerRemaining <= 0) return;

    Engine.stopTimer();
    UI.stopTimerDisplay();

    const result = Engine.submitAnswer(choiceIndex);
    if (!result) return;

    const choicesContainer = document.getElementById("choices-container");
    if (choicesContainer) {
      choicesContainer.querySelectorAll(".choice-btn").forEach((btn, idx) => {
        if (idx === choiceIndex) btn.classList.add("selected");
        else btn.classList.add("dimmed");
        btn.disabled = true;
      });
    }

    await this._delay(300);
    await UI.showChoiceReaction(result.reactionType, result.scoresGained);
    await this._delay(200);
    await UI.showTransition(result.dimension, result.scoresGained, result.reactionType);

    if (result.isLast) {
      if (result.isBoss) {
        const challenge = Engine.state.currentChallenges[0];
        const bossZone = Engine._findZoneByRoomId(Engine.state.currentRoomId);
        if (bossZone) {
          const medId = `medaillon_${bossZone.id.replace("temple_", "")}`;
          if (Engine.state.medallions.includes(medId)) {
            UI.showToast("🏅", `Médaillon : ${bossZone.icon} ${bossZone.name}`, bossZone.color);
            if (Engine.state.medallions.length >= 7) {
              setTimeout(() => UI.showToast("🏆", "Temple du Consulting débloqué !", "#EC4899"), 800);
            }
          }
        }
        if (challenge && challenge.finalBoss) {
          await this._delay(500);
          UI.playAnalysis();
        } else {
          await this._delay(500);
          Engine.state.currentScreen = "world";
          UI.showScreen("world");
          World.startGameLoop();
          UI.updateWorldView();
        }
      } else {
        UI.showToast("✅", "Défis de la salle complétés !", "#10B981");
        await this._delay(500);
        Engine.state.currentScreen = "world";
        UI.showScreen("world");
        World.startGameLoop();
        UI.updateWorldView();
      }
    } else {
      const challenge = Engine.getCurrentChallenge();
      if (challenge) {
        UI.renderChallenge(challenge);
        Engine.startTimer();
        UI.startTimerDisplay();
      }
    }
  },

  async onTimerExpired() {
    UI.stopTimerDisplay();

    const choicesContainer = document.getElementById("choices-container");
    if (choicesContainer) {
      choicesContainer.querySelectorAll(".choice-btn").forEach(btn => {
        btn.classList.add("dimmed");
        btn.disabled = true;
      });
    }

    await UI.showTimeUpOverlay();

    const result = Engine.submitAnswer(0, true);
    if (!result) return;

    await this._delay(200);
    await UI.showTransition(result.dimension, result.scoresGained, result.reactionType);

  if (result.isLast) {
    if (result.isBoss) {
      const challenge = Engine.state.currentChallenges[0];
      const bossZone = Engine._findZoneByRoomId(Engine.state.currentRoomId);
      if (bossZone) {
        const medId = `medaillon_${bossZone.id.replace("temple_", "")}`;
        if (Engine.state.medallions.includes(medId)) {
          UI.showToast("🏅", `Médaillon : ${bossZone.icon} ${bossZone.name}`, bossZone.color);
          if (Engine.state.medallions.length >= 7) {
            setTimeout(() => UI.showToast("🏆", "Temple du Consulting débloqué !", "#EC4899"), 800);
          }
        }
      }
      if (challenge && challenge.finalBoss) {
        await this._delay(500);
        UI.playAnalysis();
      } else {
        await this._delay(500);
        Engine.state.currentScreen = "world";
        UI.showScreen("world");
        World.startGameLoop();
        UI.updateWorldView();
      }
    } else {
      UI.showToast("✅", "Défis de la salle complétés !", "#10B981");
      await this._delay(500);
      Engine.state.currentScreen = "world";
      UI.showScreen("world");
      World.startGameLoop();
      UI.updateWorldView();
    }
    } else {
      const challenge = Engine.getCurrentChallenge();
      if (challenge) {
        UI.renderChallenge(challenge);
        Engine.startTimer();
        UI.startTimerDisplay();
      }
  }
},

showResults() {
    const diagnosis = Engine.generateDiagnosis();
    UI.renderResults(diagnosis);
  },

  restart() {
    Engine.reset();
    World.destroy();
    const layer = document.getElementById("ambient-layer");
    if (layer) layer.classList.remove("active");
    const tutorial = document.getElementById("tutorial-overlay");
    if (tutorial) tutorial.classList.remove("active");
    const zoneOverlay = document.getElementById("zone-transition-overlay");
    if (zoneOverlay) zoneOverlay.classList.remove("active");
    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) toastContainer.innerHTML = "";
    UI.showScreen("title");
  },

  _getOppositeDirection(dir) {
    const map = { north: "south", south: "north", east: "west", west: "east", portal: "portal" };
    return map[dir] || "portal";
  },

  _delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
};

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
