import type { WorkoutSetRow } from "@/lib/db/schema";

import { VALID_SET_TYPES } from "./constants";

export function isValidTrainingSet(set: WorkoutSetRow) {
  return set.completed && VALID_SET_TYPES.has(set.type);
}
