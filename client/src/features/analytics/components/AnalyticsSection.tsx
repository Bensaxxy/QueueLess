import type { ReactNode } from "react";

import {
  ANALYTICS_UI_CLASSES,
  type AnalyticsSectionId,
} from "../constants/analytics-ui.constants";

interface AnalyticsSectionProps {
  id: AnalyticsSectionId;

  children: ReactNode;

  label: string;
}

export default function AnalyticsSection({
  id,
  children,
  label,
}: AnalyticsSectionProps) {
  return (
    <section
      id={id}
      aria-label={label}
      tabIndex={-1}
      className={`${ANALYTICS_UI_CLASSES.section} focus:outline-none`}
    >
      {children}
    </section>
  );
}
