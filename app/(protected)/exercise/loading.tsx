import { Skeleton, SkeletonScreen } from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

import { ExerciseResultsSkeleton } from "./results-skeleton";

export default function ExerciseLoading() {
  return (
    <SkeletonScreen active="exercise">
      <PageHeader title="Exercícios" />
      <Skeleton className="mt-6 h-14 sm:max-w-[520px]" />
      <div className="-mx-5 mt-5 flex gap-2 overflow-hidden px-5 lg:mx-0 lg:px-0">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton className="h-10 w-28 shrink-0" key={index} />
        ))}
      </div>
      <ExerciseResultsSkeleton />
    </SkeletonScreen>
  );
}
