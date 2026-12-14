import { Skeleton, SkeletonScreen } from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

export default function WorkoutsLoading() {
  return (
    <SkeletonScreen active="workouts">
      <PageHeader
        actions={<Skeleton className="h-12 w-40" />}
        title="Treinos"
      />
      <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            className="flex min-h-[208px] flex-col justify-between rounded-hero bg-surface p-6"
            key={index}
          >
            <div>
              <Skeleton className="h-7 w-2/5" />
              <Skeleton className="mt-2.5 h-5 w-3/5" />
            </div>
            <div>
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="mt-2 h-4 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonScreen>
  );
}
