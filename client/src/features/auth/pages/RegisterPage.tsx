import { Link, useNavigate } from "react-router-dom";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  CircleAlert,
  Mail,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import PasswordInput from "../../../components/ui/PasswordInput";

import { getApiError } from "../../../lib/api-error";

import { applyFormErrors } from "../../../lib/form-error";

import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";
import { useRegister } from "../../../hooks/useRegister";
import AuthHeader from "../../../components/AuthHeader";
import PasswordStrength from "../../../components/PasswordStrength";

export default function RegisterPage() {
  const navigate = useNavigate();

  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    mode: "onTouched",

    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = useWatch({
    control,

    name: "password",
  });

  const isLoading = isSubmitting || registerMutation.isPending;

  // ========================================
  // REGISTRATION SUBMISSION
  // ========================================

  const onSubmit = async (values: RegisterFormValues) => {
    clearErrors();

    try {
      const user = await registerMutation.mutateAsync(values);

      reset();

      toast.success(`Welcome to QueueLess, ${user.firstName}!`, {
        description: "Your account has been created successfully.",
      });

      navigate("/welcome", {
        replace: true,
      });
    } catch (error) {
      const apiError = getApiError(error);

      // Duplicate email registration.

      if (apiError.statusCode === 409) {
        setError("email", {
          type: "server",

          message: "An account with this email already exists.",
        });

        return;
      }

      // Map backend validation errors.

      const hasFieldErrors = applyFormErrors<RegisterFormValues>(
        error,

        setError,

        ["firstName", "lastName", "email", "password", "confirmPassword"],
      );

      // Display general server errors.

      if (!hasFieldErrors) {
        setError("root.serverError", {
          type: "server",

          message: apiError.message,
        });
      }
    } finally {
      registerMutation.reset();
    }
  };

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
        icon={UserPlus}
        title="Create your account."
        description="Start managing your queues and give your customers more time for what matters."
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* General server error */}

        {errors.root?.serverError?.message && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert
              size={18}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <p className="leading-relaxed">{errors.root.serverError.message}</p>
          </div>
        )}

        {/* Name fields */}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            {...register("firstName")}
            label="First name"
            placeholder="John"
            autoComplete="given-name"
            required
            disabled={isLoading}
            error={errors.firstName?.message}
          />

          <Input
            {...register("lastName")}
            label="Last name"
            placeholder="Doe"
            autoComplete="family-name"
            required
            disabled={isLoading}
            error={errors.lastName?.message}
          />
        </div>

        {/* Email address */}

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
          leftIcon={<Mail size={18} aria-hidden="true" />}
          error={errors.email?.message}
        />

        {/* Password */}

        <div className="space-y-3">
          <PasswordInput
            {...register("password")}
            label="Password"
            placeholder="Create a password"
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
          placeholder="Repeat your password"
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
          loadingText="Creating account..."
        >
          Create account
          <ArrowRight size={18} aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-7 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary-700 transition-colors hover:text-primary-900 hover:underline"
        >
          Sign in
        </Link>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 border-t border-border pt-6 text-xs text-muted">
        <ShieldCheck
          size={16}
          className="text-primary-700"
          aria-hidden="true"
        />
        Built with your privacy in mind.
      </div>
    </motion.div>
  );
}
