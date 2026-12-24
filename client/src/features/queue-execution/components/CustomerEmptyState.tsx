import type { LucideIcon } from "lucide-react";

interface CustomerEmptyStateProps {
  icon: LucideIcon;

  title: string;

  description: string;
}

export default function CustomerEmptyState({
  icon: Icon,
  title,
  description,
}: CustomerEmptyStateProps) {
  return (
    <div className="flex min-h-64 flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <Icon className="size-8" aria-hidden="true" />
      </div>

      <h3 className="mt-5 font-semibold text-gray-900">{title}</h3>

      <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}
