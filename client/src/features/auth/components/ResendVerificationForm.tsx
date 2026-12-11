import { useEffect, useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { Mail, Send, Clock3, CircleCheck } from "lucide-react";

import { toast } from "sonner";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

import { useResendVerification } from "../hooks/useResendVerification";

import { getApiError } from "../../../lib/api-error";

const COOLDOWN_SECONDS = 60;

const resendSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email address is required")
    .max(254)
    .email("Enter a valid email address"),
});

type ResendFormValues = z.infer<typeof resendSchema>;

interface ResendVerificationFormProps {
  initialEmail?: string;
  initialCooldown?: boolean;
}

export default function ResendVerificationForm({
  initialEmail = "",
  initialCooldown = false,
}: ResendVerificationFormProps) {
  const resendMutation = useResendVerification();

  const [cooldownUntil, setCooldownUntil] = useState(() =>
    initialCooldown ? Date.now() + COOLDOWN_SECONDS * 1000 : 0,
  );

  const [remainingSeconds, setRemainingSeconds] = useState(
    initialCooldown ? COOLDOWN_SECONDS : 0,
  );

  const [hasRequested, setHasRequested] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ResendFormValues>({
    resolver: zodResolver(resendSchema),

    mode: "onTouched",

    defaultValues: {
      email: initialEmail,
    },
  });

  useEffect(() => {
    const updateCountdown = () => {
      setRemainingSeconds(
        Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000)),
      );
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [cooldownUntil]);

  const startCooldown = () => {
    setCooldownUntil(Date.now() + COOLDOWN_SECONDS * 1000);

    setRemainingSeconds(COOLDOWN_SECONDS);
  };

  const onSubmit = async (values: ResendFormValues) => {
    if (remainingSeconds > 0 || resendMutation.isPending) {
      return;
    }

    clearErrors("root");

    setHasRequested(false);

    try {
      await resendMutation.mutateAsync(values.email);

      startCooldown();

      setHasRequested(true);

      toast.success("Verification request submitted.");
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.statusCode === 429) {
        startCooldown();
      }

      setError("root.serverError", {
        type: "server",

        message: apiError.message,
      });
    } finally {
      resendMutation.reset();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input
        label="Email address"
        type="email"
        placeholder="Enter your email address"
        autoComplete="email"
        leftIcon={<Mail size={18} />}
        error={errors.email?.message}
        disabled={resendMutation.isPending}
        {...register("email")}
      />

      {errors.root?.serverError?.message && (
        <div
          role="alert"
          className="
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm
            leading-6 text-red-800
          "
        >
          {errors.root.serverError.message}
        </div>
      )}

      {hasRequested && (
        <div
          role="status"
          className="
            flex items-start gap-3
            rounded-xl border
            border-primary-100
            bg-primary-50 p-4
          "
        >
          <CircleCheck
            size={20}
            className="
              mt-0.5 shrink-0
              text-primary-700
            "
          />

          <p
            className="
              text-sm leading-6
              text-primary-800
            "
          >
            If an eligible unverified account exists with this email address, a
            verification email will be sent. Please check your inbox and spam
            folder.
          </p>
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={remainingSeconds > 0}
        isLoading={resendMutation.isPending}
        loadingText="Submitting request..."
      >
        {remainingSeconds > 0 ? (
          <>
            <Clock3 size={18} />
            Resend in {remainingSeconds}s
          </>
        ) : (
          <>
            <Send size={18} />
            Resend verification email
          </>
        )}
      </Button>
    </form>
  );
}
