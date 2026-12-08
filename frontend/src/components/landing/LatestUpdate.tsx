import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { hideBrokenImage } from "@/lib/image";
import { fadeOverlay, neuPill, neuSurface } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { UpdateSlide } from "@/types/appVersion";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 50;

interface LatestUpdateProps {
  slides: UpdateSlide[];
  isLoading?: boolean;
}

export function LatestUpdate({ slides, isLoading }: LatestUpdateProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = slides.length;

  const go = useCallback(
    (next: number) => setIndex(((next % total) + total) % total),
    [total],
  );

  // Autoplay; `index` ada di deps supaya timer ter-reset saat navigasi manual
  useEffect(() => {
    if (paused || total < 2) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % total),
      AUTOPLAY_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, total, index]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    go(dx < 0 ? index + 1 : index - 1);
  };

  if (!isLoading && total === 0) return null;

  return (
    <div>
      <Container className="max-w-none px-3 sm:px-5 lg:px-6">
        {isLoading ? (
          <Skeleton className="h-[34rem] w-full rounded-[2rem] lg:h-[32rem]" />
        ) : (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Update terbaru"
            className={cn(
              "relative min-h-[34rem] overflow-hidden rounded-[2rem] lg:min-h-[32rem]",
              neuSurface,
            )}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {slides.map((slide, i) => {
              const isActive = i === index;
              return (
                <article
                  key={slide.id}
                  aria-hidden={!isActive}
                  aria-label={`${i + 1} dari ${total}`}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700",
                    isActive ? "opacity-100" : "pointer-events-none opacity-0",
                  )}
                >
                  <img
                    src={slide.image}
                    alt=""
                    loading="lazy"
                    onError={hideBrokenImage}
                    className="absolute inset-0 h-full w-full object-cover object-[70%_100%] md:object-[70%_60%]"
                  />
                  <div
                    aria-hidden="true"
                    className={cn("absolute inset-0", fadeOverlay)}
                  />

                  <div className="relative z-10 flex h-full max-w-md flex-col items-start gap-4 p-6 sm:p-10 md:justify-center lg:p-14">
                    <span
                      className= "inline-flex items-center gap-2 text-xs font-medium"
                    >
                      <span className="h-2 w-2 rounded-full bg-foreground" />
                      {slide.badge}
                    </span>

                    <h2 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
                      {slide.title}
                    </h2>
                    <p className="max-w-[16rem] text-base text-foreground/80 sm:max-w-xs sm:text-lg">
                      {slide.description}
                    </p>

                    <Button
                      render={
                        <a
                          href={slide.ctaUrl}
                          tabIndex={isActive ? 0 : -1}
                        />
                      }
                      nativeButton={false}
                      variant="ghost"
                      className={cn("mt-2 h-12 rounded-full px-6 font-semibold", neuPill)}
                    >
                      {slide.ctaLabel}
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        strokeWidth={2}
                        className="size-4"
                      />
                    </Button>
                  </div>
                </article>
              );
            })}

            {total > 1 && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Slide sebelumnya"
                  onClick={() => go(index - 1)}
                  className={cn(
                    "absolute bottom-4 left-4 z-20 h-11 w-11 rounded-full md:bottom-auto md:left-5 md:top-1/2 md:-translate-y-1/2",
                    neuPill,
                  )}
                >
                  <HugeiconsIcon
                    icon={ArrowLeft01Icon}
                    strokeWidth={2}
                    className="size-5"
                  />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Slide berikutnya"
                  onClick={() => go(index + 1)}
                  className={cn(
                    "absolute bottom-4 right-4 z-20 h-11 w-11 rounded-full md:bottom-auto md:right-5 md:top-1/2 md:-translate-y-1/2",
                    neuPill,
                  )}
                >
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                    className="size-5"
                  />
                </Button>

                <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 gap-2 md:bottom-6">
                  {slides.map((slide, i) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Ke slide ${i + 1}`}
                      aria-current={i === index}
                      onClick={() => go(i)}
                      className={cn(
                        "h-2.5 w-2.5 rounded-full transition-colors",
                        i === index ? "bg-foreground" : "bg-foreground/25",
                      )}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}
