import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  KeyRound,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Modal from "../../../components/ui/Modal";

import PasswordInput from "../../../components/ui/PasswordInput";

import { getApiError } from "../../../lib/api-error";

import { cn } from "../../../lib/utils";
import { APP_ROUTES } from "../../../routes/route.constants";

import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../schemas/change-password.schema";

import { useChangePassword } from "../hooks/useChangePassword";

interface ChangePasswordModalProps {
  onClose: () => void;
}

const PasswordRequirements = ({ password }: { password: string }) => {
  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "An uppercase letter",
      met: /[A-Z]/.test(password),
    },
    {
      label: "A lowercase letter",
      met: /[a-z]/.test(password),
    },
    {
      label: "A number",
      met: /[0-9]/.test(password),
    },
    {
      label: "A special character",
      met: /[^a-zA-Z0-9]/.test(password),
    },
  ];

  const score = requirements.filter((requirement) => requirement.met).length;

  const strengthLabel = score <= 2 ? "Weak" : score <= 4 ? "Fair" : "Strong";

  const strengthColor =
    score <= 2 ? "bg-red-500" : score <= 4 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-600">
          Password strength
        </span>

        <span
          className={cn(
            "text-xs font-semibold",
            score <= 2
              ? "text-red-600"
              : score <= 4
                ? "text-amber-600"
                : "text-emerald-600",
          )}
        >
          {password ? strengthLabel : "Not entered"}
        </span>
      </div>

      <div className="flex gap-1.5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              index < score ? strengthColor : "bg-gray-200",
            )}
          />
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {requirements.map((requirement) => (
          <div
            key={requirement.label}
            className={cn(
              "flex items-center gap-2 text-xs",
              requirement.met ? "text-emerald-700" : "text-gray-500",
            )}
          >
            {requirement.met ? (
              <CheckCircle2 size={14} />
            ) : (
              <Circle size={14} />
            )}

            {requirement.label}
          </div>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-gray-500">
        Use a long, unique password. Uppercase letters, numbers and symbols are
        suggestions, not mandatory requirements.
      </p>
    </div>
  );
};

const ChangePasswordModal = ({ onClose }: ChangePasswordModalProps) => {
  const navigate = useNavigate();

  const mutation = useChangePassword();

  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),

    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },

    mode: "onTouched",
  });

  const newPassword = useWatch({
    control,
    name: "newPassword",
  });

  const isBusy = mutation.isPending || isSubmitting;

  const handleClose = () => {
    if (isBusy) {
      return;
    }

    reset();

    mutation.reset();

    setFormError(null);

    onClose();
  };

  const handleChangePassword = async (values: ChangePasswordFormValues) => {
    setFormError(null);

    try {
      await mutation.mutateAsync(values);

      reset();

      toast.success("Password updated successfully. Please sign in again.");

      navigate(APP_ROUTES.LOGIN, {
        replace: true,

        state: {
          passwordChanged: true,
        },
      });
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.code === "INVALID_CURRENT_PASSWORD") {
        setError(
          "currentPassword",
          {
            type: "server",
            message: apiError.message,
          },
          {
            shouldFocus: true,
          },
        );

        return;
      }

      if (apiError.code === "PASSWORD_REUSED") {
        setError(
          "newPassword",
          {
            type: "server",
            message: apiError.message,
          },
          {
            shouldFocus: true,
          },
        );

        return;
      }

      if (apiError.statusCode === 401 || apiError.statusCode === 403) {
      navigate(APP_ROUTES.LOGIN, {
          replace: true,
        });

        return;
      }

      setFormError(apiError.message);
    } finally {
      mutation.reset();
    }
  };

  return (
    <Modal
      open
      title="Change password"
      description="Update your account password to keep your QueueLess account secure."
      onClose={handleClose}
      className="max-w-lg"
    >
      <form
        noValidate
        onSubmit={handleSubmit(handleChangePassword)}
        className="space-y-6 p-5 sm:p-6"
      >
        <div className="flex items-center gap-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <KeyRound size={22} />
          </div>

          <div>
            <p className="text-sm font-semibold text-emerald-900">
              Secure your account
            </p>

            <p className="mt-1 text-xs leading-relaxed text-emerald-700">
              Choose a password you do not use on other websites.
            </p>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="shrink-0" />

            {formError}
          </div>
        )}

        <fieldset disabled={isBusy} className="min-w-0 space-y-5">
          <div className="space-y-2">
            <PasswordInput
              label="Current password"
              placeholder="Enter current password"
              autoComplete="current-password"
              error={errors.currentPassword?.message}
              {...register("currentPassword")}
            />

            {!isBusy && (
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  Forgot your password?
                </Link>
              </div>
            )}
          </div>

          <PasswordInput
            label="New password"
            placeholder="Enter new password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />

          <PasswordRequirements password={newPassword ?? ""} />

          <PasswordInput
            label="Confirm new password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </fieldset>

        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert size={22} className="shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              You will be signed out
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Changing your password will sign you out of all devices, including
              this one. You will need to sign in again using your new password.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={handleClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isBusy}
            isLoading={isBusy}
            loadingText="Updating password..."
          >
            <KeyRound size={17} />
            Update password
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ChangePasswordModal;
