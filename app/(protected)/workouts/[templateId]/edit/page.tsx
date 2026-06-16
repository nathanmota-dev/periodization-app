import { fetchProtectedApi } from "@/app/internal-api";
import { workoutTemplateDetailResponseSchema } from "@/lib/workouts/dtos";

import { WorkoutTemplateForm } from "../../template-form";

type EditWorkoutTemplatePageProps = {
  params: Promise<{
    templateId: string;
  }>;
};

export default async function EditWorkoutTemplatePage({
  params,
}: EditWorkoutTemplatePageProps) {
  const { templateId } = await params;
  const data = await fetchProtectedApi(
    `/api/workout-templates/${templateId}`,
    workoutTemplateDetailResponseSchema,
    { notFoundOn404: true },
  );

  return (
    <WorkoutTemplateForm
      backHref={`/workouts/${data.template.id}`}
      mode="edit"
      template={data.template}
    />
  );
}
