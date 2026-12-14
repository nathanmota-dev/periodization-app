import {
  Skeleton,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, PageHeader } from "@/app/components/ui";

/** Follows the layout of `WorkoutTemplateForm`. */
export function WorkoutTemplateFormSkeleton({
  exerciseCount,
  title,
}: {
  exerciseCount: number;
  title: string;
}) {
  return (
    <SkeletonScreen active="workouts" focus>
      <Skeleton className="mb-5 size-12" />
      <PageHeader title={title} />

      <div className="mt-7 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="p-5 sm:p-6">
          <SkeletonRow mediaClassName="size-16" />
          <div className="mt-6 grid gap-5">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index}>
                <Skeleton className="mb-2 h-5 w-20" />
                <Skeleton className="h-12 rounded-tile!" />
              </div>
            ))}
          </div>
        </Card>

        <div className="min-w-0">
          <Skeleton className="h-14" />
          {exerciseCount > 0 ? (
            <div className="mt-4 grid gap-3">
              {Array.from({ length: exerciseCount }, (_, index) => (
                <Card className="p-4 sm:p-5" key={index}>
                  <SkeletonRow />
                  <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
                    {Array.from({ length: 4 }, (_, field) => (
                      <Skeleton className="mt-7 h-12 rounded-tile!" key={field} />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </SkeletonScreen>
  );
}
