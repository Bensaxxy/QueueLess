import { Link } from "react-router-dom";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { ArrowRight, Mail, UserPlus, ShieldCheck } from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Input from "../../../components/ui/Input";

import PasswordInput from "../../../components/ui/PasswordInput";


import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";
import PasswordStrength from "../../../components/PasswordStrength";
import AuthHeader from "../../../components/AuthHeader";

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    control,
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

  const onSubmit = async (_values: RegisterFormValues) => {
    // Temporary submission handler.
    // Actual API integration comes in Phase 2.8.

    await new Promise<void>((resolve) => setTimeout(resolve, 700));

    toast.info("Form validation successful", {
      description: "Registration API integration is coming in the next phase.",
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
        icon={UserPlus}
        title="Create your account."
        description="Start managing your queues and give your customers more time for what matters."
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name fields */}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            {...register("firstName")}
            label="First name"
            placeholder="John"
            autoComplete="given-name"
            required
            disabled={isSubmitting}
            error={errors.firstName?.message}
          />

          <Input
            {...register("lastName")}
            label="Last name"
            placeholder="Doe"
            autoComplete="family-name"
            required
            disabled={isSubmitting}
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
          disabled={isSubmitting}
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
            disabled={isSubmitting}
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
          disabled={isSubmitting}
          error={errors.confirmPassword?.message}
        />

        {/* Submit button */}

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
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
