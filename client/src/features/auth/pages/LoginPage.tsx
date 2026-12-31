import { Link, useLocation, useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Mail,
  LockKeyhole,
  LogIn,
  ArrowRight,
  CircleCheck,
  CheckCircle2,
} from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import PasswordInput from "../../../components/ui/PasswordInput";
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";

import { getApiError } from "../../../lib/api-error";

import { applyFormErrors } from "../../../lib/form-error";

import type { LoginNavigationState } from "../types/auth.types";
import { useLogin } from "../../../hooks/useLogin";
import AuthHeader from "../../../components/AuthHeader";

export default function LoginPage() {
  const navigate = useNavigate();

  const location = useLocation();

  const loginMutation = useLogin();

  const state = location.state as LoginNavigationState | null;

  const emailVerified = state?.emailVerified === true;

  const initialEmail = typeof state?.email === "string" ? state.email : "";
  const passwordChanged = location.state?.passwordChanged === true;

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    mode: "onTouched",

    defaultValues: {
      email: initialEmail,

      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    clearErrors("root");

    try {
      await loginMutation.mutateAsync(values);

      toast.success("Welcome back!");

      const returnTo = typeof state?.returnTo === "string" && state.returnTo.startsWith("/") && !state.returnTo.startsWith("//")
        ? state.returnTo
        : "/welcome";
      navigate(returnTo, {
        replace: true,
      });
    } catch (error) {
      const apiError = getApiError(error);

      // Correct credentials but
      // email has not been verified.

      if (apiError.code === "EMAIL_NOT_VERIFIED") {
        toast.info(
          "Email verification required.",

          {
            description: "Please verify your email address before signing in.",
          },
        );

        navigate("/check-email", {
          replace: true,

          state: {
            email: values.email,
          },
        });

        return;
      }

      const hasFieldErrors = applyFormErrors(error, setError, [
        "email",
        "password",
      ]);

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
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
      }}
      className="w-full"
    >
      <AuthHeader
        icon={LogIn}
        title="Welcome back."
        description="
          Sign in to manage your queues
          and business.
        "
      />

      {passwordChanged && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <CheckCircle2 size={21} className="shrink-0 text-emerald-600" />

          <div>
            <p className="text-sm font-semibold text-emerald-800">
              Password changed successfully
            </p>

            <p className="mt-1 text-xs leading-relaxed text-emerald-700">
              Please sign in using your new password.
            </p>
          </div>
        </div>
      )}

      {/* Successful verification notice */}

      {emailVerified && (
        <div
          role="status"
          className="
            mb-6 flex items-start gap-3
            rounded-xl border
            border-primary-200
            bg-primary-50 p-4
          "
        >
          <CircleCheck
            size={22}
            className="
              shrink-0 text-primary-700
            "
          />

          <div>
            <p
              className="
                text-sm font-semibold
                text-primary-900
              "
            >
              Email successfully verified
            </p>

            <p
              className="
                mt-1 text-sm leading-6
                text-primary-800
              "
            >
              Your account is ready. You can now sign in.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {errors.root?.serverError?.message && (
          <div
            role="alert"
            className="
              rounded-xl border
              border-red-200 bg-red-50
              p-4 text-sm leading-6
              text-red-800
            "
          >
            {errors.root.serverError.message}
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          disabled={loginMutation.isPending}
          {...register("email")}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          leftIcon={<LockKeyhole size={18} />}
          error={errors.password?.message}
          disabled={loginMutation.isPending}
          {...register("password")}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="
              text-sm font-semibold
              text-primary-700
              hover:text-primary-800
            "
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={loginMutation.isPending}
          loadingText="Signing in..."
        >
          Sign in
          <ArrowRight size={18} />
        </Button>
      </form>

      <p
        className="
          mt-7 text-center
          text-sm text-muted
        "
      >
        Don't have an account?{" "}
        <Link
          to="/register"
          className="
            font-semibold
            text-primary-700
            hover:text-primary-800
          "
        >
          Create account
        </Link>
      </p>

      <div
        className="
          mt-5 border-t border-border
          pt-5 text-center
        "
      >
        <Link
          to="/check-email"
          className="
            text-sm font-medium
            text-muted
            hover:text-primary-700
          "
        >
          Need a new verification email?
        </Link>
      </div>
    </motion.div>
  );
}
