import "./styles.css";
import { CQEngine, CQSubmitResult } from "./engine";
import { World } from "./world";
import { UI } from "./ui";

const engine = new CQEngine();
const world = new World(engine);
const ui = new UI(engine, world);

function delay(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

function getOppositeDirection(dir: string): string {
  const map: Record<string, string> = { north: "south", south: "north", east: "west", west: "east" };
  return map[dir] || dir;
}

const Game = {
  init(): void {
    engine.resetState();
    ui.initParticles();
  },

  start(): void {
    engine.resetState();
    engine.currentState.currentScreen = "world";
    ui.showScreen("world");
    ui.updateAmbient("#6366F1");

    world.init();
    world.startGameLoop();
    ui.updateWorldView();

    if (engine.currentState.showTutorial) {
      ui.showTutorial();
    }
  },

  dismissTutorial(): void {
    ui.hideTutorial();
  },

  movePlayer(direction: string): void {
    const result = engine.movePlayer(direction);
    if (!result) return;

    if ("blocked" in result) {
      ui.showDialog({ icon: "🔒", name: "Porte verrouillée", greeting: result.message, dialogues: [] }, "greeting");
      setTimeout(() => ui.hideDialog(), 2500);
      return;
    }

    if ("moved" in result) {
      const zone = result.zone;
      const prevZone = engine.zonesCompleted.length > 0 ? null : "hub";
      ui.updateAmbient(zone.color);

      const fromDir = getOppositeDirection(direction);
      const entry = world.getPlayerEntryPosition(engine.currentState.currentRoomId as string, fromDir);
      engine.playerX = entry.x;
      engine.playerY = entry.y;

      ui.hideDialog();
      ui.updateWorldView();

      if (zone.id !== "hub" && !engine.zonesCompleted.includes(zone.id) && !engine.roomsVisited.has(result.room.id)) {
        ui.showZoneTransition(zone.name, zone.icon, zone.color);
      }
    }
  },

  interactNPC(npcId: string): void {
    const result = engine.interactNPC(npcId);
    if (!result) return;

    if (result.type === "key_received") {
      ui.showToast("🗝️", `Clé obtenue : ${result.item!.replace(/_/g, " ")}`, "#FFD93D");
    }

    if (result.type === "boss") {
      ui.showDialog(result.npc, "boss", result.bossId);
    } else {
      ui.showDialog(result.npc, result.type, result.item || undefined);
    }
  },

  startBossFight(bossId: string): void {
    ui.hideDialog();
    const challenge = engine.startBossChallenge(bossId);
    if (!challenge) return;

    engine.currentState.currentScreen = "challenge";
    ui.showScreen("challenge");
    ui.renderChallenge(challenge);
    engine.startScenarioTimer();
    ui.startTimerDisplay();
  },

  startRoomChallenges(): void {
    const started = engine.startRoomChallenges();
    if (!started) return;

    engine.currentState.currentScreen = "challenge";
    ui.showScreen("challenge");

    const challenge = engine.getCurrentChallenge();
    if (challenge) {
      ui.renderChallenge(challenge);
      engine.startScenarioTimer();
      ui.startTimerDisplay();
    }
  },

  async submitAnswer(choiceIndex: number): Promise<void> {
    if (!engine.timerActive && engine.timerRemaining <= 0) return;

    engine.stopScenarioTimer();
    ui.stopTimerDisplay();

    const result = engine.processAnswer(choiceIndex);
    if (!result) return;

    const choicesContainer = document.getElementById("choices-container");
    if (choicesContainer) {
      choicesContainer.querySelectorAll(".choice-btn").forEach((btn, idx) => {
        if (idx === choiceIndex) btn.classList.add("selected");
        else btn.classList.add("dimmed");
        (btn as HTMLButtonElement).disabled = true;
      });
    }

    await delay(300);
    await ui.showChoiceReaction(result.reactionType, result.scoresGained);
    await delay(200);
    await ui.showTransition(result.dimension, result.scoresGained, result.reactionType);

    if (result.isLast) {
      if (result.isBoss) {
        const bossZone = engine._findZoneByRoomId(engine.currentState.currentRoomId as string);
        if (bossZone && engine.medallions.includes(`medaillon_${bossZone.id.replace("temple_", "")}`)) {
          ui.showToast("🏅", `Médaillon : ${bossZone.icon} ${bossZone.name}`, bossZone.color);
          if (engine.medallions.length >= 7) {
            setTimeout(() => ui.showToast("🏆", "Temple du Consulting débloqué !", "#EC4899"), 800);
          }
        }
        const lastChallenge = engine.currentChallenges[0];
        if (lastChallenge && lastChallenge.finalBoss) {
          await delay(500);
          ui.playAnalysis();
        } else {
          await delay(500);
          engine.currentState.currentScreen = "world";
          ui.showScreen("world");
          ui.updateWorldView();
        }
      } else {
        ui.showToast("✅", "Défis de la salle complétés !", "#10B981");
        await delay(500);
        engine.currentState.currentScreen = "world";
        ui.showScreen("world");
        ui.updateWorldView();
      }
    } else {
      const challenge = engine.getCurrentChallenge();
      if (challenge) {
        ui.renderChallenge(challenge);
        engine.startScenarioTimer();
        ui.startTimerDisplay();
      }
    }
  },

  async onTimerExpired(): Promise<void> {
    ui.stopTimerDisplay();

    const choicesContainer = document.getElementById("choices-container");
    if (choicesContainer) {
      choicesContainer.querySelectorAll(".choice-btn").forEach(btn => {
        btn.classList.add("dimmed");
        (btn as HTMLButtonElement).disabled = true;
      });
    }

    await ui.showTimeUpOverlay();

    const result = engine.processAnswer(0, true);
    if (!result) return;

    await delay(200);
    await ui.showTransition(result.dimension, result.scoresGained, result.reactionType);

    if (result.isLast) {
      if (result.isBoss) {
        const bossZone = engine._findZoneByRoomId(engine.currentState.currentRoomId as string);
        if (bossZone && engine.medallions.includes(`medaillon_${bossZone.id.replace("temple_", "")}`)) {
          ui.showToast("🏅", `Médaillon : ${bossZone.icon} ${bossZone.name}`, bossZone.color);
          if (engine.medallions.length >= 7) {
            setTimeout(() => ui.showToast("🏆", "Temple du Consulting débloqué !", "#EC4899"), 800);
          }
        }
        const lastChallenge = engine.currentChallenges[0];
        if (lastChallenge && lastChallenge.finalBoss) {
          await delay(500);
          ui.playAnalysis();
        } else {
          await delay(500);
          engine.currentState.currentScreen = "world";
          ui.showScreen("world");
          ui.updateWorldView();
        }
      } else {
        ui.showToast("✅", "Défis de la salle complétés !", "#10B981");
        await delay(500);
        engine.currentState.currentScreen = "world";
        ui.showScreen("world");
        ui.updateWorldView();
      }
    } else {
      const challenge = engine.getCurrentChallenge();
      if (challenge) {
        ui.renderChallenge(challenge);
        engine.startScenarioTimer();
        ui.startTimerDisplay();
      }
    }
  },

  showResults(): void {
    const diagnosis = engine.generateDiagnosis();
    ui.renderResults(diagnosis);
  },

  restart(): void {
    engine.resetState();
    world.destroy();
    const layer = document.getElementById("ambient-layer");
    if (layer) layer.classList.remove("active");
    const tutorial = document.getElementById("tutorial-overlay");
    if (tutorial) tutorial.classList.remove("active");
    const zoneOverlay = document.getElementById("zone-transition-overlay");
    if (zoneOverlay) zoneOverlay.classList.remove("active");
    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) toastContainer.innerHTML = "";
    ui.showScreen("title");
  }
};

world.setCallbacks({
  onInteract: (npcId: string) => Game.interactNPC(npcId),
  onDoor: (direction: string) => Game.movePlayer(direction),
  onStartChallenges: () => Game.startRoomChallenges(),
  onTimerExpired: () => Game.onTimerExpired(),
  onUpdateView: () => ui.updateWorldView()
});

(window as any).Game = Game;

document.addEventListener("DOMContentLoaded", () => Game.init());

document.addEventListener("keydown", (e: KeyboardEvent) => {
  if (engine.currentState.currentScreen === "challenge" && engine.timerActive) {
    let idx = -1;
    if (e.key === "a" || e.key === "A") idx = 0;
    else if (e.key === "b" || e.key === "B") idx = 1;
    else if (e.key === "c" || e.key === "C") idx = 2;
    else if (e.key === "d" || e.key === "D") idx = 3;
    if (idx >= 0) {
      const btns = document.querySelectorAll("#choices-container .choice-btn");
      if (btns[idx] && !(btns[idx] as HTMLButtonElement).disabled) {
        e.preventDefault();
        Game.submitAnswer(idx);
      }
    }
  }
});

export { Game, engine, world, ui };
