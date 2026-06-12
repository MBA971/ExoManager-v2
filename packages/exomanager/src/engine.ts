import { EngineBase } from "@exomanager/core";
import { GAME_DATA } from "./data";
import type { Answer, Choice as CoreChoice } from "@exomanager/core";

export interface ScenarioChoice {
  text: string;
  scores: Record<string, number>;
  primaryDimension: string;
}

export interface GeneratedScenario {
  id: string;
  title: string;
  context: string;
  dimension: string;
  challengeKey: string;
  choices: ScenarioChoice[];
}

export interface DiagnosisExtra {
  companyName: string;
  companyIcon: string;
  epreuveName: string | null;
  epreuveIcon: string | null;
  timedOutCount: number;
  fastAnswerCount: number;
  avgTimeTaken: number;
}

const SCENARIO_COUNT = 8;
const TIMER_SECONDS = 45;
const DIMENSIONS = GAME_DATA.dimensions.map(d => d.id);

export class ExoEngine extends EngineBase {
  selectedCompany: string | null = null;
  selectedEpreuve: string | null = null;
  generatedScenarios: GeneratedScenario[] = [];
  scenarioIndex: number = 0;
  gameMode: string = "manager";
  timedOutScenarios: number = 0;
  fastAnswers: number = 0;
  timerRemaining: number = 0;
  timerActive: boolean = false;
  onTimerExpired: (() => void) | null = null;
  protected timerInterval: ReturnType<typeof setInterval> | undefined = undefined;

  constructor() {
    super({
      appId: "exomanager",
      version: "0.1.0",
      storageKey: "exomanager_history"
    });
  }

  resetState(): void {
    this.selectedCompany = null;
    this.selectedEpreuve = null;
    this.generatedScenarios = [];
    this.scenarioIndex = 0;
    this.timedOutScenarios = 0;
    this.fastAnswers = 0;
    this.timerRemaining = 0;
    this.timerActive = false;
    this.stopScenarioTimer();
    this.resetGame();
  }

  setMode(mode: string): void {
    this.gameMode = mode;
  }

  selectEpreuve(epreuveId: string | null): void {
    this.selectedEpreuve = epreuveId;
  }

  selectCompany(companyId: string): GeneratedScenario[] {
    this.selectedCompany = companyId;
    this.generatedScenarios = this.generateScenarios(companyId);
    const total = this.generatedScenarios.length;
    this.state.totalScenarios = total;
    this.calculateMaxScores();
    return this.generatedScenarios;
  }

  private generateScenarios(companyId: string): GeneratedScenario[] {
    const company = GAME_DATA.companies.find(c => c.id === companyId);
    if (!company) return [];

    let challenges: string[];
    if (this.selectedEpreuve) {
      const epreuve = GAME_DATA.epreuves.find(e => e.id === this.selectedEpreuve);
      const companyCh = company.challenges;
      const overlap = epreuve ? epreuve.challenges.filter((ch: string) => companyCh.includes(ch)) : [];
      const remaining = epreuve ? epreuve.challenges.filter((ch: string) => !overlap.includes(ch)) : [];
      challenges = [...overlap, ...remaining];
    } else {
      challenges = [...company.challenges];
    }

    const shuffled = this.shuffle(challenges);
    const count = Math.min(SCENARIO_COUNT, shuffled.length);
    const selected = shuffled.slice(0, count);
    while (selected.length < SCENARIO_COUNT) {
      selected.push(challenges[Math.floor(Math.random() * challenges.length)]);
    }
    const finalCh = this.shuffle(selected).slice(0, SCENARIO_COUNT);

    const dimCounts: Record<string, number> = {};
    DIMENSIONS.forEach(d => dimCounts[d] = 0);

    return finalCh.map((key, idx) => {
      const templates = (GAME_DATA as any).scenarioTemplates[key];
      if (!templates || templates.length === 0) return null;

      const template = templates[Math.floor(Math.random() * templates.length)];
      let chosenDim = template.dimension;
      if (!chosenDim) {
        const sorted = Object.entries(dimCounts).sort((a, b) => a[1] - b[1]);
        chosenDim = sorted[0][0];
      }
      if (dimCounts[chosenDim] >= 2) {
        const sorted = Object.entries(dimCounts).sort((a, b) => a[1] - b[1]);
        chosenDim = sorted[0][0];
      }
      dimCounts[chosenDim]++;

      return {
        id: `gen_${idx}`,
        title: template.title,
        context: template.desc,
        dimension: chosenDim,
        challengeKey: key,
        choices: this.generateChoices(chosenDim)
      } as GeneratedScenario;
    }).filter(Boolean) as GeneratedScenario[];
  }

