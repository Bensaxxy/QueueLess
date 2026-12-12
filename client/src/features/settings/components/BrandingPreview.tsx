import { Clock3, Users, ArrowRight } from "lucide-react";

import BusinessLogo from "./BusinessLogo";

import type { BusinessProfile } from "../types/settings.types";

interface BrandingPreviewProps {
  business: BusinessProfile;
  previewUrl?: string | null;
}

const BrandingPreview = ({ business, previewUrl }: BrandingPreviewProps) => {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-gray-900">
        Branding preview
      </h2>

      <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
        Preview how your business identity could appear to customers.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
        <div className="flex items-center gap-3 border-b border-gray-200 bg-white p-4">
          <BusinessLogo
            name={business.name}
            logoUrl={previewUrl ?? business.logoUrl}
            size="md"
          />

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-gray-900">
              {business.name}
            </h3>

            <p className="mt-1 text-xs text-gray-400">Powered by QueueLess</p>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-gray-900">
              Join our queue
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Your time matters. Skip the waiting, not your turn.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <Users size={19} className="text-emerald-600" />

              <p className="mt-3 text-xl font-bold text-gray-900">4</p>

              <p className="mt-1 text-xs text-gray-500">People waiting</p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <Clock3 size={19} className="text-emerald-600" />

              <p className="mt-3 text-xl font-bold text-gray-900">15 min</p>

              <p className="mt-1 text-xs text-gray-500">Estimated wait</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white">
            Join queue
            <ArrowRight size={17} />
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs leading-relaxed text-gray-400">
        Illustrative preview with sample queue information.
      </p>
    </section>
  );
};

export default BrandingPreview;
