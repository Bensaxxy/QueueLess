import { UsersRound, ChartNoAxesCombined } from "lucide-react";

import { Link } from "react-router-dom";

import {
  buildCustomersRoute,
  buildAnalyticsRoute,
} from "../../../routes/route.utils";

interface ServiceNavigationActionsProps {
  serviceId: string;

  className?: string;
}

const ACTION_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500   ";

export default function ServiceNavigationActions({
  serviceId,

  className = "",
}: ServiceNavigationActionsProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <Link
        to={buildCustomersRoute({
          serviceId,
        })}
        className={ACTION_CLASS}
      >
        <UsersRound size={15} aria-hidden="true" />
        Customers
      </Link>

      <Link
        to={buildAnalyticsRoute({
          serviceId,
        })}
        className={ACTION_CLASS}
      >
        <ChartNoAxesCombined size={15} aria-hidden="true" />
        Analytics
      </Link>
    </div>
  );
}
