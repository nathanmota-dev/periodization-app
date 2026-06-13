import type { TemplateExerciseRow } from "@/lib/db/schema";

export function groupTemplateExercisesByTemplateId(
  rows: TemplateExerciseRow[],
) {
  const grouped = new Map<string, TemplateExerciseRow[]>();

  for (const row of rows) {
    const current = grouped.get(row.templateId) ?? [];
    current.push(row);
    grouped.set(row.templateId, current);
  }

  for (const exercisesForTemplate of grouped.values()) {
    exercisesForTemplate.sort((left, right) => left.order - right.order);
  }

  return grouped;
}
