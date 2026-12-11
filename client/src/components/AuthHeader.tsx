import type { LucideIcon } from "lucide-react";

interface AuthHeaderProps {
  icon: LucideIcon;

  title: string;

  description: string;
}

export default function AuthHeader({
  icon: Icon,
  title,
  description,
}: AuthHeaderProps) {
  return (
    <div className="mb-8">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-700">
        <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-[34px]">
        {title}
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
        {description}
      </p>
    </div>
  );
}
