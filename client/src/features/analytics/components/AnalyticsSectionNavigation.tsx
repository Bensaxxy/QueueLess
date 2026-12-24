import { ANALYTICS_SECTIONS } from "../constants/analytics-ui.constants";

export default function AnalyticsSectionNavigation() {
  return (
    <nav
      aria-label="Analytics report sections"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-1">
        {ANALYTICS_SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={(event) => {
              const target = document.getElementById(section.id);

              if (!target) {
                return;
              }

              event.preventDefault();

              const reduceMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
              ).matches;

              target.focus({
                preventScroll: true,
              });

              target.scrollIntoView({
                behavior: reduceMotion ? "auto" : "smooth",

                block: "start",
              });
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
