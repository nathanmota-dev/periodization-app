import {
  Skeleton,
  SkeletonFigures,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, PageHeader } from "@/app/components/ui";

export default function StatsLoading() {
  return (
    <SkeletonScreen active="stats">
      <PageHeader title="Estatísticas" />
      <Skeleton className="mt-6 h-12 sm:max-w-[360px]" />
      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="p-6 lg:row-span-2">
          <h2 className="type-heading">Séries por músculo</h2>
          <Skeleton className="mt-5 h-[300px] rounded-tile! sm:h-[360px]" />
          <div className="mt-6 grid gap-4">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton className="h-5" key={index} />
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <Skeleton className="h-6 w-40" />
          <SkeletonFigures className="mt-5" count={2} />
          <Skeleton className="mt-5 h-[200px] rounded-tile!" />
        </Card>
      </div>
    </SkeletonScreen>
  );
}
