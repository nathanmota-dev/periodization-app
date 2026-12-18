import { Skeleton, SkeletonRow } from "@/app/components/skeleton";

export function ExerciseResultsSkeleton() {
  return (
    <>
      <Skeleton className="mt-6 h-5 w-28" />
      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 12 }, (_, index) => (
          <SkeletonRow className="rounded-card bg-surface p-3" key={index} />
        ))}
      </div>
    </>
  );
}
