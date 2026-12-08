import { Hero } from "@/components/landing/Hero";

interface HeroPageProps {
  downloadUrl?: string;
}

export default function HeroPage({ downloadUrl }: HeroPageProps) {
  return (
    <section id="home">
      <Hero downloadUrl={downloadUrl} />
    </section>
  );
}
