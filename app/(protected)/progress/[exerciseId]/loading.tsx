import {
  Skeleton,
  SkeletonFigures,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card } from "@/app/components/ui";

export default function ExerciseProgressLoading() {
  return (
    <SkeletonScreen active="exercise">
      <Skeleton className="size-12" />
      <div className="mt-5 flex items-center gap-5 sm:gap-7">
        <Skeleton className="size-24 shrink-0 rounded-card! sm:size-36 sm:rounded-hero!" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-9 w-4/5 max-w-[360px]" />
          <Skeleton className="mt-3 h-5 w-2/5 max-w-[180px]" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
        <Card className="p-5 sm:p-6">
          <SkeletonFigures count={3} />
          <div className="mt-8 flex items-center justify-between gap-3">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-12 w-44" />
          </div>
          <Skeleton className="mt-4 h-[220px] rounded-tile!" />
        </Card>
        <section>
          <Skeleton className="h-6 w-24" />
          <div className="mt-4 grid gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonRow
                className="rounded-card bg-surface p-4"
                key={index}
                mediaClassName="size-12"
                trailing={<Skeleton className="h-6 w-20" />}
              />
            ))}
          </div>
        </section>
      </div>
    </SkeletonScreen>
  );
}
