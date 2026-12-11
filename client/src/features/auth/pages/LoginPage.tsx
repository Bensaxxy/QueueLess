import { Link, useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  CircleAlert,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import PasswordInput from "../../../components/ui/PasswordInput";

import { getApiError } from "../../../lib/api-error";

import { applyFormErrors } from "../../../lib/form-error";

import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { useLogin } from "../../../hooks/useLogin";
import AuthHeader from "../../../components/AuthHeader";

export default function LoginPage() {
  const navigate = useNavigate();

  const loginMutation = useLogin();

  const {
    register,

    handleSubmit,

    setError,

    clearErrors,

    reset,

    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    mode: "onTouched",

    defaultValues: {
      email: "",

      password: "",
    },
  });

  const isLoading = isSubmitting || loginMutation.isPending;

  // ======================================
  // LOGIN SUBMISSION
  // ======================================

  const onSubmit = async (values: LoginFormValues) => {
    clearErrors();

    try {
      const user = await loginMutation.mutateAsync(values);

      reset();

      toast.success(`Welcome back, ${user.firstName}!`, {
        description: "You have successfully signed in.",
      });

      navigate("/welcome", {
        replace: true,
      });
    } catch (error) {
      const apiError = getApiError(error);

      const hasFieldErrors = applyFormErrors<LoginFormValues>(
        error,

        setError,

        ["email", "password"],
      );

      if (!hasFieldErrors) {
        setError("root.serverError", {
          type: "server",

          message: apiError.message,
        });
      }
    } finally {
      loginMutation.reset();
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
        icon={LogIn}
        title="Welcome back."
        description="
          Sign in to manage your business
          and create better waiting
          experiences.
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

        {/* Email */}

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

        {/* Password */}

        <PasswordInput
          {...register("password")}
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          disabled={isLoading}
          error={errors.password?.message}
        />

        {/* Forgot password */}

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="
              text-sm font-semibold
              text-primary-700
              transition-colors
              hover:text-primary-800
              hover:underline
            "
          >
            Forgot password?
          </Link>
        </div>

        {/* Sign in button */}

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Signing in..."
        >
          Sign in
          <ArrowRight size={18} />
        </Button>
      </form>

      {/* Registration link */}

      <p
        className="
          mt-7 text-center
          text-sm text-muted
        "
      >
        New to QueueLess?{" "}
        <Link
          to="/register"
          className="
            font-semibold text-primary-700
            hover:text-primary-800
            hover:underline
          "
        >
          Create an account
        </Link>
      </p>

      {/* Security information */}

      <div
        className="
          mt-10 flex items-center
          justify-center gap-2
          border-t border-border
          pt-6 text-xs text-muted
        "
      >
        <ShieldCheck size={16} className="shrink-0" />
        Your account security matters to us.
      </div>
    </motion.div>
  );
}
