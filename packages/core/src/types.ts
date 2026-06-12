export type DimensionId = string;

export const KNOWN_DIMENSIONS = [
  "leadership", "communication", "empathie", "strategie", "adaptabilite",
  "logique", "emotionnelle", "metacognition", "creativite", "resolution",
  "attention", "resilience", "negociation", "expertise"
] as const;

export interface Dimension {
  id: DimensionId;
  name: string;
  icon: string;
  color: string;
}

export interface Choice {
  text: string;
  scores: Record<string, number>;
  reaction?: ReactionType;
  consequence?: string;
  npcReply?: string;
  id?: string | number;
  feedback?: string;
}

export interface Scenario {
  id: string;
  title: string;
  context: string;
  dimension?: DimensionId;
  challengeKey?: string;
  visual?: string;
  choices: Choice[];
  isBoss?: boolean;
  finalBoss?: boolean;
  companyId?: string | number;
  description?: string;
}

export type ReactionType = "positive" | "good" | "neutral" | "weak" | "poor";

export interface Reaction {
  icon: string;
  color: string;
  label: string;
}

export const REACTIONS: Record<ReactionType, Reaction> = {
  positive: { icon: "✨", color: "#4ECB71", label: "Excellent choix !" },
  good: { icon: "👍", color: "#00D9FF", label: "Bon réflexe" },
  neutral: { icon: "🤔", color: "#FFD93D", label: "Peut mieux faire" },
  weak: { icon: "⚠️", color: "#FF9F43", label: "Réflexe à revoir" },
  poor: { icon: "🔴", color: "#FF6B6B", label: "Point critique" }
};

export interface Answer {
  scenarioId: string;
  scenarioTitle: string;
  dimension: DimensionId;
  choiceIndex: number;
  choiceText: string;
  scores: Record<string, number>;
  timedOut: boolean;
  timeTaken: number;
  isBoss?: boolean;
  consequences?: string[];
}

export type Screen = string;

export interface GameState {
  currentScreen: Screen;
  scores: Record<string, number>;
  maxScores: Record<string, number>;
  answers: Answer[];
  inventory: string[];
  consequences: string[];
  completedZones: string[];
  currentZoneId?: string;
  currentRoomId?: string;
  timerRemaining: number;
  timerActive: boolean;
  timedOutScenarios: number;
  fastAnswers: number;
  totalScenarios: number;
  currentScenarioIndex: number;
  currentCompany?: string | number;
  currentScenario?: string | number;
  showTutorial?: boolean;
}

export interface DiagnosisResult {
  overallType: string;
  overallTitle: string;
  overallDescription: string;
  overallScore: number;
  percentages: Record<string, number>;
  profileDiagnoses: Record<string, ProfileDiagnosis>;
  strongest: { dimension: string; percentage: number };
  weakest: { dimension: string; percentage: number };
  priorityActions: PriorityAction[];
  answers: Answer[];
  scores: Record<string, number>;
}

export interface ProfileDiagnosis {
  percentage: number;
  level: "high" | "medium" | "low";
  title: string;
  description: string;
  actions: string[];
}

export interface PriorityAction {
  dimension: string;
  dimensionName: string;
  dimensionIcon: string;
  priority: "haute" | "moyenne" | "basse";
  action: string;
}

export interface Company {
  id: string;
  name: string;
  icon: string;
  color: string;
  tagline: string;
  illustration: string;
  context: string;
  challenges: string[];
}

export interface NPC {
  name: string;
  icon: string;
  greeting: string;
  dialogues: string[];
  role?: string;
  avatar?: string;
  color?: string;
  lines?: Array<{ type: string; text: string }>;
}

export interface Room {
  id: string;
  name: string;
  location?: string;
  narrative?: string;
  scene?: string;
  exits?: Record<string, string>;
  npcs?: string[];
  items?: string[];
  challenges?: string[];
  boss?: boolean;
  finalBoss?: boolean;
  isBoss?: boolean;
  npc?: NPC;
  choices?: Choice[];
  visual?: string;
}

export interface Zone {
  id: string;
  name: string;
  icon: string;
  color: string;
  desc: string;
  requiredKey?: string;
  rooms: Room[];
  floorColor?: string;
  wallColor?: string;
}

export interface Item {
  id: string;
  name: string;
  icon: string;
  desc: string;
}

export interface Dungeon {
  id: string;
  name: string;
  dimension: DimensionId;
  icon: string;
  color: string;
  description: string;
  difficulty: string;
  roomsCount: number;
  locked: boolean;
}

export interface WorldData {
  dimensions: Dimension[];
  companies?: Company[];
  zones?: Zone[];
  npcs?: Record<string, NPC>;
  scenarioTemplates?: Record<string, Scenario[]>;
  choiceStyles?: Record<string, Array<{ prefix: string; patterns: string[] }>>;
  profiles?: Record<string, Record<"low" | "medium" | "high", ProfileDiagnosis>>;
  reactionTypes?: Record<ReactionType, Reaction>;
  analysisSteps?: Array<{ text: string; delay: number }>;
  items?: Item[];
  dungeons?: Dungeon[];
  rooms?: Record<string, Room[]>;
  consequenceMap?: Record<string, { trustDelta?: number; teamMorale?: number; clientTrust?: number; ceoTrust?: number; label: string }>;
  world?: {
    name: string;
    tagline: string;
    backstory: string;
    character: string;
  };
  bossChallenges?: Record<string, BossChallenge>;
}

export interface BossChallenge {
  title: string;
  desc: string;
  dimension: DimensionId;
  choices: Array<{ text: string; scores: Record<DimensionId, number> }>;
}