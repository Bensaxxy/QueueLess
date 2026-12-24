import type { LucideIcon } from "lucide-react";

type StatCardColor = "blue" | "emerald" | "amber" | "red" | "purple" | "gray";

interface ExecutionStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color?: StatCardColor;
}

const COLOR_STYLES: Record<StatCardColor, string> = {
  blue: "bg-blue-50 text-blue-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  purple: "bg-purple-50 text-purple-600",
  gray: "bg-gray-100 text-gray-600",
};

export default function ExecutionStatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "emerald",
}: ExecutionStatCardProps) {
  const isValidValue = Number.isSafeInteger(value) && value >= 0;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm sm:p-5">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10 ${COLOR_STYLES[color]}`}
        >
          <Icon className="size-4 sm:size-5" aria-hidden="true" />
        </div>

        <h3 className="min-w-0 break-words text-xs font-medium text-gray-600 sm:text-sm">
          {title}
        </h3>
      </div>

      <p className="mt-4 break-words text-2xl font-bold tracking-tight text-gray-900 tabular-nums sm:text-3xl">
        {isValidValue ? value.toLocaleString() : "—"}
      </p>

      <p className="mt-2 break-words text-xs leading-5 text-gray-500">
        {isValidValue ? description : "Information unavailable"}
      </p>
    </article>
  );
}
