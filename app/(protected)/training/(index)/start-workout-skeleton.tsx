import {
  Skeleton,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

export function StartWorkoutSkeleton() {
  return (
    <SkeletonScreen active="training">
      <PageHeader title="Qual é o treino de hoje?" />
      <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonRow
            className="rounded-card bg-surface p-4"
            key={index}
            mediaClassName="size-14"
            trailing={<Skeleton className="h-12 w-28 shrink-0" />}
          />
        ))}
      </div>
    </SkeletonScreen>
  );
}
