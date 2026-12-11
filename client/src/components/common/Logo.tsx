import { Link } from "react-router-dom";

import { cn } from "../../lib/utils";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  iconOnly?: boolean;
  className?: string;
}

const sizes = {
  sm: {
    icon: "h-8 w-8",
    text: "text-lg",
  },

  md: {
    icon: "h-10 w-10",
    text: "text-xl",
  },

  lg: {
    icon: "h-12 w-12",
    text: "text-2xl",
  },
};

export default function Logo({
  variant = "dark",
  size = "md",
  iconOnly = false,
  className,
}: LogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      to="/"
      aria-label="QueueLess home"
      className={cn("inline-flex w-fit items-center gap-2.5", className)}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center",
          "rounded-xl",
          sizes[size].icon,
          isLight
            ? "bg-primary-400 text-primary-950"
            : "bg-primary-700 text-white",
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-[72%] w-[72%]"
        >
          <path
            d="M5 8H26M5 15H20M5 22H13M19 24L23 28L30 18"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!iconOnly && (
        <span
          className={cn(
            "font-bold tracking-tight",
            sizes[size].text,
            isLight ? "text-white" : "text-foreground",
          )}
        >
          QueueLess
          <span className={isLight ? "text-primary-400" : "text-primary-600"}>
            .
          </span>
        </span>
      )}
    </Link>
  );
}
