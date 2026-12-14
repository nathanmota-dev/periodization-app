import { loadProtected } from "@/app/protected-data";
import { getWorkoutTemplate } from "@/lib/workouts/workout-templates.service";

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
  const data = await loadProtected(getWorkoutTemplate(templateId), {
    notFoundOn404: true,
  });

  return (
    <WorkoutTemplateForm
      backHref={`/workouts/${data.template.id}`}
      mode="edit"
      template={data.template}
    />
  );
}
