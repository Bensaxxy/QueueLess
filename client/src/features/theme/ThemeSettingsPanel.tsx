import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import type { ThemePreference } from "./theme.types";

const choices: { value: ThemePreference; title: string; description: string; icon: typeof Sun }[] = [
  { value: "LIGHT", title: "Light", description: "Use QueueLess in light appearance.", icon: Sun },
  { value: "DARK", title: "Dark", description: "Use QueueLess in dark appearance.", icon: Moon },
  { value: "SYSTEM", title: "System", description: "Follow your device appearance setting.", icon: Laptop },
];

export default function ThemeSettingsPanel() {
  const { preference, resolvedTheme, isSaving, setPreference } = useTheme();
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6" aria-labelledby="appearance-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="appearance-heading" className="text-lg font-semibold text-gray-900">Appearance</h2>
          <p className="mt-1 text-sm text-gray-500">Choose how QueueLess looks on this account.</p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">Currently {resolvedTheme}</span>
      </div>
      <fieldset className="mt-5 grid gap-3 sm:grid-cols-3">
        <legend className="sr-only">Theme preference</legend>
        {choices.map(({ value, title, description, icon: Icon }) => {
          const selected = preference === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPreference(value)}
              className={`relative flex min-h-32 flex-col items-start rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${selected ? "border-primary-600 bg-primary-50 text-primary-900" : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"}`}
            >
              {selected && <Check size={17} aria-hidden="true" className="absolute right-3 top-3 text-primary-700" />}
              <Icon size={20} aria-hidden="true" />
              <span className="mt-3 font-semibold">{title}</span>
              <span className="mt-1 text-xs leading-5 text-gray-500">{description}</span>
            </button>
          );
        })}
      </fieldset>
      <p className="mt-4 text-xs text-gray-500" role="status">{isSaving ? "Saving appearance preference…" : "Your preference is saved to your account and follows you across devices."}</p>
    </section>
  );
}
