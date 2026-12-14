import {
  Skeleton,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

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
      <Skeleton className="mt-6 h-5 w-28" />
      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 12 }, (_, index) => (
          <SkeletonRow className="rounded-card bg-surface p-3" key={index} />
        ))}
      </div>
    </SkeletonScreen>
  );
}
