import { PreviousVersions } from "@/components/landing/PreviousVersions";
import type { AppVersion } from "@/types/appVersion";

interface PreviousVersionsPageProps {
  versions: AppVersion[];
  isLoading: boolean;
}

export default function PreviousVersionsPage({
  versions,
  isLoading,
}: PreviousVersionsPageProps) {
  return (
    <section id="versions" className="relative z-20 -mt-6 scroll-mt-24 md:-mt-12">
      <PreviousVersions versions={versions} isLoading={isLoading} />
    </section>
  );
}
