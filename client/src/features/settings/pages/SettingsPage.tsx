import { useState } from "react";

import { AlertCircle, Building2, RefreshCw } from "lucide-react";

import { Link } from "react-router-dom";

import Button from "../../../components/ui/Button";

import { getApiError } from "../../../lib/api-error";

import { useBusiness } from "../../business/hooks/useBusiness";

import PageHeader from "../../dashboard/components/PageHeader";

import AccountSettings from "../../account/components/AccountSettings";

import SettingsNavigation from "../components/SettingsNavigation";

import BusinessProfileCard from "../components/BusinessProfileCard";

import BusinessProfileForm from "../components/BusinessProfileForm";

import BusinessBrandingForm from "../components/BusinessBrandingForm";

import type { SettingsTab } from "../types/settings.types";
import NotificationPreferencesPanel from "../../notifications/components/NotificationPreferencesPanel";
import EnablePushButton from "../../notifications/components/EnablePushButton";
import ThemeSettingsPanel from "../../theme/ThemeSettingsPanel";

const SettingsSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading business settings"
      className="space-y-6"
    >
      <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 motion-reduce:animate-none">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-2xl bg-gray-100" />

          <div className="flex-1 space-y-3">
            <div className="h-5 w-2/5 rounded bg-gray-100" />

            <div className="h-3 w-1/4 rounded bg-gray-100" />

            <div className="h-6 w-24 rounded-full bg-gray-100" />
          </div>
        </div>
      </div>

      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse space-y-5 rounded-2xl border border-gray-200 bg-white p-6 motion-reduce:animate-none"
        >
          <div className="h-5 w-1/3 rounded bg-gray-100" />

          <div className="h-3 w-2/3 rounded bg-gray-100" />

          <div className="grid gap-5 md:grid-cols-2">
            <div className="h-12 rounded-xl bg-gray-100" />

            <div className="h-12 rounded-xl bg-gray-100" />
          </div>

          <div className="h-24 rounded-xl bg-gray-100" />
        </div>
      ))}
    </div>
  );
};

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>("business");

  const businessQuery = useBusiness();

  const business = businessQuery.data;

  const isAccountTab = activeTab === "account";
  const isNotificationsTab = activeTab === "notifications";
  const isAppearanceTab = activeTab === "appearance";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your business profile, branding and account preferences."
      />

      <SettingsNavigation
        activeTab={activeTab}
        onChange={setActiveTab}
        disabled={businessQuery.isPending || !business}
      />

      {!isAccountTab && !isNotificationsTab && !isAppearanceTab && businessQuery.isPending && <SettingsSkeleton />}

      {!isAccountTab && !isNotificationsTab && !isAppearanceTab && !business && businessQuery.isError && (
        <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={30} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-gray-900">
            Unable to load settings
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-500">
            {getApiError(businessQuery.error).message}
          </p>

          <Button
            variant="outline"
            className="mt-6"
            isLoading={businessQuery.isFetching}
            onClick={() => {
              void businessQuery.refetch();
            }}
          >
            <RefreshCw size={17} />
            Try again
          </Button>
        </section>
      )}

      {!isAccountTab && !isNotificationsTab && !isAppearanceTab && businessQuery.isSuccess && !business && (
        <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Building2 size={30} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-gray-900">
            Set up your business first
          </h2>

          <p className="mt-2 max-w-sm text-sm text-gray-500">
            You need a business profile before you can manage business settings.
          </p>

          <Link
            to="/business/setup"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Set up business
          </Link>
        </section>
      )}

      {!isAccountTab && !isNotificationsTab && !isAppearanceTab && business && businessQuery.isError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Unable to refresh your business information. You are viewing the last
          available data.
        </div>
      )}

      {business && (
        <div key={business.id}>
          <div hidden={activeTab !== "business"} className="space-y-6">
            <BusinessProfileCard business={business} />

            <BusinessProfileForm business={business} />
          </div>

          <div hidden={activeTab !== "branding"}>
            <BusinessBrandingForm business={business} />
          </div>
        </div>
      )}

      <div hidden={!isAccountTab}>
        <AccountSettings />
      </div>

      <div hidden={!isAppearanceTab}>
        <ThemeSettingsPanel />
      </div>

      <div hidden={!isNotificationsTab} className="space-y-4">
        <NotificationPreferencesPanel />
        <EnablePushButton />
      </div>
    </div>
  );
};

export default SettingsPage;
