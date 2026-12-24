import { AlertCircle, LoaderCircle } from "lucide-react";

import { useBusiness } from "../../features/business/hooks/useBusiness";

import CustomersWorkspace from "../../features/customers/components/CustomersWorkspace";

export default function CustomersPage() {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  if (businessQuery.isPending) {
    return (
      <div
        role="status"
        className="flex min-h-[400px] flex-col items-center justify-center gap-3"
      >
        <LoaderCircle
          size={28}
          className="motion-safe:animate-spin text-primary-600"
        />

        <p className="text-sm text-gray-500">Loading customers...</p>
      </div>
    );
  }

  if (businessQuery.isError || !business) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertCircle size={30} className="text-red-500" />

        <h1 className="font-semibold text-gray-900 ">
          Unable to load your business
        </h1>

        <button
          type="button"
          disabled={businessQuery.isFetching}
          onClick={() => {
            void businessQuery.refetch();
          }}
          className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <CustomersWorkspace
      key={business.id}
      businessId={business.id}
      timezone={business.timezone ?? undefined}
    />
  );
}
