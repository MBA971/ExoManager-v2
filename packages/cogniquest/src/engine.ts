import { EngineBase } from "@exomanager/core";
import type { Answer, GameState } from "@exomanager/core";
import { GAME_DATA } from "./data";

export interface CQChoice {
  text: string;
  scores: Record<string, number>;
}

export interface CQChallenge {
  id: string;
  title: string;
  context: string;
  dimension: string;
  challengeKey: string;
  visual: string;
  choices: CQChoice[];
  isBoss?: boolean;
  finalBoss?: boolean;
}

export interface CQRoom {
  id: string;
  name: string;
  x: number;
  y: number;
  exits: Record<string, string>;
  npcs: string[];
  items: string[];
  challenges: string[];
  boss?: boolean;
  finalBoss?: boolean;
}

export interface CQZone {
  id: string;
  name: string;
  icon: string;
  color: string;
  desc: string;
  requiredKey: string | null;
  lockedRoom?: string;
  requiredKeyForLocked?: string;
  rooms: CQRoom[];
  floorColor: string;
  wallColor: string;
}

export interface CQNpcResult {
  npc: { name: string; icon: string; greeting: string; dialogues: string[] };
  type: string;
  bossId?: string;
  item?: string;
}

export interface CQSubmitResult {
  dimension: string;
  scoresGained: Record<string, number>;
  totalScore: number;
  reactionType: string;
  timedOut: boolean;
  isLast: boolean;
  isBoss: boolean;
}

const SCENARIO_COUNT = 3;
const TIMER_SECONDS = 45;
const DIMENSIONS = GAME_DATA.dimensions.map(d => d.id);

export class CQEngine extends EngineBase {
  playerX: number = 320;
  playerY: number = 240;
  medallions: string[] = [];
  zonesCompleted: string[] = [];
  currentChallengeIndex: number = 0;
  currentChallenges: CQChallenge[] = [];
  currentBossId: string | null = null;
  timerRemaining: number = 0;
  timerActive: boolean = false;
  protected timerInterval: ReturnType<typeof setInterval> | undefined = undefined;
  npcsSpokenTo: Set<string> = new Set();
  roomsVisited: Set<string> = new Set(["hub_center"]);
  roomsCompleted: Set<string> = new Set();
  doorsUnlocked: Set<string> = new Set();
  timedOutScenarios: number = 0;
  fastAnswers: number = 0;
  tutorialSeen: boolean = false;
  private static _tutorialSeenGlobally: boolean = false;

  constructor() {
    super({
      appId: "cogniquest",
      version: "0.1.0",
      storageKey: "cogniquest_history",
      initialState: {
        currentScreen: "title",
        currentZoneId: "hub",
        currentRoomId: "hub_center"
      }
    });
    this.resetState();
  }

  resetState(): void {
    this.stopScenarioTimer();
    this.state.scores = {};
    this.state.maxScores = {};
    DIMENSIONS.forEach(d => {
      this.state.scores[d] = 0;
      this.state.maxScores[d] = 0;
    });
    this.state.answers = [];
    this.state.inventory = [];
    this.state.consequences = [];
    this.state.completedZones = [];
    this.state.currentScreen = "title";
    this.state.currentZoneId = "hub";
    this.state.currentRoomId = "hub_center";
    this.state.totalScenarios = 0;
    this.state.currentScenarioIndex = 0;
    this.playerX = 320;
    this.playerY = 240;
    this.medallions = [];
    this.zonesCompleted = [];
    this.currentChallengeIndex = 0;
    this.currentChallenges = [];
    this.currentBossId = null;
    this.timerRemaining = 0;
    this.timerActive = false;
    this.timedOutScenarios = 0;
    this.fastAnswers = 0;
    this.npcsSpokenTo = new Set();
    this.roomsVisited = new Set(["hub_center"]);
    this.roomsCompleted = new Set();
    this.doorsUnlocked = new Set();
    this.tutorialSeen = false;
    this.state.showTutorial = !CQEngine._tutorialSeenGlobally;
  }

  static dismissTutorialGlobal(): void {
    CQEngine._tutorialSeenGlobally = true;
  }

