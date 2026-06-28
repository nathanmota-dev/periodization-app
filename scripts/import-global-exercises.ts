import { readFile } from "node:fs/promises";

import { z } from "zod";

const exercisePayloadSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    muscleGroup: z.string().trim().min(1).max(120),
    equipment: z.string().trim().min(1).max(120),
    movementPattern: z.string().trim().min(1).max(120).optional(),
  })
  .strict();

const catalogSchema = z.array(exercisePayloadSchema).min(1);

type ExercisePayload = z.infer<typeof exercisePayloadSchema>;

type AdminExerciseDto = ExercisePayload & {
  id: string;
  source: "global";
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
};

type ListAdminExercisesResponseDto = {
  exercises: AdminExerciseDto[];
};

type AdminExerciseResponseDto = {
  exercise: AdminExerciseDto;
};

type ApiErrorBodyDto = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const validateOnly = args.has("--validate-only");
const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(
  /\/$/,
  "",
);

function normalizeName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function groupCounts(catalog: ExercisePayload[]) {
  return catalog.reduce<Record<string, number>>((counts, exercise) => {
    counts[exercise.muscleGroup] = (counts[exercise.muscleGroup] ?? 0) + 1;

    return counts;
  }, {});
}

async function readCatalog() {
  const catalogUrl = new URL("../data/global-exercises.json", import.meta.url);
  const rawCatalog = JSON.parse(await readFile(catalogUrl, "utf8"));
  const catalog = catalogSchema.parse(rawCatalog);
  const names = new Map<string, string>();

  for (const exercise of catalog) {
    const key = normalizeName(exercise.name);
    const existingName = names.get(key);

    if (existingName) {
      throw new Error(
        `Duplicate exercise name in catalog: "${existingName}" and "${exercise.name}".`,
      );
    }

    names.set(key, exercise.name);
  }

  return catalog;
}

async function parseJsonResponse(response: Response) {
  return (await response.json().catch(() => null)) as
    | ApiErrorBodyDto
    | AdminExerciseResponseDto
    | ListAdminExercisesResponseDto
    | null;
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await parseJsonResponse(response);

  if (response.ok) {
    return body as T;
  }

  const errorBody = body as ApiErrorBodyDto | null;
  const code = errorBody?.error?.code ? `${errorBody.error.code}: ` : "";
  const message =
    errorBody?.error?.message ??
    `${response.status} ${response.statusText}`.trim();

  throw new Error(`${code}${message}`);
}

async function listExistingExercises() {
  const response = await fetchJson<ListAdminExercisesResponseDto>(
    "/api/admin/exercises?includeArchived=true",
  );

  return new Set(
    response.exercises.map((exercise) => normalizeName(exercise.name)),
  );
}

async function createExercise(exercise: ExercisePayload) {
  return fetchJson<AdminExerciseResponseDto>("/api/admin/exercises", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(exercise),
  });
}

function printCatalogSummary(catalog: ExercisePayload[]) {
  console.log(`Catalog exercises: ${catalog.length}`);
  console.log("Group counts:");

  for (const [group, count] of Object.entries(groupCounts(catalog)).sort()) {
    console.log(`- ${group}: ${count}`);
  }
}

async function main() {
  const catalog = await readCatalog();

  printCatalogSummary(catalog);

  if (validateOnly) {
    console.log("Catalog validation completed.");
    return;
  }

  const existingNames = await listExistingExercises();
  const toCreate = catalog.filter(
    (exercise) => !existingNames.has(normalizeName(exercise.name)),
  );
  const skipped = catalog.length - toCreate.length;

  console.log(`Existing exercises skipped: ${skipped}`);
  console.log(`Exercises to create: ${toCreate.length}`);

  if (dryRun) {
    console.log("Dry run completed without creating exercises.");
    return;
  }

  const created: AdminExerciseDto[] = [];
  const failed: Array<{ exercise: ExercisePayload; error: unknown }> = [];

  for (const exercise of toCreate) {
    try {
      const response = await createExercise(exercise);
      created.push(response.exercise);
      console.log(`Created: ${response.exercise.name}`);
    } catch (error) {
      failed.push({ exercise, error });
      const message = error instanceof Error ? error.message : String(error);

      console.error(`Failed: ${exercise.name} - ${message}`);
    }
  }

  console.log(`Created exercises: ${created.length}`);
  console.log(`Failed exercises: ${failed.length}`);

  if (failed.length) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);

  console.error(message);
  process.exitCode = 1;
});
