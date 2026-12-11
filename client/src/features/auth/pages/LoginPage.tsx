import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { ArrowRight, LogIn, Mail, ShieldCheck } from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import PasswordInput from "../../../components/ui/PasswordInput";

import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import AuthHeader from "../../../components/AuthHeader";

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    mode: "onTouched",

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (_values: LoginFormValues) => {
    // Temporary submission handler.
    // Actual API integration comes in Phase 2.8.

    await new Promise<void>((resolve) => setTimeout(resolve, 700));

    toast.info("Form validation successful", {
      description: "Login API integration is coming in the next phase.",
    });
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
        description="Sign in to manage your business and create better waiting experiences."
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          {...register("email")}
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={isSubmitting}
          leftIcon={<Mail size={18} aria-hidden="true" />}
          error={errors.email?.message}
        />

        <PasswordInput
          {...register("password")}
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          disabled={isSubmitting}
          error={errors.password?.message}
        />

        <div className="flex justify-end">
          <span className="text-xs text-muted">
            Password recovery coming soon
          </span>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText="Signing in..."
        >
          Sign in
          <ArrowRight size={18} aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-7 text-center text-sm text-muted">
        New to QueueLess?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary-700 transition-colors hover:text-primary-900 hover:underline"
        >
          Create an account
        </Link>
      </div>

      <div className="mt-10 flex items-center justify-center gap-2 border-t border-border pt-6 text-xs text-muted">
        <ShieldCheck
          size={16}
          className="text-primary-700"
          aria-hidden="true"
        />
        Your account security matters to us.
      </div>
    </motion.div>
  );
}
