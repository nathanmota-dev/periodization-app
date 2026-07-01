import { z } from "zod";

export const statsPeriodSchema = z.enum(["week", "month", "all"]);

export const statsOverviewQuerySchema = z
  .object({
    period: statsPeriodSchema.default("week"),
  })
  .strict();

export const dashboardWorkoutSchema = z.object({
  templateId: z.string(),
  slug: z.string(),
  name: z.string(),
  focus: z.string(),
  exerciseCount: z.number().int().min(0),
  lastValidSetCount: z.number().int().min(0),
  lastPerformedAt: z.string().optional(),
  lastPerformedLabel: z.string().optional(),
  daysSinceLastPerformed: z.number().int().min(0).optional(),
  estimatedDurationMinutes: z.number().int().min(0),
});

export const dashboardWeekSummarySchema = z.object({
  workoutsCompleted: z.number().int().min(0),
  targetWorkoutDays: z.number().int().min(0),
  validSets: z.number().int().min(0),
});

export const recentWorkoutSchema = z.object({
  sessionId: z.string(),
  templateName: z.string(),
  focus: z.string(),
  validSetCount: z.number().int().min(0),
  dateLabel: z.string(),
  prCount: z.number().int().min(0),
});

export const prSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  exerciseName: z.string(),
  type: z.enum(["load", "reps", "volume", "estimated_1rm"]),
  loadKg: z.number().optional(),
  reps: z.number().int().optional(),
  volumeKg: z.number().optional(),
  estimatedOneRmKg: z.number().optional(),
  achievedAt: z.string(),
});

export const dashboardResponseSchema = z.object({
  greetingName: z.string(),
  todayWorkout: dashboardWorkoutSchema.nullable(),
  weekSummary: dashboardWeekSummarySchema,
  recentWorkouts: z.array(recentWorkoutSchema),
});

export const statsOverviewResponseSchema = z.object({
  period: statsPeriodSchema,
  frequency: z.object({
    workoutsCompleted: z.number().int().min(0),
    targetWorkoutDays: z.number().int().min(0),
  }),
  validSets: z.object({
    total: z.number().int().min(0),
    changePercent: z.number().optional(),
  }),
  weeklyValidSetsChart: z.array(
    z.object({
      label: z.string(),
      validSetCount: z.number().int().min(0),
    }),
  ),
  muscleGroupDistribution: z.array(
    z.object({
      muscleGroup: z.string(),
      percentage: z.number().int().min(0).max(100),
      validSetCount: z.number().int().min(0),
    }),
  ),
  recentPr: prSchema.nullable(),
});

export type StatsPeriod = z.infer<typeof statsPeriodSchema>;
export type StatsOverviewQueryDto = z.infer<
  typeof statsOverviewQuerySchema
>;
export type DashboardWorkoutDto = z.infer<typeof dashboardWorkoutSchema>;
export type DashboardWeekSummaryDto = z.infer<
  typeof dashboardWeekSummarySchema
>;
export type RecentWorkoutDto = z.infer<typeof recentWorkoutSchema>;
export type PrDto = z.infer<typeof prSchema>;
export type DashboardResponseDto = z.infer<typeof dashboardResponseSchema>;
export type StatsOverviewResponseDto = z.infer<
  typeof statsOverviewResponseSchema
>;
