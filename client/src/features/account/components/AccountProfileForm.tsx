import { useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  AlertCircle,
  Save,
  RotateCcw,
} from "lucide-react";

import { toast } from "sonner";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

import SettingsSection from "../../settings/components/SettingsSection";

import { getApiError } from "../../../lib/api-error";

import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
  accountProfileSchema,
  type AccountProfileFormValues,
} from "../schemas/account-profile.schema";

import { useUpdateAccountProfile } from "../hooks/useUpdateAccountProfile";

import type {
  AccountProfile,
  UpdateAccountProfilePayload,
} from "../types/account.types";

interface AccountProfileFormProps {
  user: AccountProfile;
}

const getDefaultValues = (user: AccountProfile): AccountProfileFormValues => ({
  firstName: user.firstName,

  lastName: user.lastName,
});

const AccountProfileForm = ({ user }: AccountProfileFormProps) => {
  const [formError, setFormError] = useState<string | null>(null);

  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const mutation = useUpdateAccountProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting, dirtyFields },
  } = useForm<AccountProfileFormValues>({
    resolver: zodResolver(accountProfileSchema),

    defaultValues: getDefaultValues(user),

    mode: "onTouched",
  });

  const isSaving = mutation.isPending || isSubmitting;

  useUnsavedChanges(isDirty);

  const handleSave = async (values: AccountProfileFormValues) => {
    setFormError(null);

    const payload: UpdateAccountProfilePayload = {};

    if (dirtyFields.firstName) {
      payload.firstName = values.firstName;
    }

    if (dirtyFields.lastName) {
      payload.lastName = values.lastName;
    }

    if (Object.keys(payload).length === 0) {
      return;
    }

    try {
      const updatedUser = await mutation.mutateAsync(payload);

      reset(getDefaultValues(updatedUser));

      toast.success("Personal profile updated successfully.");
    } catch (error) {
      setFormError(getApiError(error).message);
    }
  };

  const handleDiscard = () => {
    reset(getDefaultValues(user));

    setFormError(null);

    setShowDiscardModal(false);

    toast.info("Unsaved changes discarded.");
  };

  return (
    <>
      <SettingsSection
        title="Personal information"
        description="Manage the personal information associated with your QueueLess account."
        icon={UserRound}
      >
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
              <AlertCircle size={19} className="shrink-0" />

              {formError}
            </div>
          )}

          <fieldset disabled={isSaving} className="min-w-0 space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Input
                label="First name *"
                placeholder="Enter your first name"
                autoComplete="given-name"
                maxLength={50}
                leftIcon={<UserRound size={18} />}
                error={errors.firstName?.message}
                {...register("firstName")}
              />

              <Input
                label="Last name *"
                placeholder="Enter your last name"
                autoComplete="family-name"
                maxLength={50}
                leftIcon={<UserRound size={18} />}
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>

            <div className="space-y-2">
              <Input
                label="Email address"
                type="email"
                value={user.email}
                readOnly
                leftIcon={<Mail size={18} />}
                rightIcon={<LockKeyhole size={17} />}
                className="cursor-default bg-gray-50 text-gray-500"
              />

              {user.isEmailVerified && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <ShieldCheck size={15} />
                  Email address verified
                </div>
              )}

              <p className="text-xs leading-relaxed text-gray-500">
                Your email address is used to sign in to QueueLess. Email
                changes are currently unavailable.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="account-role"
                className="block text-sm font-medium text-gray-700"
              >
                Account type
              </label>

              <div
                id="account-role"
                className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600"
              >
                <ShieldCheck size={18} className="text-gray-400" />

                {user.role === "BUSINESS_OWNER"
                  ? "Business owner"
                  : user.role === "ADMIN"
                    ? "Administrator"
                    : user.role}

                <LockKeyhole size={16} className="ml-auto text-gray-400" />
              </div>

              <p className="text-xs text-gray-500">
                Your account type cannot be modified from profile settings.
              </p>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
            <div aria-live="polite" className="flex items-center gap-2 text-sm">
              {isDirty ? (
                <>
                  <AlertCircle size={17} className="text-amber-500" />

                  <span className="text-amber-700">Unsaved changes</span>
                </>
              ) : (
                <span className="text-gray-500">No unsaved changes</span>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isSaving}
                onClick={() => setShowDiscardModal(true)}
              >
                <RotateCcw size={16} />
                Discard changes
              </Button>

              <Button
                type="submit"
                disabled={!isDirty || isSaving}
                isLoading={isSaving}
                loadingText="Saving..."
              >
                <Save size={17} />
                Save changes
              </Button>
            </div>
          </div>
        </form>
      </SettingsSection>

      {showDiscardModal && (
        <Modal
          open
          title="Discard unsaved changes?"
          description="The changes you made to your personal profile will be lost."
          onClose={() => setShowDiscardModal(false)}
          className="max-w-md"
        >
          <div className="flex flex-wrap justify-end gap-3 p-5 sm:p-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDiscardModal(false)}
            >
              Keep editing
            </Button>

            <Button type="button" variant="danger" onClick={handleDiscard}>
              Discard changes
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default AccountProfileForm;
