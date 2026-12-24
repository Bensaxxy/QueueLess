import type { LucideIcon } from "lucide-react";

export type ExecutionStatColor =
  | "blue"
  | "emerald"
  | "amber"
  | "red"
  | "purple"
  | "gray";

interface ExecutionStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color?: ExecutionStatColor;
}

const COLOR_STYLES: Record<ExecutionStatColor, string> = {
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
  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${COLOR_STYLES[color]}`}
      >
        <Icon className="size-5" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-sm font-medium text-gray-600">{title}</h3>

      <p className="mt-2 break-words text-3xl font-bold tracking-tight text-gray-900 tabular-nums">
        {value.toLocaleString()}
      </p>

      <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
    </article>
  );
}
