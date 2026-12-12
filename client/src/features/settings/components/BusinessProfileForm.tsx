
import {
  useMemo,
  useState,
} from "react";

import {
  useForm,
  useWatch,
} from "react-hook-form";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe2,
  LockKeyhole,
  Copy,
  Save,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import { toast } from "sonner";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  useUnsavedChanges,
} from "../../../hooks/useUnsavedChanges";

import SettingsSection from "./SettingsSection";

import {
  BUSINESS_CATEGORY_OPTIONS,
  SETTINGS_CONFIG,
  getTimezoneOptions,
} from "../constants/settings.constants";

import {
  businessSettingsSchema,
  type BusinessSettingsFormValues,
} from "../schemas/business-settings.schema";

import {
  useUpdateBusinessSettings,
} from "../hooks/useUpdateBusinessSettings";

import type {
  BusinessProfile,
  UpdateBusinessSettingsPayload,
} from "../types/settings.types";

interface BusinessProfileFormProps {
  business: BusinessProfile;
}

const getDefaultValues = (
  business: BusinessProfile
): BusinessSettingsFormValues => ({
  name: business.name,
  category: business.category,
  description: business.description ?? "",
  email: business.email ?? "",
  phone: business.phone ?? "",
  address: business.address ?? "",
  timezone:
    business.timezone ||
    SETTINGS_CONFIG.DEFAULT_TIMEZONE,
});

const fieldClassName =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-gray-50";