  movePlayer(direction: string): { moved: boolean; room: CQRoom; zone: CQZone } | { blocked: boolean; message: string } | null {
    const room = this._getCurrentRoom();
    if (!room || !room.exits[direction]) return null;

    const nextRoomId = room.exits[direction];
    const nextRoom = this._findRoomById(nextRoomId);
    if (!nextRoom) return null;

    const zone = this._findZoneByRoomId(nextRoomId);
    if (!zone) return null;

    if (zone.id === "temple_consulting" && !this.canEnterFinalTemple()) {
      return { blocked: true, message: "Il vous faut les 7 médaillons pour entrer dans le Temple du Consulting." };
    }

    if (zone.requiredKeyForLocked && zone.lockedRoom === nextRoomId) {
      if (!this.state.inventory.includes(zone.requiredKeyForLocked)) {
        return { blocked: true, message: `Porte verrouillée. Il vous faut : ${zone.requiredKeyForLocked.replace(/_/g, " ")}` };
      }
    }

    const prevZoneId = this.state.currentZoneId as string;
    if (prevZoneId !== zone.id) {
      this.state.currentZoneId = zone.id;
    }

    this.state.currentRoomId = nextRoomId;
    this.roomsVisited.add(nextRoomId);
    this.playerX = nextRoom.x;
    this.playerY = nextRoom.y;
    return { moved: true, room: nextRoom, zone };
  }

  interactNPC(npcId: string): CQNpcResult | null {
    const npc = (GAME_DATA.npcs as unknown as Record<string, { name: string; icon: string; greeting: string; dialogues: string[] }>)[npcId];
    if (!npc) return null;

    this.npcsSpokenTo.add(npcId);

    if (npcId.startsWith("gardien_")) {
      const room = this._getCurrentRoom();
      if (room && room.items && room.items.length > 0) {
        for (const item of room.items) {
          if (item.startsWith("cle_") && !this.state.inventory.includes(item)) {
            this.state.inventory.push(item);
            this.doorsUnlocked.add(item);
            return { npc, type: "key_received", item };
          }
        }
      }
      return { npc, type: "greeting" };
    }

    if (npcId.startsWith("boss_")) {
      return { npc, type: "boss", bossId: npcId };
    }

    return { npc, type: "dialogue" };
  }

  startRoomChallenges(): boolean {
    const room = this._getCurrentRoom();
    if (!room || !room.challenges || room.challenges.length === 0) return false;
    if (this.roomsCompleted.has(room.id)) return false;
    this.currentChallenges = this._generateChallenges(room.challenges);
    this.currentChallengeIndex = 0;
    this.state.totalScenarios = this.currentChallenges.length;
    this._calculateMaxScores(this.currentChallenges.length);
    return true;
  }

  startBossChallenge(bossId: string): CQChallenge | null {
    const bossData = (GAME_DATA.bossChallenges as unknown as Record<string, { title: string; desc: string; dimension: string; choices: CQChoice[] }>)[bossId];
    if (!bossData) return null;

    const room = this._getCurrentRoom();
    const isFinal = room && room.finalBoss;

    this.currentBossId = bossId;
    this.currentChallenges = [{
      id: `boss_${bossId}`,
      title: bossData.title,
      context: bossData.desc,
      dimension: bossData.dimension,
      challengeKey: "boss",
      visual: "boss",
      choices: bossData.choices,
      isBoss: true,
      finalBoss: isFinal || false
    }];
    this.currentChallengeIndex = 0;
    this.state.totalScenarios = 1;
    this._calculateMaxScores(1);
    return this.currentChallenges[0];
  }

