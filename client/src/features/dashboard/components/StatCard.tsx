
import type { LucideIcon } from "lucide-react";

import { cn } from "../../../lib/utils";

type StatCardColor =
  | "green"
  | "blue"
  | "amber"
  | "purple";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  color?: StatCardColor;
}

const colorStyles: Record<
  StatCardColor,
  string
> = {
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-violet-50 text-violet-700",
};

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "green",
}: StatCardProps) => {
  return (
    <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            colorStyles[color]
          )}
        >
          <Icon
            size={22}
            strokeWidth={1.8}
          />
        </div>
      </div>

      <p className="mt-4 break-words text-3xl font-bold tracking-tight text-gray-900">
        {value}
      </p>

      {description && (
        <p className="mt-3 text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      )}
    </article>
  );
};

export default StatCard;
