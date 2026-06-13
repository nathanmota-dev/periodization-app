import type { SetType } from "@/lib/db/schema";

export const DEFAULT_ESTIMATED_DURATION_MINUTES = 60;

export const VALID_SET_TYPES = new Set<SetType>([
  "top_set",
  "back_off",
  "normal",
  "drop_set",
  "rest_pause",
  "failure",
]);
