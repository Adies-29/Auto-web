import { LatestUpdate } from "@/components/landing/LatestUpdate";
import type { UpdateSlide } from "@/types/appVersion";

interface LatestUpdatePageProps {
  slides: UpdateSlide[];
  isLoading: boolean;
}

export default function LatestUpdatePage({
  slides,
  isLoading,
}: LatestUpdatePageProps) {
  return (
    <section id="updates" className="scroll-mt-24 py-8 md:py-12">
      <LatestUpdate slides={slides} isLoading={isLoading} />
    </section>
  );
}
