import { Version } from "@/components/landing/Version";
import type { AppVersion } from "@/types/appVersion";

interface VersionPageProps {
  latest?: AppVersion;
  previous: AppVersion[];
  isLoading: boolean;
}

export default function VersionPage({
  latest,
  previous,
  isLoading,
}: VersionPageProps) {
  return (
    <section
      id="version"
      className="scroll-mt-[4.25rem] bg-[#f3f3f3] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28"
    >
      <Version latest={latest} previous={previous} isLoading={isLoading} />
    </section>
  );
}
