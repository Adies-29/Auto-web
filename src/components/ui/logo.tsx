import { cn } from "@/lib/utils";

const SIZES = {
  sm: { mark: "h-5", text: "text-xl", gap: "gap-1.5" },
  md: { mark: "h-7", text: "text-3xl", gap: "gap-2" },
  xl: {
    mark: "h-12 sm:h-16 lg:h-20",
    text: "text-6xl sm:text-7xl lg:text-8xl",
    gap: "gap-3 sm:gap-4",
  },
} as const;

interface LogoProps {
  size?: keyof typeof SIZES;
  className?: string;
}

export function Logo({ size = "sm", className }: LogoProps) {
  const s = SIZES[size];

  return (
    <span
      role="img"
      aria-label="AUTO"
      className={cn(
        "inline-flex select-none items-center text-foreground",
        s.gap,
        className,
      )}
    >
      <svg
        viewBox="-1 0 40 32"
        className={cn("w-auto", s.mark)}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 1h10L10 31H0z" />
        <path d="M28 1h9L23 31h-9z" />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "font-extrabold italic leading-none tracking-tight",
          s.text,
        )}
      >
        AUTO
      </span>
    </span>
  );
}