const BusinessProfileForm = ({
  business,
}: BusinessProfileFormProps) => {
  const [formError, setFormError] =
    useState<string | null>(null);

  const [showDiscardModal, setShowDiscardModal] =
    useState(false);

  const mutation =
    useUpdateBusinessSettings();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: {
      errors,
      isDirty,
      isSubmitting,
    },
  } = useForm<BusinessSettingsFormValues>({
    resolver: zodResolver(
      businessSettingsSchema
    ),

    defaultValues:
      getDefaultValues(business),

    mode: "onTouched",
  });

  const description =
    useWatch({
      control,
      name: "description",
    }) ?? "";

  const timezoneOptions = useMemo(
    () =>
      getTimezoneOptions(business.timezone),
    [business.timezone]
  );

  const isSaving =
    mutation.isPending || isSubmitting;

  useUnsavedChanges(isDirty);

  const handleSave = async (
    values: BusinessSettingsFormValues
  ) => {
    setFormError(null);

    const payload: UpdateBusinessSettingsPayload = {
      name: values.name,
      category: values.category,
      description:
        values.description || null,
      email: values.email || null,
      phone: values.phone || null,
      address: values.address || null,
      timezone: values.timezone,
    };

    try {
      const updatedBusiness =
        await mutation.mutateAsync(payload);

      reset(
        getDefaultValues(updatedBusiness)
      );

      toast.success(
        "Business profile updated successfully."
      );
    } catch (error) {
      setFormError(
        getApiError(error).message
      );
    }
  };

  const handleDiscard = () => {
    reset();

    setFormError(null);

    setShowDiscardModal(false);

    toast.info(
      "Unsaved changes discarded."
    );
  };

  const handleCopySlug = async () => {
    try {
      await navigator.clipboard.writeText(
        business.slug
      );

      toast.success(
        "Business identifier copied."
      );
    } catch {
      toast.error(
        "Unable to copy business identifier."
      );
    }
  };

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit(handleSave)}
        className="space-y-6"
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {formError}
          </div>
        )}

        <fieldset
          disabled={
            isSaving || !business.isActive
          }
          className="min-w-0 space-y-6"
        >
          <SettingsSection
            title="Business information"
            description="Manage the basic information customers use to identify your business."
            icon={Building2}
          >
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Business name *"
                  placeholder="Enter business name"
                  leftIcon={
                    <Building2 size={18} />
                  }
                  maxLength={
                    SETTINGS_CONFIG.MAX_NAME_LENGTH
                  }
                  error={errors.name?.message}
                  {...register("name")}
                />

                <div className="space-y-2">
                  <label
                    htmlFor="business-category"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Business category *
                  </label>

                  <select
                    id="business-category"
                    aria-invalid={Boolean(
                      errors.category
                    )}
                    className={fieldClassName}
                    {...register("category")}
                  >
                    {BUSINESS_CATEGORY_OPTIONS.map(
                      (option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      )
                    )}
                  </select>

                  {errors.category && (
                    <p className="text-xs text-red-600">
                      {errors.category.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="business-description"
                  className="block text-sm font-medium text-gray-700"
                >
                  Business description
                </label>

                <textarea
                  id="business-description"
                  rows={4}
                  maxLength={
                    SETTINGS_CONFIG.MAX_DESCRIPTION_LENGTH
                  }
                  placeholder="Tell customers about your business..."
                  className={fieldClassName}
                  aria-invalid={Boolean(
                    errors.description
                  )}
                  {...register("description")}
                />

                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-red-600">
                    {errors.description?.message}
                  </p>

                  <span className="ml-auto text-xs text-gray-400">
                    {description.length}/
                    {
                      SETTINGS_CONFIG.MAX_DESCRIPTION_LENGTH
                    }
                  </span>
                </div>
              </div>
            </div>
          </SettingsSection>

          <SettingsSection
            title="Contact information"
            description="Provide contact details so customers can easily reach your business."
            icon={Mail}
          >
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Business email"
                  type="email"
                  autoComplete="email"
                  placeholder="business@example.com"
                  leftIcon={<Mail size={18} />}
                  error={errors.email?.message}
                  {...register("email")}
                />

                <Input
                  label="Business phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+234 800 000 0000"
                  leftIcon={<Phone size={18} />}
                  error={errors.phone?.message}
                  {...register("phone")}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="business-address"
                  className="flex items-center gap-2 text-sm font-medium text-gray-700"
                >
                  <MapPin size={16} />

                  Business address
                </label>

                <textarea
                  id="business-address"
                  rows={3}
                  maxLength={
                    SETTINGS_CONFIG.MAX_ADDRESS_LENGTH
                  }
                  autoComplete="street-address"
                  placeholder="Enter your business location"
                  aria-invalid={Boolean(
                    errors.address
                  )}
                  className={fieldClassName}
                  {...register("address")}
                />

                {errors.address && (
                  <p className="text-xs text-red-600">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <p className="rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-500">
                These contact details belong to
                your business. Updating them does
                not change your personal account
                email or sign-in credentials.
              </p>
            </div>
          </SettingsSection>

          <SettingsSection
            title="Regional settings"
            description="Configure the timezone used by your business."
            icon={Globe2}
          >
            <div className="max-w-lg space-y-2">
              <label
                htmlFor="business-timezone"
                className="block text-sm font-medium text-gray-700"
              >
                Business timezone *
              </label>

              <select
                id="business-timezone"
                className={fieldClassName}
                aria-invalid={Boolean(
                  errors.timezone
                )}
                {...register("timezone")}
              >
                {timezoneOptions.map(
                  (timezone) => (
                    <option
                      key={timezone}
                      value={timezone}
                    >
                      {timezone.replace(/_/g, " ")}
                    </option>
                  )
                )}
              </select>

              {errors.timezone && (
                <p className="text-xs text-red-600">
                  {errors.timezone.message}
                </p>
              )}

              <p className="text-xs leading-relaxed text-gray-500">
                Your business timezone will be
                used for local queue times,
                operating hours and daily reports
                as those features become available.
              </p>
            </div>
          </SettingsSection>
        </fieldset>

        <SettingsSection
          title="Public business identity"
          description="Your permanent identifier within QueueLess."
          icon={LockKeyhole}
        >
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">
              Business identifier
            </p>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
              <LockKeyhole
                size={17}
                className="shrink-0 text-gray-400"
              />

              <span className="min-w-0 flex-1 break-all text-sm font-medium text-gray-600">
                {business.slug}
              </span>

              <button
                type="button"
                aria-label="Copy business identifier"
                onClick={() => {
                  void handleCopySlug();
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-200"
              >
                <Copy size={17} />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-gray-500">
              This identifier remains unchanged
              even when you update your business
              name. It will help preserve existing
              public queue links.
            </p>
          </div>
        </SettingsSection>

        {!business.isActive && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Your business is currently inactive.
            Profile editing is unavailable.
          </div>
        )}

        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div
            aria-live="polite"
            className="flex items-center gap-2 text-sm"
          >
            {isDirty ? (
              <>
                <AlertCircle
                  size={18}
                  className="shrink-0 text-amber-500"
                />

                <span className="text-amber-700">
                  You have unsaved changes.
                </span>
              </>
            ) : (
              <span className="text-gray-500">
                No unsaved changes.
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={
                !isDirty || isSaving
              }
              onClick={() =>
                setShowDiscardModal(true)
              }
            >
              <RotateCcw size={16} />

              Discard changes
            </Button>

            <Button
              type="submit"
              disabled={
                !isDirty ||
                !business.isActive
              }
              isLoading={isSaving}
              loadingText="Saving changes..."
            >
              <Save size={17} />

              Save changes
            </Button>
          </div>
        </div>
      </form>

      {showDiscardModal && (
        <Modal
          open
          title="Discard unsaved changes?"
          description="The changes you made to your business profile will be lost."
          onClose={() =>
            setShowDiscardModal(false)
          }
          className="max-w-md"
        >
          <div className="flex flex-wrap justify-end gap-3 p-5 sm:p-6">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setShowDiscardModal(false)
              }
            >
              Keep editing
            </Button>

            <Button
              type="button"
              variant="danger"
              onClick={handleDiscard}
            >
              Discard changes
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default BusinessProfileForm;
