export type ThemePreference = "LIGHT" | "DARK" | "SYSTEM";
export type ResolvedTheme = "light" | "dark";

export interface ThemePreferenceResponse {
  themePreference: ThemePreference;
}
