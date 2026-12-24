import {
  ArrowUpRight,
  UsersRound,
  ChartNoAxesCombined,
  Settings2,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  buildCustomersRoute,
  buildAnalyticsRoute,
  resolveQueueManagementRoute,
  getQueueManagementLabel,
} from "../../../routes/route.utils";

import type { QueueNavigationResource } from "../../../routes/route.types";

interface QueueNavigationActionsProps {
  queue: QueueNavigationResource;

  showManagement?: boolean;

  className?: string;
}

const SECONDARY_ACTION_CLASS =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500   ";

export default function QueueNavigationActions({
  queue,

  showManagement = true,

  className = "",
}: QueueNavigationActionsProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {showManagement && (
        <Link
          to={resolveQueueManagementRoute(queue)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        >
          <Settings2 size={15} aria-hidden="true" />

          {getQueueManagementLabel(queue)}

          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      )}

      <Link
        to={buildCustomersRoute({
          queueId: queue.id,
        })}
        className={SECONDARY_ACTION_CLASS}
      >
        <UsersRound size={15} aria-hidden="true" />
        Customers
      </Link>

      <Link
        to={buildAnalyticsRoute({
          queueId: queue.id,
        })}
        className={SECONDARY_ACTION_CLASS}
      >
        <ChartNoAxesCombined size={15} aria-hidden="true" />
        Analytics
      </Link>
    </div>
  );
}
