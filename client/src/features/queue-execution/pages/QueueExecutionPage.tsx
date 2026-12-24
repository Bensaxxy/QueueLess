import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";

import {
  UsersRound,
  UserCheck,
  CircleCheck,
  UserMinus,
  ListOrdered,
  Clock3,
} from "lucide-react";

import { useBusiness } from "../../business/hooks/useBusiness";

import StatCard from "../../dashboard/components/StatCard";

import QueueCapacity from "../../queues/components/QueueCapacity";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import { useQueueExecutionOverview } from "../hooks/useQueueExecutionOverview";

import QueueExecutionHeader from "../components/QueueExecutionHeader";

import QueueExecutionSkeleton from "../components/QueueExecutionSkeleton";

import QueueExecutionError from "../components/QueueExecutionError";

import QueueExecutionNotice from "../components/QueueExecutionNotice";

import {
  formatDuration,
  isExecutionDataStale,
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

export default function QueueExecutionPage() {
  const { queueId = "" } = useParams<{
    queueId: string;
  }>();

  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const [now, setNow] = useState(() => Date.now());

  const businessQuery = useBusiness();

  const businessId = businessQuery.data?.id ?? "";

  const isValidQueueId = isValidResourceId(queueId);

  const overviewQuery = useQueueExecutionOverview(
    businessId,

    queueId,

    isValidQueueId && businessQuery.isSuccess,
  );

  // --------------------------------------------------
  // Network connection monitoring
  // --------------------------------------------------

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);

      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // --------------------------------------------------
  // Data freshness timer
  // --------------------------------------------------

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 5_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setNow(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // --------------------------------------------------
  // Invalid queue ID
  // --------------------------------------------------

  if (!isValidQueueId) {
    return <QueueExecutionError invalidQueueId />;
  }

  // --------------------------------------------------
  // Business loading
  // --------------------------------------------------

  if (businessQuery.isPending) {
    return <QueueExecutionSkeleton />;
  }

  // --------------------------------------------------
  // Business error
  // --------------------------------------------------

  if (businessQuery.isError) {
    return (
      <QueueExecutionError
        error={businessQuery.error}
        isFetching={businessQuery.isFetching}
        isOnline={isOnline}
        onRetry={() => void businessQuery.refetch()}
      />
    );
  }

  if (!isValidResourceId(businessId)) {
    return <QueueExecutionError />;
  }

  // --------------------------------------------------
  // Permanent overview errors
  // --------------------------------------------------

  if (overviewQuery.isError && isPermanentExecutionError(overviewQuery.error)) {
    return (
      <QueueExecutionError error={overviewQuery.error} isOnline={isOnline} />
    );
  }

  // --------------------------------------------------
  // Initial loading
  // --------------------------------------------------

  if (overviewQuery.isPending && !overviewQuery.data) {
    if (!isOnline) {
      return (
        <QueueExecutionError
          isOnline={false}
          onRetry={() => void overviewQuery.refetch()}
        />
      );
    }

    return <QueueExecutionSkeleton />;
  }

  // --------------------------------------------------
  // Initial request failure
  // --------------------------------------------------

  if (!overviewQuery.data) {
    return (
      <QueueExecutionError
        error={overviewQuery.error}
        isFetching={overviewQuery.isFetching}
        isOnline={isOnline}
        onRetry={() => void overviewQuery.refetch()}
      />
    );
  }

  // --------------------------------------------------
  // Queue execution data
  // --------------------------------------------------

  const overview = overviewQuery.data;

  const { queue, statistics, currentCustomer, nextCustomer, waitingCustomers } =
    overview;

  const isStale = isExecutionDataStale(
    overviewQuery.dataUpdatedAt,

    now,
  );

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Queue header */}

      <QueueExecutionHeader
        queue={queue}
        isFetching={overviewQuery.isFetching}
        isOnline={isOnline}
        isStale={isStale || overviewQuery.isError}
        dataUpdatedAt={overviewQuery.dataUpdatedAt}
        now={now}
        onRefresh={() => void overviewQuery.refetch()}
      />

      {/* Queue notices */}

      <QueueExecutionNotice
        overview={overview}
        isOnline={isOnline}
        isStale={isStale}
        hasRefreshError={overviewQuery.isError}
      />

      {/* Queue statistics */}

      <section
        aria-label="Queue statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="Waiting customers"
          value={statistics.waiting}
          description="Waiting to be called"
          icon={UsersRound}
          color="blue"
        />

        <StatCard
          title="Serving"
          value={statistics.called + statistics.inService}
          description="Called or receiving service"
          icon={UserCheck}
          color="green"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          description="Total completed tickets"
          icon={CircleCheck}
          color="purple"
        />

        <StatCard
          title="Skipped"
          value={statistics.skipped}
          description="Customers currently skipped"
          icon={UserMinus}
          color="amber"
        />
      </section>

      {/* Queue capacity */}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Queue capacity</h2>

          <p className="mt-1 text-sm text-gray-500">
            Monitor available spaces in this queue.
          </p>
        </div>

        <QueueCapacity
          activeTicketCount={queue.activeTicketCount}
          maxCapacity={queue.maxCapacity}
        />
      </section>

      {/* Current and next customer */}

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        {/* Current customer */}

        <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <UserCheck className="size-5 text-emerald-600" />

            <h2 className="font-semibold text-gray-900">Current customer</h2>
          </div>

          {currentCustomer ? (
            <div className="mt-5 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Ticket number
              </p>

              <p className="text-3xl font-bold text-emerald-600">
                {currentCustomer.ticketCode}
              </p>

              <h3 className="break-words text-lg font-semibold text-gray-900">
                {currentCustomer.customerName}
              </h3>

              <p className="break-words text-sm text-gray-500">
                {currentCustomer.serviceName}
              </p>

              <TicketStatusBadge status={currentCustomer.status} />
            </div>
          ) : (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <UserCheck className="size-7" />
              </div>

              <h3 className="mt-4 font-medium text-gray-900">
                No current customer
              </h3>

              <p className="mt-1 max-w-xs text-sm leading-6 text-gray-500">
                Customers who have been called or are receiving service will
                appear here.
              </p>
            </div>
          )}
        </section>

        {/* Next customer */}

        <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ListOrdered className="size-5 text-emerald-600" />

            <h2 className="font-semibold text-gray-900">Next customer</h2>
          </div>

          {nextCustomer ? (
            <div className="mt-5 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Ticket number
              </p>

              <p className="text-3xl font-bold text-gray-900">
                {nextCustomer.ticketCode}
              </p>

              <h3 className="break-words text-lg font-semibold text-gray-900">
                {nextCustomer.customerName}
              </h3>

              <p className="break-words text-sm text-gray-500">
                {nextCustomer.serviceName}
              </p>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock3 className="size-4" />
                {formatDuration(nextCustomer.estimatedServiceDuration)}{" "}
                estimated service duration
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <ListOrdered className="size-7" />
              </div>

              <h3 className="mt-4 font-medium text-gray-900">
                No waiting customers
              </h3>

              <p className="mt-1 max-w-xs text-sm leading-6 text-gray-500">
                The next customer in line will appear here when someone joins
                the queue.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Waiting customers preview */}

      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Waiting customers</h2>

            <p className="mt-1 text-sm text-gray-500">
              {statistics.waiting}{" "}
              {statistics.waiting === 1 ? "customer" : "customers"} waiting in
              this queue
            </p>
          </div>
        </div>

        {waitingCustomers.length > 0 ? (
          <div className="mt-5 divide-y divide-gray-100">
            {waitingCustomers.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-wrap items-center gap-3 py-4"
              >
                <div className="flex min-h-10 min-w-16 items-center justify-center rounded-lg bg-emerald-50 px-3 text-sm font-semibold text-emerald-700">
                  {ticket.ticketCode}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-gray-900">
                    {ticket.customerName}
                  </p>

                  <p className="mt-1 break-words text-xs text-gray-500">
                    {ticket.serviceName}
                  </p>
                </div>

                <TicketStatusBadge status={ticket.status} />
              </div>
            ))}

            {statistics.waiting > waitingCustomers.length && (
              <p className="pt-4 text-center text-sm text-gray-500">
                Showing {waitingCustomers.length} of {statistics.waiting}{" "}
                waiting customers.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <UsersRound className="size-7" />
            </div>

            <h3 className="mt-4 font-medium text-gray-900">
              Your waiting queue is empty
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Customers will appear here when they join your queue.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
