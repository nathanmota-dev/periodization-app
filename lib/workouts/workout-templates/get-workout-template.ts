import type { WorkoutTemplateDetailResponseDto } from "../dtos";
import { requireWorkoutUser } from "./auth";
import { dateLabel, sessionCompletedAt } from "./dates";
import { fetchTemplateDtoData } from "./template-dto-data";
import { toWorkoutTemplateDto } from "./template-mappers";
import { fetchTemplateOrThrow } from "./template-queries";

export async function getWorkoutTemplate(
  templateId: string,
): Promise<WorkoutTemplateDetailResponseDto> {
  const user = await requireWorkoutUser();
  const template = await fetchTemplateOrThrow(user.id, templateId);
  const data = await fetchTemplateDtoData(user.id, [template]);
  const templateDto = toWorkoutTemplateDto(template, data);
  const lastSession = data.lastSessionByTemplateId.get(template.id);

  if (!lastSession) {
    return {
      template: templateDto,
      lastSession: null,
    };
  }

  const completedAt = sessionCompletedAt(lastSession);
  const stats = data.sessionStatsBySessionId.get(lastSession.id) ?? {
    validSetCount: 0,
    volumeKg: 0,
    prCount: 0,
  };

  return {
    template: templateDto,
    lastSession: {
      sessionId: lastSession.id,
      completedAt: completedAt.toISOString(),
      dateLabel: dateLabel(completedAt, new Date()),
      validSetCount: stats.validSetCount,
      prCount: stats.prCount,
      volumeKg: stats.volumeKg,
    },
  };
}
