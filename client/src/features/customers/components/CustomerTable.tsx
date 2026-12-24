import { ArrowUpRight, UsersRound } from "lucide-react";

import { Link } from "react-router-dom";

import { buildQueueManagementRoute } from "../../../routes/route.utils";

import CustomerStatusBadge from "./CustomerStatusBadge";

import type { CustomerRecord } from "../types/customers.types";

interface CustomerTableProps {
  customers: readonly CustomerRecord[];

  hasActiveFilters: boolean;

  timezone?: string;

  onResetFilters: () => void;
}

const formatDate = (
  value: string,

  timezone?: string,
): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",

    timeStyle: "short",
  };

  try {
    return new Intl.DateTimeFormat(undefined, {
      ...options,

      timeZone: timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(undefined, {
      ...options,

      timeZone: "UTC",
    }).format(date);
  }
};

const getInitials = (name: string | null): string => {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "C"
  );
};

function CustomerIdentity({ customer }: { customer: CustomerRecord }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-600  "
      >
        {getInitials(customer.customerName)}
      </div>

      <div className="min-w-0">
        <p className="break-words text-sm font-semibold text-gray-900 ">
          {customer.customerName || "Guest customer"}
        </p>

        <p className="text-xs text-gray-500 ">
          {customer.ticketNumber}
        </p>
      </div>
    </div>
  );
}

function QueueLink({ customer }: { customer: CustomerRecord }) {
  if (!customer.queue) {
    return <span className="text-xs text-gray-400">Queue unavailable</span>;
  }

  return (
    <Link
      to={buildQueueManagementRoute(customer.queue.id, {
        tab: "all",
      })}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
    >
      View queue
      <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  );
}

export default function CustomerTable({
  customers,

  hasActiveFilters,

  timezone,

  onResetFilters,
}: CustomerTableProps) {
  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
        <div className="rounded-xl bg-gray-100 p-4 text-gray-500 ">
          <UsersRound size={30} aria-hidden="true" />
        </div>

        <h2 className="font-semibold text-gray-900 ">
          {hasActiveFilters ? "No matching customers" : "No customer records"}
        </h2>

        <p className="max-w-sm text-sm text-gray-500 ">
          {hasActiveFilters
            ? "Try changing your search or filters."
            : "Customer visits will appear here when customers join your queues."}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Mobile customer records */}

      <div className="divide-y divide-gray-100  lg:hidden">
        {customers.map((customer) => (
          <article key={customer.id} className="space-y-4 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CustomerIdentity customer={customer} />

              <CustomerStatusBadge status={customer.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-gray-500">Queue</p>

                <p className="mt-1 break-words text-gray-700 ">
                  {customer.queue?.name ?? "Unavailable"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Service</p>

                <p className="mt-1 break-words text-gray-700 ">
                  {customer.service?.name ?? "Unavailable"}
                </p>
              </div>

              <div className="col-span-2">
                <p className="text-xs text-gray-500">Joined</p>

                <p className="mt-1 text-gray-700 ">
                  {formatDate(customer.joinedAt, timezone)}
                </p>
              </div>
            </div>

            <QueueLink customer={customer} />
          </article>
        ))}
      </div>

      {/* Desktop customer table */}

      <div
        tabIndex={0}
        role="region"
        aria-label="Customer records table"
        className="hidden overflow-x-auto lg:block"
      >
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50  ">
            <tr>
              {[
                "Customer",
                "Queue",
                "Service",
                "Status",
                "Joined",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-gray-500 "
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 ">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="hover:bg-gray-50 "
              >
                <td className="px-4 py-4">
                  <CustomerIdentity customer={customer} />
                </td>

                <td className="px-4 py-4 text-sm text-gray-600 ">
                  {customer.queue?.name ?? "Unavailable"}
                </td>

                <td className="px-4 py-4 text-sm text-gray-600 ">
                  {customer.service?.name ?? "Unavailable"}
                </td>

                <td className="px-4 py-4">
                  <CustomerStatusBadge status={customer.status} />
                </td>

                <td className="px-4 py-4 text-sm text-gray-500 ">
                  {formatDate(customer.joinedAt, timezone)}
                </td>

                <td className="px-4 py-4">
                  <QueueLink customer={customer} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
