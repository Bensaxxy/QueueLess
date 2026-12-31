import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import type { ThemePreference } from "./theme.types";

export default function ThemeQuickControl() {
  const { preference, setPreference } = useTheme();
  const options: { value: ThemePreference; label: string }[] = [
    { value: "LIGHT", label: "Light" },
    { value: "DARK", label: "Dark" },
    { value: "SYSTEM", label: "System" },
  ];
  const Icon = preference === "DARK" ? Moon : preference === "LIGHT" ? Sun : Laptop;
  return <label className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-600">
    <Icon size={15} aria-hidden="true" />
    <span className="sr-only">Appearance</span>
    <select aria-label="Appearance" className="min-h-9 bg-transparent pr-1 text-xs font-medium text-gray-700 outline-none" value={preference} onChange={(event) => setPreference(event.target.value as ThemePreference)}>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}
