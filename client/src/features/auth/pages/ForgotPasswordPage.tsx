
import { useState } from "react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import AuthHeader from "../../../components/AuthHeader";

import CheckEmailState from "../components/CheckEmailState";

import { useForgotPassword } from "../hooks/useForgotPassword";

import { useCountdown } from "../../../hooks/useCountdown";

import { getApiError } from "../../../lib/api-error";

import { applyFormErrors } from "../../../lib/form-error";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas/password-reset.schema";

const RESEND_COOLDOWN = 60;

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] =
    useState<string | null>(null);

  const forgotPasswordMutation =
    useForgotPassword();

  const countdown = useCountdown();

  const {
    register,

    handleSubmit,

    setError,

    clearErrors,

    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(
      forgotPasswordSchema
    ),

    mode: "onTouched",

    defaultValues: {
      email: "",
    },
  });

  const isLoading =
    isSubmitting ||
    forgotPasswordMutation.isPending;

  // ======================================
  // REQUEST PASSWORD RESET
  // ======================================

  const onSubmit = async (
    values: ForgotPasswordFormValues
  ) => {
    clearErrors();

    try {
      await forgotPasswordMutation.mutateAsync(
        values
      );

      setSubmittedEmail(values.email);

      countdown.start(RESEND_COOLDOWN);
    } catch (error) {
      const apiError = getApiError(error);

      const hasFieldErrors =
        applyFormErrors<ForgotPasswordFormValues>(
          error,

          setError,

          ["email"]
        );

      if (!hasFieldErrors) {
        setError("root.serverError", {
          type: "server",

          message: apiError.message,
        });
      }
    } finally {
      forgotPasswordMutation.reset();
    }
  };

  // ======================================
  // RESEND EMAIL
  // ======================================

  const handleResend = async () => {
    if (
      !submittedEmail ||
      countdown.isRunning ||
      forgotPasswordMutation.isPending
    ) {
      return;
    }

    try {
      await forgotPasswordMutation.mutateAsync({
        email: submittedEmail,
      });

      countdown.start(RESEND_COOLDOWN);

      toast.success(
        "Password reset request submitted",
        {
          description:
            "If an account exists, check your email for the latest reset link.",
        }
      );
    } catch (error) {
      const apiError = getApiError(error);

      toast.error(apiError.message);

      if (apiError.statusCode === 429) {
        countdown.start(RESEND_COOLDOWN);
      }
    } finally {
      forgotPasswordMutation.reset();
    }
  };

  // ======================================
  // CHANGE EMAIL
  // ======================================

  const handleChangeEmail = () => {
    clearErrors();

    setSubmittedEmail(null);
  };

  // ======================================
  // EMAIL CONFIRMATION STATE
  // ======================================

  if (submittedEmail) {
    return (
      <CheckEmailState
        email={submittedEmail}
        countdown={countdown.seconds}
        isResending={
          forgotPasswordMutation.isPending
        }
        onResend={() => {
          void handleResend();
        }}
        onChangeEmail={handleChangeEmail}
      />
    );
  }

  // ======================================
  // FORGOT PASSWORD FORM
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
        icon={KeyRound}
        title="Forgot password?"
        description="
          No worries, it happens. Enter your
          email address and we'll send you
          instructions to reset your password.
        "
      />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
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
            <CircleAlert
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p>
              {
                errors.root.serverError
                  .message
              }
            </p>
          </div>
        )}

        {/* Email input */}

        <Input
          {...register("email")}
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={isLoading}
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
        />

        {/* Submit button */}

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Sending reset link..."
        >
          Send reset link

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

      {/* Security information */}

      <div
        className="
          mt-10 flex items-center
          justify-center gap-2
          border-t border-border
          pt-6 text-xs text-muted
        "
      >
        <ShieldCheck
          size={16}
          className="shrink-0"
        />

        Your account security matters to us.
      </div>
    </motion.div>
  );
}