  processAnswer(choiceIndex: number, timedOut: boolean = false): CQSubmitResult | null {
    const challenge = this.getCurrentChallenge();
    if (!challenge) return null;

    this.stopScenarioTimer();

    const choice: CQChoice = timedOut
      ? { text: "(Temps écoulé)", scores: Object.fromEntries(DIMENSIONS.map(d => [d, 0])) }
      : challenge.choices[choiceIndex];

    const timeTaken = TIMER_SECONDS - this.timerRemaining;
    if (!timedOut && timeTaken <= 10) this.fastAnswers++;
    if (timedOut) this.timedOutScenarios++;

    super.submitAnswer({
      scenarioId: challenge.id,
      scenarioTitle: challenge.title,
      dimension: challenge.dimension,
      choiceIndex: timedOut ? -1 : choiceIndex,
      choiceText: choice.text,
      scores: { ...choice.scores },
      timedOut,
      timeTaken,
      isBoss: challenge.isBoss || false
    });

    this.currentChallengeIndex++;

    const totalScore = Object.values(choice.scores).reduce((a, b) => a + b, 0);
    let reactionType: string;
    if (timedOut) reactionType = "poor";
    else if (totalScore >= 5) reactionType = "positive";
    else if (totalScore >= 3) reactionType = "good";
    else if (totalScore >= 2) reactionType = "neutral";
    else if (totalScore >= 1) reactionType = "weak";
    else reactionType = "poor";

    const isLast = this.currentChallengeIndex >= this.state.totalScenarios;

    if (isLast && !challenge.isBoss) {
      this.roomsCompleted.add(this.state.currentRoomId as string);
    }

    if (isLast && challenge.isBoss) {
      const bossZone = this._findZoneByRoomId(this.state.currentRoomId as string);
      if (bossZone) {
        const medallionId = `medaillon_${bossZone.id.replace("temple_", "")}`;
        if (!this.medallions.includes(medallionId)) {
          this.medallions.push(medallionId);
        }
        if (!this.zonesCompleted.includes(bossZone.id)) {
          this.zonesCompleted.push(bossZone.id);
        }
      }
    }

    return {
      dimension: challenge.dimension,
      scoresGained: choice.scores,
      totalScore,
      reactionType,
      timedOut,
      isLast,
      isBoss: challenge.isBoss || false
    };
  }

  canEnterFinalTemple(): boolean {
    return this.medallions.length >= 7;
  }

  getCurrentChallenge(): CQChallenge | null {
    return this.currentChallengeIndex < this.currentChallenges.length
      ? this.currentChallenges[this.currentChallengeIndex]
      : null;
  }

  getProgress(): number {
    return this.state.totalScenarios > 0 ? this.currentChallengeIndex / this.state.totalScenarios : 0;
  }

  startScenarioTimer(): void {
    this.stopScenarioTimer();
    this.timerRemaining = TIMER_SECONDS;
    this.timerActive = true;
    this.timerInterval = setInterval(() => {
      this.timerRemaining--;
      if (this.timerRemaining <= 0) {
        this.timerRemaining = 0;
        this.timerActive = false;
        this.stopScenarioTimer();
        this.timedOutScenarios++;
      }
    }, 1000);
  }

  stopScenarioTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
    this.timerActive = false;
  }

  getTimerInfo(): { remaining: number; total: number; progress: number; isUrgent: boolean; isCritical: boolean } {
    return {
      remaining: this.timerRemaining,
      total: TIMER_SECONDS,
      progress: this.timerRemaining / TIMER_SECONDS,
      isUrgent: this.timerRemaining <= 10,
      isCritical: this.timerRemaining <= 5
    };
  }

  generateDiagnosis(): Record<string, unknown> {
    const percentages: Record<string, number> = {};
    Object.keys(this.state.scores).forEach(dim => {
      const max = this.state.maxScores[dim] || 1;
      percentages[dim] = Math.round((this.state.scores[dim] / max) * 100);
    });

    const profileDiagnoses: Record<string, { percentage: number; level: string; title: string; description: string; actions: string[] }> = {};
    Object.keys(percentages).forEach(dim => {
      const pct = percentages[dim];
      let level: string;
      if (pct >= 70) level = "high";
      else if (pct >= 40) level = "medium";
      else level = "low";

      const profile = (GAME_DATA.profiles as unknown as Record<string, Record<string, { title: string; description: string; actions: string[] }>>)[dim];
      if (profile && profile[level]) {
        profileDiagnoses[dim] = { percentage: pct, level, ...profile[level] };
      } else {
        profileDiagnoses[dim] = { percentage: pct, level, title: "Inconnu", description: "Données insuffisantes.", actions: [] };
      }
    });

    const sortedDimensions = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
    const strongest = sortedDimensions[0];
    const weakest = sortedDimensions[sortedDimensions.length - 1];
    const avgScore = Math.round(Object.values(percentages).reduce((a, b) => a + b, 0) / Object.values(percentages).length);

    let overallType: string;
    if (avgScore >= 70) overallType = "exceptionnel";
    else if (avgScore >= 50) overallType = "prometteur";
    else if (avgScore >= 30) overallType = "en_developpement";
    else overallType = "en_urgence";

    const overallTitles: Record<string, string> = {
      exceptionnel: "Légende Cognitive",
      prometteur: "Héros en Devenir",
      en_developpement: "Apprenti Explorateur",
      en_urgence: "Éveil Nécessaire"
    };
    const overallDescriptions: Record<string, string> = {
      exceptionnel: "Vous avez conquis le monde cognitif. Votre profil combine maîtrise logique, intelligence émotionnelle et expertise consulting avec une rare élégance.",
      prometteur: "Des fondations solides sont en place. Les temples conquis montrent votre potentiel — les restants révèlent vos axes de progression.",
      en_developpement: "Votre quête est encore fraîche. Plusieurs dimensions nécessitent un renforcement ciblé. Le chemin est long mais clair.",
      en_urgence: "Les défis du monde cognitif vous ont mis à l'épreuve. Un accompagnement immédiat et un plan intensif sont recommandés."
    };

    const priorityActions: Array<{ dimension: string; dimensionName: string; dimensionIcon: string; priority: string; action: string }> = [];
    Object.entries(profileDiagnoses)
      .sort((a, b) => a[1].percentage - b[1].percentage)
      .forEach(([dim, diagnosis]) => {
        if (diagnosis.level !== "high") {
          diagnosis.actions.slice(0, 2).forEach(action => {
            const dimData = GAME_DATA.dimensions.find(d => d.id === dim);
            priorityActions.push({
              dimension: dim,
              dimensionName: dimData ? dimData.name : dim,
              dimensionIcon: dimData ? dimData.icon : "?",
              priority: diagnosis.level === "low" ? "haute" : "moyenne",
              action
            });
          });
        }
      });

    return {
      overallType,
      overallTitle: overallTitles[overallType],
      overallDescription: overallDescriptions[overallType],
      overallScore: avgScore,
      percentages,
      profileDiagnoses,
      strongest: { dimension: strongest[0], percentage: strongest[1] },
      weakest: { dimension: weakest[0], percentage: weakest[1] },
      priorityActions,
      answers: this.state.answers,
      scores: this.state.scores,
      medallions: this.medallions,
      zonesCompleted: this.zonesCompleted,
      timedOutCount: this.timedOutScenarios,
      fastAnswerCount: this.fastAnswers,
      avgTimeTaken: this.state.answers.length > 0
        ? Math.round(this.state.answers.reduce((sum: number, a: Answer) => sum + a.timeTaken, 0) / this.state.answers.length)
        : 0
    };
  }

  getMedallionInfo(): Array<{ id: string; icon: string; name: string; zoneId: string }> {
    return [
      { id: "medaillon_logique", icon: "🔮", name: "Logique", zoneId: "temple_logique" },
      { id: "medaillon_emotion", icon: "❤️", name: "Émotion", zoneId: "temple_emotion" },
      { id: "medaillon_metacognition", icon: "🎭", name: "Métacog.", zoneId: "temple_metacognition" },
      { id: "medaillon_creativite", icon: "💡", name: "Créativité", zoneId: "temple_creativite" },
      { id: "medaillon_resolution", icon: "🧩", name: "Résolution", zoneId: "temple_resolution" },
      { id: "medaillon_attention", icon: "👁️", name: "Attention", zoneId: "temple_attention" },
      { id: "medaillon_ultime", icon: "👑", name: "Suprême", zoneId: "temple_consulting" }
    ];
  }

  get currentState(): GameState & { showTutorial?: boolean } { return this.state as GameState & { showTutorial?: boolean }; }

  _getCurrentRoom(): CQRoom | null {
    return this._findRoomById(this.state.currentRoomId as string);
  }

  _findRoomById(roomId: string): CQRoom | null {
    for (const zone of GAME_DATA.zones) {
      const room = zone.rooms.find(r => r.id === roomId);
      if (room) return room as unknown as CQRoom;
    }
    return null;
  }

  _findZoneByRoomId(roomId: string): CQZone | null {
    for (const zone of GAME_DATA.zones) {
      if (zone.rooms.find(r => r.id === roomId)) return zone as unknown as CQZone;
    }
    return null;
  }

  _isExitLocked(roomId: string, direction: string): boolean {
    const room = this._findRoomById(roomId);
    if (!room || !room.exits[direction]) return false;

    const nextRoomId = room.exits[direction];
    const zone = this._findZoneByRoomId(nextRoomId);
    if (!zone) return false;

    if (zone.id === "temple_consulting" && !this.canEnterFinalTemple()) return true;
    if (zone.requiredKeyForLocked && zone.lockedRoom === nextRoomId) {
      if (!this.state.inventory.includes(zone.requiredKeyForLocked)) return true;
    }
    return false;
  }

  private _generateChallenges(challengeKeys: string[]): CQChallenge[] {
    const challenges: CQChallenge[] = [];
    const shuffledKeys = this._shuffle([...challengeKeys]);
    const count = Math.min(SCENARIO_COUNT, shuffledKeys.length);
    const selectedKeys = shuffledKeys.slice(0, count);

    while (selectedKeys.length < SCENARIO_COUNT) {
      selectedKeys.push(challengeKeys[Math.floor(Math.random() * challengeKeys.length)]);
    }

    const finalKeys = this._shuffle(selectedKeys).slice(0, SCENARIO_COUNT);
    const dimensionDist = this._shuffle([...GAME_DATA.dimensions]);

    finalKeys.forEach((key, idx) => {
      const templates = (GAME_DATA.scenarioTemplates as unknown as Record<string, Array<{ title: string; desc: string; visual: string; dimension?: string }>>)[key];
      if (!templates || templates.length === 0) return;

      const template = templates[Math.floor(Math.random() * templates.length)];
      const forcedDim = idx < dimensionDist.length ? dimensionDist[idx].id : dimensionDist[idx % dimensionDist.length].id;
      const dimension = template.dimension || forcedDim;

      const choices = this._generateChoices(dimension);

      challenges.push({
        id: `gen_${idx}`,
        title: template.title,
        context: template.desc,
        dimension,
        challengeKey: key,
        visual: template.visual || "default",
        choices
      });
    });

    return challenges;
  }

  private _generateChoices(dimension: string): CQChoice[] {
    const allStyles = GAME_DATA.choiceStyles as unknown as Record<string, Array<{ prefix: string; patterns: string[] }>>;
    const dimNames = Object.keys(allStyles);
    const primaryStyle = allStyles[dimension];
    const choices: CQChoice[] = [];
    const usedPrefixes = new Set<string>();

    choices.push(this._buildChoice(primaryStyle, dimension, 3, usedPrefixes));

    const otherDims = this._shuffle(dimNames.filter(d => d !== dimension));
    const highStyle = allStyles[otherDims[0]];
    choices.push(this._buildChoice(highStyle, otherDims[0], 2, usedPrefixes));

    const medStyle = allStyles[otherDims[1]];
    choices.push(this._buildChoice(medStyle, otherDims[1], 1, usedPrefixes));

    const weakDims = otherDims.slice(2);
    const weakDim = weakDims[Math.floor(Math.random() * weakDims.length)];
    const weakStyle = allStyles[weakDim];
    choices.push(this._buildChoice(weakStyle, weakDim, 0, usedPrefixes));

    return this._shuffle(choices);
  }

  private _buildChoice(styleSet: Array<{ prefix: string; patterns: string[] }>, primaryDim: string, primaryScore: number, usedPrefixes: Set<string>): CQChoice {
    const available = styleSet.filter(s => !usedPrefixes.has(s.prefix));
    const chosenStyle = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : styleSet[Math.floor(Math.random() * styleSet.length)];

    usedPrefixes.add(chosenStyle.prefix);
    const pattern = chosenStyle.patterns[Math.floor(Math.random() * chosenStyle.patterns.length)];
    const text = `${chosenStyle.prefix} : ${pattern.charAt(0).toLowerCase() + pattern.slice(1)}`;

    const scores: Record<string, number> = {};
    GAME_DATA.dimensions.forEach(dim => { scores[dim.id] = 0; });
    scores[primaryDim] = primaryScore;

    if (primaryScore >= 2) {
      const others = GAME_DATA.dimensions.filter(d => d.id !== primaryDim);
      const bonus1 = others[Math.floor(Math.random() * others.length)];
      scores[bonus1.id] = Math.min(2, Math.floor(Math.random() * 2) + 1);
    }
    if (primaryScore >= 3) {
      const remaining = GAME_DATA.dimensions.filter(d => d.id !== primaryDim && scores[d.id] === 0);
      if (remaining.length > 0) {
        const bonus2 = remaining[Math.floor(Math.random() * remaining.length)];
        scores[bonus2.id] = 1;
      }
    }

    return { text, scores };
  }

  private _calculateMaxScores(count: number): void {
    GAME_DATA.dimensions.forEach(dim => {
      this.state.maxScores[dim.id] = (this.state.maxScores[dim.id] || 0) + count * 3;
    });
  }

  private _shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
