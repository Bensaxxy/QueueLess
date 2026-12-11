import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "../lib/utils";

interface PasswordStrengthProps {
  password: string;
}

const strengthLevels = [
  {
    label: "Very weak",
    color: "bg-red-500",
    textColor: "text-red-600",
  },
  {
    label: "Weak",
    color: "bg-red-500",
    textColor: "text-red-600",
  },
  {
    label: "Fair",
    color: "bg-amber-500",
    textColor: "text-amber-700",
  },
  {
    label: "Good",
    color: "bg-lime-600",
    textColor: "text-lime-700",
  },
  {
    label: "Strong",
    color: "bg-primary-600",
    textColor: "text-primary-700",
  },
];

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "At least 12 characters",
      met: password.length >= 12,
    },
    {
      label: "Uppercase and lowercase letters",
      met: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    {
      label: "Numbers and special characters",
      met: /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password),
    },
  ];

  const score = requirements.filter((requirement) => requirement.met).length;

  const strength = strengthLevels[score];

  if (!password) {
    return (
      <p className="text-xs leading-relaxed text-muted">
        Use at least 8 characters. Longer, unique passwords are recommended.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              "transition-colors duration-300",
              level <= score ? strength.color : "bg-gray-200",
            )}
          />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">Password strength</span>

        <span
          aria-live="polite"
          className={cn("text-xs font-semibold", strength.textColor)}
        >
          {strength.label}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {requirements.map((requirement) => {
          const Icon = requirement.met ? CheckCircle2 : Circle;

          return (
            <div
              key={requirement.label}
              className={cn(
                "flex items-center gap-1.5",
                "text-[11px]",
                requirement.met ? "text-primary-700" : "text-muted",
              )}
            >
              <Icon size={13} className="shrink-0" aria-hidden="true" />

              {requirement.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
