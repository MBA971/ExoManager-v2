import {
  Dimension,
  DimensionId,
  Answer,
  ProfileDiagnosis,
  PriorityAction,
  DiagnosisResult,
  GameState
} from "../types";

export interface DiagnosisConfig {
  dimensions: Dimension[];
  profiles?: Record<string, Record<"low" | "medium" | "high", ProfileDiagnosis>>;
  maxScores?: Record<string, number>;
  thresholds?: {
    high: number;
    medium: number;
  };
  overallThresholds?: {
    exceptional: number;
    promising: number;
    developing: number;
  };
  overallTitles?: Record<string, string>;
  overallDescriptions?: Record<string, string>;
}

const DEFAULTS = {
  thresholds: { high: 70, medium: 40 },
  overallThresholds: { exceptional: 70, promising: 50, developing: 30 },
  overallTitles: {
    exceptional: "Exceptionnel",
    promising: "Prometteur",
    developing: "En Développement",
    urgent: "En Urgence"
  },
  overallDescriptions: {
    exceptional: "Profil d'excellence. Continuez à affiner et transmettre votre expertise.",
    promising: "Solides bases en place. Des zones de progression significatives existent.",
    developing: "Plusieurs dimensions nécessitent une attention. Un plan structuré est indispensable.",
    urgent: "Lacunes critiques identifiées. Accompagnement immédiat recommandé."
  }
};

export class DiagnosisEngine {
  private dimensions: Dimension[];
  private profiles: Record<string, Record<"low" | "medium" | "high", ProfileDiagnosis>>;
  private maxScores: Record<string, number>;
  private thresholds: { high: number; medium: number };
  private overallThresholds: { exceptional: number; promising: number; developing: number };
  private overallTitles: Record<string, string>;
  private overallDescriptions: Record<string, string>;

  constructor(config: DiagnosisConfig) {
    this.dimensions = config.dimensions;
    this.profiles = config.profiles ?? {};
    this.maxScores = config.maxScores ?? {};
    this.thresholds = config.thresholds ?? { ...DEFAULTS.thresholds };
    this.overallThresholds = config.overallThresholds ?? { ...DEFAULTS.overallThresholds };
    this.overallTitles = config.overallTitles ?? { ...DEFAULTS.overallTitles };
    this.overallDescriptions = config.overallDescriptions ?? { ...DEFAULTS.overallDescriptions };
  }

  diagnose(state: GameState): DiagnosisResult {
    const percentages = this.calculatePercentages(state);
    const profileDiagnoses = this.buildProfileDiagnoses(percentages);
    const sorted = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];
    const allValues = Object.values(percentages);
    const avgScore = allValues.length > 0
      ? Math.round(allValues.reduce((a, b) => a + b, 0) / allValues.length)
      : 0;
    const overallType = this.getOverallType(avgScore);

    return {
      overallType,
      overallTitle: this.overallTitles[overallType] ?? "Inconnu",
      overallDescription: this.overallDescriptions[overallType] ?? "",
      overallScore: avgScore,
      percentages,
      profileDiagnoses,
      strongest: { dimension: strongest[0], percentage: strongest[1] },
      weakest: { dimension: weakest[0], percentage: weakest[1] },
      priorityActions: this.buildPriorityActions(profileDiagnoses),
      answers: state.answers,
      scores: { ...state.scores }
    };
  }

  private calculatePercentages(state: GameState): Record<string, number> {
    const percentages: Record<string, number> = {};

    this.dimensions.forEach(dim => {
      const score = state.scores[dim.id] ?? 0;
      const max = this.maxScores[dim.id] ?? state.maxScores[dim.id] ?? this.estimateMaxScore(state, dim.id);
      percentages[dim.id] = max > 0 ? Math.round((score / max) * 100) : 0;
    });

    return percentages;
  }

  private estimateMaxScore(state: GameState, dimensionId: string): number {
    if (state.totalScenarios > 0) {
      return state.totalScenarios * 3;
    }
    if (state.answers.length > 0) {
      return state.answers.length * 3;
    }
    return 1;
  }

  private buildProfileDiagnoses(percentages: Record<string, number>): Record<string, ProfileDiagnosis> {
    const result: Record<string, ProfileDiagnosis> = {};

    this.dimensions.forEach(dim => {
      const pct = percentages[dim.id] ?? 0;
      let level: "high" | "medium" | "low";

      if (pct >= this.thresholds.high) level = "high";
      else if (pct >= this.thresholds.medium) level = "medium";
      else level = "low";

      const profile = this.profiles[dim.id]?.[level];
      if (profile) {
        result[dim.id] = {
          ...profile,
          percentage: pct,
          level
        };
      } else {
        result[dim.id] = {
          percentage: pct,
          level,
          title: "Inconnu",
          description: "Données insuffisantes pour ce profil.",
          actions: []
        };
      }
    });

    return result;
  }

  private buildPriorityActions(profileDiagnoses: Record<string, ProfileDiagnosis>): PriorityAction[] {
    const actions: PriorityAction[] = [];

    Object.entries(profileDiagnoses)
      .sort((a, b) => a[1].percentage - b[1].percentage)
      .forEach(([dim, diagnosis]) => {
        if (diagnosis.level !== "high") {
          diagnosis.actions.slice(0, 2).forEach(action => {
            const dimData = this.dimensions.find(d => d.id === dim);
            actions.push({
              dimension: dim,
              dimensionName: dimData?.name ?? dim,
              dimensionIcon: dimData?.icon ?? "?",
              priority: diagnosis.level === "low" ? "haute" : "moyenne",
              action
            });
          });
        }
      });

    return actions;
  }

  private getOverallType(avgScore: number): string {
    if (avgScore >= this.overallThresholds.exceptional) return "exceptional";
    if (avgScore >= this.overallThresholds.promising) return "promising";
    if (avgScore >= this.overallThresholds.developing) return "developing";
    return "urgent";
  }

  static createForExoManager(): DiagnosisEngine {
    const dimensions: Dimension[] = [
      { id: "leadership", name: "Leadership", icon: "👑", color: "#FFD93D" },
      { id: "communication", name: "Communication", icon: "💬", color: "#6C63FF" },
      { id: "empathie", name: "Empathie", icon: "❤️", color: "#FF6B6B" },
      { id: "strategie", name: "Stratégie", icon: "♟️", color: "#00D9FF" },
      { id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#4ECB71" }
    ];

    return new DiagnosisEngine({ dimensions });
  }

  static createForCogniQuest(): DiagnosisEngine {
    const dimensions: Dimension[] = [
      { id: "logique", name: "Logique", icon: "🔮", color: "#A855F7" },
      { id: "emotionnelle", name: "Intelligence Émotionnelle", icon: "❤️", color: "#F43F5E" },
      { id: "metacognition", name: "Métacognition", icon: "🎭", color: "#F59E0B" },
      { id: "creativite", name: "Créativité", icon: "💡", color: "#10B981" },
      { id: "resolution", name: "Résolution", icon: "🧩", color: "#3B82F6" },
      { id: "attention", name: "Attention", icon: "👁️", color: "#8B5CF6" },
      { id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#06B6D4" },
      { id: "leadership", name: "Leadership", icon: "👑", color: "#EC4899" },
      { id: "strategie", name: "Stratégie", icon: "♟️", color: "#F97316" },
      { id: "resilience", name: "Résilience", icon: "🛡️", color: "#14B8A6" },
      { id: "negociation", name: "Négociation", icon: "🤝", color: "#EAB308" },
      { id: "expertise", name: "Expertise", icon: "📜", color: "#64748B" }
    ];

    return new DiagnosisEngine({ dimensions });
  }
}