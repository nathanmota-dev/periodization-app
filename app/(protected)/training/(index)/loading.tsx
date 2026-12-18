import { ActiveWorkoutSwitch } from "@/app/active-workout";

import { RunningWorkoutSkeleton } from "./running-workout-skeleton";
import { StartWorkoutSkeleton } from "./start-workout-skeleton";

export default function TrainingLoading() {
  return (
    <ActiveWorkoutSwitch
      idle={<StartWorkoutSkeleton />}
      running={<RunningWorkoutSkeleton />}
    />
  );
}
