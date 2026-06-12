import { z } from "zod";

export const DimensionIdSchema = z.string().min(1).max(50);

export const DimensionSchema = z.object({
  id: DimensionIdSchema,
  name: z.string().min(1),
  icon: z.string().optional(),
  color: z.string().optional()
});

export const AnswerSchema = z.object({
  scenarioId: z.union([z.string(), z.number()]),
  choiceId: z.union([z.string(), z.number()]),
  scores: z.record(z.string(), z.number()),
  consequences: z.array(z.string()).optional(),
  timestamp: z.number().optional()
});

export const ScreenSchema = z.string();

export const CompanySchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string(),
  description: z.string().optional(),
  difficulty: z.enum(["facile", "moyen", "difficile"]).optional(),
  icon: z.string().optional(),
  color: z.string().optional()
});

export const ScenarioSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string(),
  description: z.string(),
  companyId: z.union([z.string(), z.number()]).optional(),
  choices: z.array(z.object({
    id: z.union([z.string(), z.number()]),
    text: z.string(),
    scores: z.record(z.string(), z.number()),
    consequence: z.string().optional(),
    feedback: z.string().optional()
  }))
});

export const ProfileDiagnosisSchema = z.object({
  percentage: z.number().min(0).max(100),
  level: z.enum(["low", "medium", "high"]),
  title: z.string(),
  description: z.string(),
  actions: z.array(z.string())
});

export const PriorityActionSchema = z.object({
  dimension: z.string(),
  dimensionName: z.string(),
  dimensionIcon: z.string(),
  priority: z.enum(["haute", "moyenne", "basse"]),
  action: z.string()
});

export const DiagnosisResultSchema = z.object({
  overallType: z.string(),
  overallTitle: z.string(),
  overallDescription: z.string(),
  overallScore: z.number().min(0).max(100),
  percentages: z.record(z.number()),
  profileDiagnoses: z.record(ProfileDiagnosisSchema),
  strongest: z.object({ dimension: z.string(), percentage: z.number() }),
  weakest: z.object({ dimension: z.string(), percentage: z.number() }),
  priorityActions: z.array(PriorityActionSchema),
  answers: z.array(AnswerSchema),
  scores: z.record(z.string(), z.number())
});

export const GameStateSchema = z.object({
  scores: z.record(z.string(), z.number()),
  answers: z.array(AnswerSchema),
  consequences: z.array(z.string()),
  inventory: z.array(z.string()),
  completedZones: z.array(z.string()),
  currentScreen: ScreenSchema,
  currentCompany: z.union([z.string(), z.number()]).optional(),
  currentScenario: z.union([z.string(), z.number()]).optional(),
  totalScenarios: z.number().optional()
});

export const SaveDataSchema = z.object({
  version: z.number(),
  timestamp: z.number(),
  gameState: GameStateSchema.partial(),
  metadata: z.object({
    appId: z.string(),
    playTime: z.number(),
    version: z.string()
  })
});

export type ValidatedAnswer = z.infer<typeof AnswerSchema>;
export type ValidatedGameState = z.infer<typeof GameStateSchema>;
export type ValidatedSaveData = z.infer<typeof SaveDataSchema>;
export type ValidatedDiagnosisResult = z.infer<typeof DiagnosisResultSchema>;
