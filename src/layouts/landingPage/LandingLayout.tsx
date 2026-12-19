import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Navbar } from "@/components/ui/navbar";

interface LandingLayoutProps {
  children: ReactNode;
}

export function LandingLayout({ children }: LandingLayoutProps) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#f3f3f3] font-sans text-neutral-950">
      <Navbar />
      <main>{children}</main>
      <footer className="pb-10">
        <Container>
          <p className="text-center text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} AUTO. All rights reserved.
          </p>
        </Container>
      </footer>
    </div>
  );
}
