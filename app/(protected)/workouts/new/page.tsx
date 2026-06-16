import { WorkoutTemplateForm } from "../template-form";

export default function NewWorkout() {
  return <WorkoutTemplateForm backHref="/workouts" mode="create" />;
}
