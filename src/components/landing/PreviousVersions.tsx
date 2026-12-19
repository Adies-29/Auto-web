import { Download01Icon, HistoryIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import mobilImage from "@/assets/img/Mobil 2 belakang.jpg";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/formatDate";
import { neuPill, neuSurface } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { AppVersion } from "@/types/appVersion";

interface PreviousVersionsProps {
  versions: AppVersion[];
  isLoading?: boolean;
}

export function PreviousVersions({ versions, isLoading }: PreviousVersionsProps) {
  return (
    <div>
      <Container className="max-w-none px-3 sm:px-5 lg:px-6">
        <div
          className={cn(
            "flex flex-col gap-5 rounded-[2rem] p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-6",
            neuSurface,
          )}
        >
          <div className="flex items-center gap-4 lg:min-w-[16rem]">
            <HugeiconsIcon
              icon={HistoryIcon}
              className="size-9 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div>
              <h2 className="text-lg font-semibold leading-tight">Previous Versions</h2>
              <p className="text-sm text-muted-foreground">
                Download versi sebelumnya dari AUTO.
              </p>
            </div>
          </div>

          <Separator orientation="vertical" className="hidden h-12 lg:block" />

          {isLoading ? (
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-full" />
              ))}
            </div>
          ) : versions.length === 0 ? (
            <p className="flex-1 text-sm text-muted-foreground">
              Belum ada versi sebelumnya.
            </p>
          ) : (
            <ul className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              {versions.map((v) => (
                <li key={v.id}>
                  <a
                    href={v.downloadUrl}
                    download
                    className={cn(
                      "flex items-center gap-3 rounded-full px-5 py-3 transition-transform hover:-translate-y-0.5",
                      neuPill,
                    )}
                  >
                    <img
                      src={mobilImage}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="size-12 shrink-0 rounded-xl object-cover"
                    />
                    <HugeiconsIcon
                      icon={Download01Icon}
                      className="size-5 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-semibold">v{v.version}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(v.releasedAt)}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </div>
  );
}
