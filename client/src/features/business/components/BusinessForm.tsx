
import { useMemo } from "react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe2,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import {
  BUSINESS_CATEGORIES,
  BUSINESS_CATEGORY_LABELS,
  BUSINESS_CONFIG,
  getDefaultTimezone,
  getTimezones,
  type BusinessCategory,
} from "../constants/business.constants";

import {
  businessSchema,
  type BusinessFormValues,
} from "../schemas/business.schema";

import type {
  Business,
  CreateBusinessPayload,
} from "../types/business.types";

interface BusinessFormProps {
  business?: Business;

  isLoading?: boolean;

  error?: string | null;

  submitLabel?: string;

  onSubmit: (
    payload: CreateBusinessPayload
  ) => void | Promise<void>;
}

const selectClassName =
  "h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const BusinessForm = ({
  business,
  isLoading = false,
  error,
  submitLabel = "Create business",
  onSubmit,
}: BusinessFormProps) => {
  const defaultTimezone =
    business?.timezone || getDefaultTimezone();

  const timezones = useMemo(
    () =>
      Array.from(
        new Set([
          defaultTimezone,
          ...getTimezones(),
        ])
      ).sort(),
    [defaultTimezone]
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BusinessFormValues>({
    resolver: zodResolver(businessSchema),

    defaultValues: {
      name: business?.name ?? "",
      category: business?.category ?? "",
      description: business?.description ?? "",
      email: business?.email ?? "",
      phone: business?.phone ?? "",
      address: business?.address ?? "",
      timezone: defaultTimezone,
    },

    mode: "onTouched",
  });

  const description = useWatch({ control, name: "description" });

  const handleFormSubmit = async (
    values: BusinessFormValues
  ) => {
    await onSubmit({
      name: values.name.trim(),

      category:
        values.category as BusinessCategory,

      description:
        values.description.trim() || null,

      email:
        values.email.trim().toLowerCase() || null,

      phone:
        values.phone.trim() || null,

      address:
        values.address.trim() || null,

      timezone: values.timezone,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-6"
      noValidate
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <fieldset
        disabled={isLoading}
        className="min-w-0 space-y-6"
      >
        {/* Business information */}

        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Business information
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Enter the basic details of your business.
            </p>
          </div>

          <Input
            label="Business name *"
            placeholder="e.g. Elite Cuts Barbershop"
            leftIcon={<Building2 size={18} />}
            error={errors.name?.message}
            autoComplete="organization"
            maxLength={BUSINESS_CONFIG.MAX_NAME_LENGTH}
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
              aria-invalid={Boolean(errors.category)}
              aria-describedby={
                errors.category
                  ? "business-category-error"
                  : undefined
              }
              className={`${selectClassName} ${
                errors.category
                  ? "border-red-500"
                  : ""
              }`}
              {...register("category")}
            >
              <option value="">
                Select a category
              </option>

              {BUSINESS_CATEGORIES.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {BUSINESS_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>

            {errors.category && (
              <p
                id="business-category-error"
                className="text-xs text-red-600"
              >
                {errors.category.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="business-description"
              className="block text-sm font-medium text-gray-700"
            >
              Business description

              <span className="ml-2 text-xs font-normal text-gray-400">
                Optional
              </span>
            </label>

            <textarea
              id="business-description"
              rows={4}
              maxLength={
                BUSINESS_CONFIG.MAX_DESCRIPTION_LENGTH
              }
              placeholder="Tell customers a little about your business..."
              aria-invalid={Boolean(errors.description)}
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15"
              {...register("description")}
            />

            <div className="flex justify-between gap-3">
              <p className="text-xs text-red-600">
                {errors.description?.message}
              </p>

              <span className="ml-auto text-xs text-gray-400">
                {description.length}/
                {BUSINESS_CONFIG.MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Contact information */}

        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Contact information
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Help customers know how to reach your business.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Business email"
              type="email"
              placeholder="contact@example.com"
              leftIcon={<Mail size={18} />}
              error={errors.email?.message}
              autoComplete="email"
              {...register("email")}
            />

            <Input
              label="Phone number"
              type="tel"
              placeholder="+234"
              leftIcon={<Phone size={18} />}
              error={errors.phone?.message}
              autoComplete="tel"
              {...register("phone")}
            />
          </div>

          <Input
            label="Business address"
            placeholder="Enter your business address"
            leftIcon={<MapPin size={18} />}
            error={errors.address?.message}
            autoComplete="street-address"
            {...register("address")}
          />
        </div>

        <div className="border-t border-gray-100" />

        {/* Timezone */}

        <div className="space-y-2">
          <label
            htmlFor="business-timezone"
            className="flex items-center gap-2 text-sm font-medium text-gray-700"
          >
            <Globe2
              size={16}
              className="text-gray-400"
            />

            Business timezone *
          </label>

          <select
            id="business-timezone"
            aria-invalid={Boolean(errors.timezone)}
            aria-describedby="business-timezone-help"
            className={selectClassName}
            {...register("timezone")}
          >
            {timezones.map((timezone) => (
              <option
                key={timezone}
                value={timezone}
              >
                {timezone.replace(/_/g, " ")}
              </option>
            ))}
          </select>

          <p
            id="business-timezone-help"
            className="text-xs leading-relaxed text-gray-500"
          >
            This timezone will be used for queue schedules
            and business activity reports.
          </p>

          {errors.timezone && (
            <p className="text-xs text-red-600">
              {errors.timezone.message}
            </p>
          )}
        </div>
      </fieldset>

      <Button
        type="submit"
        fullWidth
        size="lg"
        isLoading={isLoading}
        loadingText="Saving business..."
      >
        {submitLabel}

        <ArrowRight size={18} />
      </Button>

      <p className="text-center text-xs leading-relaxed text-gray-400">
        You can update your business information at any time.
      </p>
    </form>
  );
};

export default BusinessForm;
