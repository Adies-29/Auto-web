import { LandingLayout } from "@/layouts/landingPage/LandingLayout";
import { useAppVersions } from "@/hooks/useAppVersions";

import FeaturesPage from "./FeaturesPage";
import HeroPage from "./HeroPage";
import HowToUsePage from "./HowToUsePage";
import VersionPage from "./VersionPage";
import BeliOBD from "./BeliOBD";

export default function LandingPage() {
  const { data, isLoading } = useAppVersions();

  return (
    <LandingLayout>
      <HeroPage downloadUrl={data?.latest.downloadUrl} />
      <FeaturesPage />
      <VersionPage
        latest={data?.latest}
        previous={data?.previous ?? []}
        isLoading={isLoading}
      />
      <HowToUsePage />
      <BeliOBD/>
    </LandingLayout>
  );
}
