import {
  UsersRound,
  Clock3,
  UserRoundCheck,
  CircleCheck,
} from "lucide-react";

import {
  CUSTOMER_CARD_CLASS,
} from "../constants/customers.constants";

import type {
  CustomerSummary as Summary,
} from "../types/customers.types";

interface CustomerSummaryProps {
  summary: Summary;
}

export default function CustomerSummary({
  summary,
}: CustomerSummaryProps) {
  const items = [
    {
      label: "Total visits",

      value: summary.totalTickets,

      icon: UsersRound,

      color:
        "bg-primary-50 text-primary-600  ",
    },

    {
      label: "Waiting",

      value: summary.waiting,

      icon: Clock3,

      color:
        "bg-amber-50 text-amber-600  ",
    },

    {
      label: "In service",

      value: summary.inService,

      icon: UserRoundCheck,

      color:
        "bg-primary-50 text-primary-600  ",
    },

    {
      label: "Completed",

      value: summary.completed,

      icon: CircleCheck,

      color:
        "bg-primary-50 text-primary-600  ",
    },
  ];

  return (
    <section
      aria-label="All-time business customer summary"
      className="space-y-3"
    >
      <p className="text-xs text-gray-500 ">
        All-time business summary
      </p>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className={`${CUSTOMER_CARD_CLASS} space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-gray-500 ">
                  {item.label}
                </p>

                <div
                  className={`rounded-lg p-2.5 ${item.color}`}
                >
                  <Icon
                    size={20}
                    aria-hidden="true"
                  />
                </div>
              </div>

              <p className="text-2xl font-bold tabular-nums text-gray-900  sm:text-3xl">
                {item.value.toLocaleString()}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}