  private generateChoices(dimension: string): ScenarioChoice[] {
    const allStyles = (GAME_DATA as any).choiceStyles as Record<string, Array<{ prefix: string; patterns: string[] }>>;
    const dimNames = Object.keys(allStyles);
    const choices: ScenarioChoice[] = [];
    const usedPrefixes = new Set<string>();
    const shuffledDims = this.shuffle(dimNames);
    const dimInstances = GAME_DATA.dimensions;

    shuffledDims.forEach(dim => {
      const styleSet = allStyles[dim];
      const available = styleSet.filter(s => !usedPrefixes.has(s.prefix));
      const chosen = available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : styleSet[Math.floor(Math.random() * styleSet.length)];
      usedPrefixes.add(chosen.prefix);

      const pattern = chosen.patterns[Math.floor(Math.random() * chosen.patterns.length)];
      const text = `${chosen.prefix} : ${pattern.charAt(0).toLowerCase() + pattern.slice(1)}`;

      const scores: Record<string, number> = {};
      dimInstances.forEach(d => scores[d.id] = 0);
      scores[dim] = dim === dimension ? 3 : (2 - Math.floor(Math.random() * 2));

      const others = dimInstances.filter(d => d.id !== dim);
      const shuffledOthers = this.shuffle(others);
      const bonusCount = 1 + Math.floor(Math.random() * 2);
      for (let b = 0; b < bonusCount && b < shuffledOthers.length; b++) {
        scores[shuffledOthers[b].id] = 1;
      }
      if (Math.random() < 0.3) {
        const penalty = shuffledOthers[shuffledOthers.length - 1];
        scores[penalty.id] = Math.max(0, scores[penalty.id] - 1);
      }

      choices.push({ text, scores, primaryDimension: dim });
    });

    return this.shuffle(choices);
  }

  private calculateMaxScores(): void {
    const max: Record<string, number> = {};
    DIMENSIONS.forEach(d => max[d] = 0);
    this.generatedScenarios.forEach(sc => {
      DIMENSIONS.forEach(dim => {
        const best = Math.max(...sc.choices.map(c => c.scores[dim] || 0));
        max[dim] += best;
      });
    });
    Object.assign(this.state.maxScores, max);
  }

  getCurrentScenario(): GeneratedScenario | null {
    return this.scenarioIndex < this.generatedScenarios.length
      ? this.generatedScenarios[this.scenarioIndex]
      : null;
  }

  processAnswer(choiceIndex: number, timedOut: boolean = false): {
    scoresGained: Record<string, number>;
    totalScore: number;
    reactionType: string;
    timedOut: boolean;
    isLast: boolean;
  } | null {
    const sc = this.getCurrentScenario();
    if (!sc) return null;

    this.stopScenarioTimer();
    const choice = timedOut
      ? { text: "(Temps écoulé — indécision)", scores: Object.fromEntries(DIMENSIONS.map(d => [d, 1])) }
      : sc.choices[choiceIndex];

    const timeTaken = TIMER_SECONDS - this.timerRemaining;
    if (!timedOut && timeTaken <= 10) this.fastAnswers++;

    super.submitAnswer({
      scenarioId: sc.id,
      scenarioTitle: sc.title,
      dimension: sc.dimension,
      choiceIndex: timedOut ? -1 : choiceIndex,
      choiceText: choice.text,
      scores: { ...choice.scores },
      timedOut,
      timeTaken
    });

    this.scenarioIndex++;
    const totalScore = Object.values(choice.scores).reduce((a, b) => a + b, 0);
    let reactionType: string;
    if (timedOut) reactionType = "neutral";
    else if (totalScore >= 5) reactionType = "positive";
    else if (totalScore >= 3) reactionType = "good";
    else if (totalScore >= 2) reactionType = "neutral";
    else if (totalScore >= 1) reactionType = "weak";
    else reactionType = "poor";

    return {
      scoresGained: choice.scores,
      totalScore,
      reactionType,
      timedOut,
      isLast: this.scenarioIndex >= this.state.totalScenarios
    };
  }

