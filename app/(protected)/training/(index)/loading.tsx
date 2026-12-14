import { Skeleton, SkeletonScreen } from "@/app/components/skeleton";

/**
 * Follows the running workout, which is where "Iniciar" and "Retomar" lead.
 * Without one, the page shows the list of workouts to start instead.
 */
export default function TrainingLoading() {
  return (
    <SkeletonScreen active="training" focus>
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mt-1.5 h-4 w-14" />
        </div>
        <Skeleton className="size-12 shrink-0" />
        <Skeleton className="h-12 w-24 shrink-0" />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-x-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="-mx-5 flex min-w-0 gap-2 overflow-hidden px-5 py-1 lg:order-2 lg:mx-0 lg:grid lg:p-0">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton
              className="size-14 shrink-0 rounded-tile! lg:w-full"
              key={index}
            />
          ))}
        </div>
        <div className="mt-5 min-w-0 lg:mt-0">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-2 h-9 w-4/5 max-w-[360px]" />
          <Skeleton className="mt-3 h-5 w-48" />
          <Skeleton className="mt-6 h-20 rounded-card!" />
          <Skeleton className="mt-6 h-[260px] rounded-card!" />
        </div>
      </div>
    </SkeletonScreen>
  );
}
