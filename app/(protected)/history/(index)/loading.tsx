import { Skeleton, SkeletonScreen } from "@/app/components/skeleton";
import { PageHeader } from "@/app/components/ui";

import { HistoryResultsSkeleton } from "./results-skeleton";

export default function HistoryLoading() {
  return (
    <SkeletonScreen active="history">
      <PageHeader
        actions={<Skeleton className="h-12 w-40" />}
        title="Histórico"
      />
      <Skeleton className="mt-6 h-12 sm:max-w-[440px]" />
      <HistoryResultsSkeleton />
    </SkeletonScreen>
  );
}
