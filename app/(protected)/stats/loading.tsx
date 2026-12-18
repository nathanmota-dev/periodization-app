import { Skeleton, SkeletonScreen } from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

import { StatsResultsSkeleton } from "./results-skeleton";

export default function StatsLoading() {
  return (
    <SkeletonScreen active="stats">
      <PageHeader title="Estatísticas" />
      <Skeleton className="mt-6 h-12 sm:max-w-[360px]" />
      <StatsResultsSkeleton />
    </SkeletonScreen>
  );
}