  getProgress(): number {
    return this.state.totalScenarios > 0 ? this.scenarioIndex / this.state.totalScenarios : 0;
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
        if (this.onTimerExpired) {
          this.onTimerExpired();
          this.onTimerExpired = null;
        }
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

  generateDiagnosis(): Record<string, unknown> & DiagnosisExtra {
    const percentages: Record<string, number> = {};
    DIMENSIONS.forEach(dim => {
      const max = this.state.maxScores[dim] || 1;
      percentages[dim] = Math.round((this.state.scores[dim] || 0) / max * 100);
    });

    const profileDiagnoses: Record<string, { percentage: number; level: string; title: string; description: string; actions: string[] }> = {};
    const profiles = (GAME_DATA as any).profiles;
    DIMENSIONS.forEach(dim => {
      const pct = percentages[dim] || 0;
      let level: string;
      if (pct >= 70) level = "high";
      else if (pct >= 40) level = "medium";
      else level = "low";
      const profileData = profiles[dim]?.[level] || { title: "Inconnu", description: "", actions: [] };
      profileDiagnoses[dim] = { percentage: pct, level, ...profileData };
    });

    const sorted = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];
    const vals = Object.values(percentages);
    const avg = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;

    let overallType: string;
    if (avg >= 70) overallType = "excellent";
    else if (avg >= 50) overallType = "prometteur";
    else if (avg >= 30) overallType = "en_developpement";
    else overallType = "en_urgence";

    const titles: Record<string, string> = {
      excellent: "Manager Exceptionnel",
      prometteur: "Manager Prometteur",
      en_developpement: "Manager en Développement",
      en_urgence: "Manager en Urgence"
    };
    const descs: Record<string, string> = {
      excellent: "Vous possédez une palette de compétences managériales solide. Continuez à affiner et transmettre votre savoir.",
      prometteur: "De solides bases sont en place, mais des zones de progression significatives existent.",
      en_developpement: "Plusieurs dimensions nécessitent une attention urgente.",
      en_urgence: "Des lacunes critiques ont été identifiées."
    };

    const priorityActions: Array<{ dimension: string; dimensionName: string; dimensionIcon: string; priority: string; action: string }> = [];
    Object.entries(profileDiagnoses).sort((a, b) => a[1].percentage - b[1].percentage).forEach(([dim, diag]) => {
      if (diag.level !== "high") {
        diag.actions.slice(0, 2).forEach(action => {
          const d = GAME_DATA.dimensions.find(x => x.id === dim);
          priorityActions.push({
            dimension: dim,
            dimensionName: d?.name || dim,
            dimensionIcon: d?.icon || "?",
            priority: diag.level === "low" ? "haute" : "moyenne",
            action
          });
        });
      }
    });

    const company = GAME_DATA.companies.find(c => c.id === this.selectedCompany);
    const epreuve = this.selectedEpreuve ? GAME_DATA.epreuves.find(e => e.id === this.selectedEpreuve) : null;

    return {
      overallType,
      overallTitle: titles[overallType],
      overallDescription: descs[overallType],
      overallScore: avg,
      percentages,
      profileDiagnoses,
      strongest: { dimension: strongest[0], percentage: strongest[1] },
      weakest: { dimension: weakest[0], percentage: weakest[1] },
      priorityActions,
      answers: this.state.answers,
      scores: this.state.scores,
      companyName: company?.name || "",
      companyIcon: company?.icon || "",
      epreuveName: epreuve?.name || null,
      epreuveIcon: epreuve?.icon || null,
      timedOutCount: this.timedOutScenarios,
      fastAnswerCount: this.fastAnswers,
      avgTimeTaken: this.state.answers.length > 0
        ? Math.round(this.state.answers.reduce((sum: number, a: Answer) => sum + a.timeTaken, 0) / this.state.answers.length)
        : 0
    };
  }

  saveSession(diagnosis: Record<string, unknown>): Record<string, unknown> | null {
    try {
      const history = this.loadHistory();
      const session = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        date: new Date().toISOString(),
        mode: this.gameMode,
        company: diagnosis.companyName,
        companyIcon: diagnosis.companyIcon,
        epreuve: diagnosis.epreuveName,
        epreuveIcon: diagnosis.epreuveIcon,
        overallScore: diagnosis.overallScore,
        overallType: diagnosis.overallType,
        overallTitle: diagnosis.overallTitle,
        percentages: { ...(diagnosis.percentages as Record<string, number>) },
        strongest: diagnosis.strongest,
        weakest: diagnosis.weakest,
        timedOutCount: diagnosis.timedOutCount,
        fastAnswerCount: diagnosis.fastAnswerCount,
        avgTimeTaken: diagnosis.avgTimeTaken
      };
      history.push(session);
      if (history.length > 20) history.splice(0, history.length - 20);
      localStorage.setItem(this.config.storageKey, JSON.stringify(history));
      return session;
    } catch {
      return null;
    }
  }

  loadHistory(): unknown[] {
    try {
      const data = localStorage.getItem(this.config.storageKey);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  getHistory(): unknown[] {
    return this.loadHistory();
  }

  clearHistory(): void {
    try {
      localStorage.removeItem(this.config.storageKey);
    } catch { /* ignore */ }
  }

  getProgressTrend(): { direction: string; delta: number; sessions: number; average: number } | null {
    const history = this.loadHistory() as Array<Record<string, unknown>>;
    if (history.length < 2) return null;
    const last5 = history.slice(-5);
    const scores = last5.map(s => s.overallScore as number);
    const first = scores[0];
    const last = scores[scores.length - 1];
    return {
      direction: last > first ? "up" : last < first ? "down" : "stable",
      delta: last - first,
      sessions: last5.length,
      average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    };
  }

  private shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}