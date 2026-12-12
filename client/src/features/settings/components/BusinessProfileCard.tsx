
import {
  useState,
} from "react";

import {
  Mail,
  MapPin,
  Clock3,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import {
  getBusinessInitials,
  getBusinessCategoryLabel,
} from "../constants/settings.constants";

import type {
  BusinessProfile,
} from "../types/settings.types";

interface BusinessProfileCardProps {
  business: BusinessProfile;
}

const BusinessProfileCard = ({
  business,
}: BusinessProfileCardProps) => {
  const [failedLogo, setFailedLogo] =
    useState<string | null>(null);

  const showLogo =
    Boolean(business.logoUrl) &&
    failedLogo !== business.logoUrl;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50 text-2xl font-bold text-emerald-700">
          {showLogo && business.logoUrl ? (
            <img
              src={business.logoUrl}
              alt={`${business.name} logo`}
              className="h-full w-full object-cover"
              onError={() =>
                setFailedLogo(business.logoUrl)
              }
            />
          ) : (
            getBusinessInitials(business.name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-bold tracking-tight text-gray-900">
            {business.name}
          </h2>

          <p className="mt-1.5 text-sm text-gray-500">
            {getBusinessCategoryLabel(
              business.category
            )}
          </p>

          <span
            className={cn(
              "mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
              business.isActive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-gray-100 text-gray-600"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                business.isActive
                  ? "bg-emerald-500"
                  : "bg-gray-400"
              )}
            />

            {business.isActive
              ? "Active business"
              : "Inactive business"}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-100 pt-5">
        {business.email && (
          <div className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
            <Mail
              size={16}
              className="shrink-0"
            />

            <span className="break-all">
              {business.email}
            </span>
          </div>
        )}

        {business.address && (
          <div className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
            <MapPin
              size={16}
              className="shrink-0"
            />

            <span className="break-words">
              {business.address}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock3 size={16} />

          {business.timezone}
        </div>
      </div>
    </section>
  );
};

export default BusinessProfileCard;
