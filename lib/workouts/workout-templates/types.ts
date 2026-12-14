import type {
  TemplateExerciseRow,
  WorkoutSessionRow,
} from "@/lib/db/schema";

export type SessionStats = {
  validSetCount: number;
  volumeKg: number;
  prCount: number;
};

export type TemplateExerciseInfo = {
  name: string;
  muscleGroup: string;
  equipment: string;
};

export type TemplateDtoData = {
  templateExercisesByTemplateId: Map<string, TemplateExerciseRow[]>;
  exerciseInfoById: Map<string, TemplateExerciseInfo>;
  lastSessionByTemplateId: Map<string, WorkoutSessionRow>;
  lastPerformedSessionByTemplateId: Map<string, WorkoutSessionRow>;
  sessionStatsBySessionId: Map<string, SessionStats>;
};
