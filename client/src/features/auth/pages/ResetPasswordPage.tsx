import { useEffect, useState } from "react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { Link, useLocation, useNavigate } from "react-router-dom";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { motion } from "motion/react";

import Button from "../../../components/ui/Button";

import PasswordInput from "../../../components/ui/PasswordInput";

import InvalidResetLink from "../components/InvalidResetLink";

import ResetPasswordSuccess from "../components/ResetPasswordSuccess";

import { useResetPassword } from "../hooks/useResetPassword";

import { getApiError } from "../../../lib/api-error";

import { applyFormErrors } from "../../../lib/form-error";

import {
  resetPasswordSchema,
  resetTokenSchema,
  type ResetPasswordFormValues,
} from "../schemas/password-reset.schema";
import AuthHeader from "../../../components/AuthHeader";
import PasswordStrength from "../../../components/PasswordStrength";

type ResetPageState = "form" | "invalid" | "success";

// ========================================
// EXTRACT TOKEN FROM URL FRAGMENT
// ========================================

const extractResetToken = (hash: string): string | null => {
  const params = new URLSearchParams(hash.replace(/^#/, ""));

  const token = params.get("token");

  const result = resetTokenSchema.safeParse(token);

  return result.success ? result.data : null;
};

// ========================================
// RESET PASSWORD PAGE
// ========================================

export default function ResetPasswordPage() {
  const location = useLocation();

  const navigate = useNavigate();

  const resetPasswordMutation = useResetPassword();

  const routeToken = (location.state as { resetToken?: unknown } | null)
    ?.resetToken;
  const tokenFromState = resetTokenSchema.safeParse(routeToken);
  const token =
    extractResetToken(location.hash) ??
    (tokenFromState.success ? tokenFromState.data : null);

  const [pageState, setPageState] = useState<ResetPageState>(() =>
    token ? "form" : "invalid",
  );

  const {
    register,

    handleSubmit,

    control,

    setError,

    clearErrors,

    reset,

    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),

    mode: "onTouched",

    defaultValues: {
      password: "",

      confirmPassword: "",
    },
  });

  const password = useWatch({
    control,

    name: "password",
  });

  const isLoading = isSubmitting || resetPasswordMutation.isPending;

  // ======================================
  // CAPTURE AND REMOVE TOKEN FROM URL
  // ======================================

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const incomingToken = extractResetToken(location.hash);

    navigate(
      {
        pathname: location.pathname,

        search: "",

        hash: "",
      },

      {
        replace: true,
        state: { resetToken: incomingToken },
      },
    );
  }, [location.hash, location.pathname, navigate, reset]);

  // ======================================
  // SUBMIT NEW PASSWORD
  // ======================================

  const onSubmit = async (values: ResetPasswordFormValues) => {
    clearErrors();

    if (!token) {
      setPageState("invalid");

      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        token,

        password: values.password,

        confirmPassword: values.confirmPassword,
      });

      reset();

      setPageState("success");
    } catch (error) {
      const apiError = getApiError(error);

      const hasTokenError = apiError.errors.some(
        (fieldError) => fieldError.field === "token",
      );

      const isInvalidToken =
        apiError.statusCode === 400 &&
        (hasTokenError ||
          apiError.message ===
            "This password reset link is invalid or has expired. Please request a new one.");

      if (isInvalidToken) {
        reset();

        setPageState("invalid");

        return;
      }

      const hasFieldErrors = applyFormErrors<ResetPasswordFormValues>(
        error,

        setError,

        ["password", "confirmPassword"],
      );

      if (!hasFieldErrors) {
        setError("root.serverError", {
          type: "server",

          message: apiError.message,
        });
      }
    } finally {
      resetPasswordMutation.reset();
    }
  };

  // ======================================
  // SUCCESS STATE
  // ======================================

  if (pageState === "success") {
    return <ResetPasswordSuccess />;
  }

  // ======================================
  // INVALID LINK STATE
  // ======================================

  if (pageState === "invalid" || !token) {
    return <InvalidResetLink />;
  }

  // ======================================
  // RESET PASSWORD FORM
  // ======================================

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.35,
      }}
      className="w-full"
    >
      <AuthHeader
        icon={LockKeyhole}
        title="Create a new password"
        description="
          Choose a strong, unique password
          to keep your QueueLess account
          safe and secure.
        "
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Server error */}

        {errors.root?.serverError && (
          <div
            role="alert"
            className="
              flex items-start gap-3
              rounded-xl border
              border-red-200 bg-red-50
              p-4 text-sm text-red-700
            "
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <p>{errors.root.serverError.message}</p>
          </div>
        )}

        {/* New password */}

        <div className="space-y-3">
          <PasswordInput
            {...register("password")}
            label="New password"
            placeholder="Enter your new password"
            autoComplete="new-password"
            required
            disabled={isLoading}
            error={errors.password?.message}
          />

          <PasswordStrength password={password ?? ""} />
        </div>

        {/* Confirm password */}

        <PasswordInput
          {...register("confirmPassword")}
          label="Confirm password"
          placeholder="Repeat your new password"
          autoComplete="new-password"
          required
          disabled={isLoading}
          error={errors.confirmPassword?.message}
        />

        {/* Submit button */}

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Resetting password..."
        >
          Reset password
          <ArrowRight size={18} />
        </Button>
      </form>

      {/* Back to login */}

      <div className="mt-7 text-center">
        <Link
          to={APP_ROUTES.LOGIN}
          className="
            inline-flex items-center
            justify-center gap-2
            text-sm font-semibold
            text-primary-700
            hover:text-primary-800
          "
        >
          <ArrowLeft size={17} />
          Back to sign in
        </Link>
      </div>

      {/* Security notice */}

      <div
        className="
          mt-9 flex items-start gap-3
          rounded-xl border
          border-border bg-background
          p-4
        "
      >
        <ShieldCheck
          size={20}
          className="
            mt-0.5 shrink-0
            text-primary-700
          "
        />

        <p
          className="
            text-xs leading-6 text-muted
          "
        >
          For your security, resetting your password will sign you out of
          previous login sessions.
        </p>
      </div>
    </motion.div>
  );
}
