import { useEffect, useState } from "react";
import { Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import porscheIcon from "@/assets/img/porsche.png";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { useActiveSection } from "@/hooks/useActiveSection";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const NAV_ITEMS = [
  { label: "Home", id: "home" },
  { label: "Features", id: "features" },
  { label: "Version", id: "version" },
  { label: "How To Use", id: "how-to-use" },
] as const;

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

/** Ganti dengan route halaman login, contoh "/login". */
const LOGIN_HREF = "/admin/login";

function CarIcon({
  className,
  overVideo = false,
}: {
  className?: string;
  overVideo?: boolean;
}) {
  return (
    <img
      src={porscheIcon}
      alt=""
      aria-hidden="true"
      className={`${className ?? ""} ${
        overVideo ? "brightness-0 invert" : ""
      } object-contain`}
    />
  );
}

function LoginButton({ overVideo = false }: { overVideo?: boolean }) {
  return (
    <a
      href={LOGIN_HREF}
      aria-label="Login"
      title="Login"
      className={`group inline-flex h-10 items-center rounded-full px-1 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        overVideo
          ? "text-white focus-visible:outline-white"
          : "text-neutral-950 focus-visible:outline-neutral-950"
      }`}
    >
      <CarIcon
        className="h-5 w-auto shrink-0"
        overVideo={overVideo}
      />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-500 ease-out group-hover:ml-2.5 group-hover:max-w-[4rem] group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:max-w-[4rem] group-focus-visible:opacity-100 motion-reduce:transition-none">
        Login
      </span>
    </a>
  );
}

function NavigationLinks({
  activeId,
  overVideo = false,
  onNavigate,
}: {
  activeId: string;
  overVideo?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <>
      {NAV_ITEMS.map((item) => {
        const isActive = activeId === item.id;

        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={onNavigate}
            aria-current={isActive ? "location" : undefined}
            className={`relative text-sm transition-colors after:absolute after:-bottom-2 after:left-0 after:h-px after:transition-all after:content-[''] ${
              overVideo
                ? `after:bg-white ${
                    isActive
                      ? "font-semibold text-white after:w-full"
                      : "text-white/65 after:w-0 hover:text-white"
                  }`
                : `after:bg-neutral-950 ${
                    isActive
                      ? "font-semibold text-neutral-950 after:w-full"
                      : "text-neutral-500 after:w-0 hover:text-neutral-950"
                  }`
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const activeId = useActiveSection(SECTION_IDS);
  const isVersionActive = activeId === "version";
  const isTransparent = !isScrolled || isVersionActive;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        isTransparent
          ? "border-transparent bg-transparent"
          : "border-neutral-900/10 bg-[#f3f3f3]/95 shadow-sm backdrop-blur-md"
      }`}
    >
      <Container className="grid h-[4.25rem] max-w-7xl grid-cols-[1fr_auto_1fr] items-center">
        <a href="#home" aria-label="AUTO - kembali ke atas" className="w-fit">
          <Logo
            size="sm"
            className={isVersionActive ? "text-white" : "text-neutral-950"}
          />
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 md:flex"
        >
          <NavigationLinks activeId={activeId} overVideo={isVersionActive} />
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          {/* Login selalu terlihat di semua ukuran layar: satu tap dari mana saja */}
          <LoginButton overVideo={isVersionActive} />

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Buka menu"
                  className={`size-9 rounded-full md:hidden ${
                    isVersionActive
                      ? "text-white hover:bg-white/10"
                      : "text-neutral-950 hover:bg-neutral-900/5"
                  }`}
                />
              }
            >
              <HugeiconsIcon
                icon={Menu01Icon}
                strokeWidth={2}
                className="size-5"
              />
            </SheetTrigger>
            <SheetContent side="right" className="w-[80vw] max-w-xs">
              <SheetHeader>
                <SheetTitle>
                  <Logo size="sm" className="text-neutral-950" />
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Navigasi utama
                </SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Navigasi mobile"
                className="flex flex-col gap-5 px-4"
              >
                <NavigationLinks
                  activeId={activeId}
                  onNavigate={() => setOpen(false)}
                />
                {/* Di menu mobile tombol login dibuat penuh dengan teks: tidak ada hover di layar sentuh */}
                <a
                  href={LOGIN_HREF}
                  onClick={() => setOpen(false)}
                  className="mt-2 flex items-center justify-center gap-3 rounded-full bg-neutral-950 px-4 py-3 text-sm font-medium text-white"
                >
                  <CarIcon className="h-5 w-auto" overVideo />
                  Login
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}