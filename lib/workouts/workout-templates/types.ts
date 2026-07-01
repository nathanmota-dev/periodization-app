import type {
  TemplateExerciseRow,
  WorkoutSessionRow,
} from "@/lib/db/schema";

export type SessionStats = {
  validSetCount: number;
  volumeKg: number;
  prCount: number;
};

export type TemplateDtoData = {
  templateExercisesByTemplateId: Map<string, TemplateExerciseRow[]>;
  exerciseNameById: Map<string, string>;
  lastSessionByTemplateId: Map<string, WorkoutSessionRow>;
  lastPerformedSessionByTemplateId: Map<string, WorkoutSessionRow>;
  sessionStatsBySessionId: Map<string, SessionStats>;
};
