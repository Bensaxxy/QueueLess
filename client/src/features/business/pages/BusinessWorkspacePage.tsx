
import {
  Building2,
  Clock3,
  Globe2,
  ListChecks,
  Mail,
  MapPin,
  Phone,
  UsersRound,
} from "lucide-react";

import { Link } from "react-router-dom";


import Button from "../../../components/ui/Button";

import {
  useBusiness,
} from "../hooks/useBusiness";

import {
  BUSINESS_CATEGORY_LABELS,
} from "../constants/business.constants";
import Logo from "../../../components/common/Logo";

const BusinessWorkspacePage = () => {
  const { data: business } = useBusiness();

  if (!business) {
    return null;
  }

  const businessDetails = [
    {
      label: "Business email",
      value: business.email,
      icon: Mail,
    },
    {
      label: "Phone number",
      value: business.phone,
      icon: Phone,
    },
    {
      label: "Address",
      value: business.address,
      icon: MapPin,
    },
    {
      label: "Timezone",
      value: business.timezone,
      icon: Globe2,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />

          <Link
            to="/"
            className="text-sm font-medium text-gray-500 transition hover:text-gray-900"
          >
            Homepage
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-12">
        <section className="rounded-3xl bg-emerald-900 p-7 text-white sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Building2 size={28} />
          </div>

          <p className="mt-6 text-sm text-emerald-100/80">
            Welcome to your business workspace
          </p>

          <h1 className="mt-2 break-words text-3xl font-bold sm:text-4xl">
            {business.name}
          </h1>

          <p className="mt-3 text-sm text-emerald-100">
            {BUSINESS_CATEGORY_LABELS[business.category]}
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Services",
              icon: ListChecks,
              description:
                "Configure the services your business offers.",
            },
            {
              title: "Digital queues",
              icon: UsersRound,
              description:
                "Create and manage your customer queues.",
            },
            {
              title: "Waiting times",
              icon: Clock3,
              description:
                "Monitor customer waiting times and efficiency.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon size={22} />
                </div>

                <h2 className="mt-5 font-semibold text-gray-900">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {item.description}
                </p>

                <div className="mt-5">
                  <Button
                    variant="outline"
                    disabled
                    fullWidth
                  >
                    Coming soon
                  </Button>
                </div>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Business information
            </h2>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Active
            </span>
          </div>

          {business.description && (
            <p className="mt-4 break-words text-sm leading-relaxed text-gray-500">
              {business.description}
            </p>
          )}

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {businessDetails.map((detail) => {
              const Icon = detail.icon;

              return (
                <div
                  key={detail.label}
                  className="flex items-start gap-3"
                >
                  <Icon
                    size={19}
                    className="mt-1 shrink-0 text-gray-400"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      {detail.label}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium text-gray-900">
                      {detail.value || "Not provided"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export default BusinessWorkspacePage;
