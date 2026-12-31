
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useEffect } from "react";
import { APP_ROUTES } from "../../../routes/route.constants";

import {
  useForm,
  useWatch,
} from "react-hook-form";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import {
  User,
  UserPlus,
  Mail,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

import { motion } from "motion/react";

import { toast } from "sonner";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import PasswordInput from "../../../components/ui/PasswordInput";

import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";

import {
  useRegister,
} from "../hooks/useRegister";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  applyFormErrors,
} from "../../../lib/form-error";
import AuthHeader from "../../../components/AuthHeader";
import PasswordStrength from "../../../components/PasswordStrength";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const registrationState = location.state as { returnTo?: unknown; email?: unknown } | null;
  const candidateReturnTo = typeof registrationState?.returnTo === "string" ? registrationState.returnTo : undefined;
  const returnTo = candidateReturnTo?.startsWith("/") && !candidateReturnTo.startsWith("//") ? candidateReturnTo : undefined;
  const invitedEmail = typeof registrationState?.email === "string" ? registrationState.email : "";
  useEffect(() => {
    if (!returnTo) return;
    try { sessionStorage.setItem("queueless.auth.returnTo", returnTo); } catch { /* Navigation can still complete in memory. */ }
  }, [returnTo]);

  const registerMutation =
    useRegister();

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    mode: "onTouched",

    defaultValues: {
      firstName: "",
      lastName: "",
      email: invitedEmail,
      password: "",
      confirmPassword: "",
    },
  });

  const password = useWatch({
    control,
    name: "password",
  });

  const onSubmit = async (
    values: RegisterFormValues
  ) => {
    clearErrors("root");

    try {
      const result =
        await registerMutation.mutateAsync(
          values
        );

      toast.success(
        "Account created successfully."
      );

      // Do not authenticate the user.
      // Redirect to email verification.

      navigate("/check-email", {
        replace: true,

        state: {
          email: result.user.email,

          verificationEmailSent:
            result.verificationEmailSent,
          returnTo,
        },
      });
    } catch (error) {
      const apiError =
        getApiError(error);

      const hasFieldErrors =
        applyFormErrors(
          error,
          setError,
          [
            "firstName",
            "lastName",
            "email",
            "password",
            "confirmPassword",
          ]
        );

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
        icon={UserPlus}
        title="Create your account."
        description="
          Start managing queues and creating
          better waiting experiences for
          your customers.
        "
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5"
      >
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

        <div
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2
          "
        >
          <Input
            label="First name"
            placeholder="John"
            autoComplete="given-name"
            leftIcon={<User size={18} />}
            error={errors.firstName?.message}
            disabled={registerMutation.isPending}
            {...register("firstName")}
          />

          <Input
            label="Last name"
            placeholder="Doe"
            autoComplete="family-name"
            leftIcon={<User size={18} />}
            error={errors.lastName?.message}
            disabled={registerMutation.isPending}
            {...register("lastName")}
          />
        </div>

        <Input
          label="Email address"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          disabled={registerMutation.isPending}
          {...register("email")}
        />

        <div className="space-y-3">
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            autoComplete="new-password"
            leftIcon={<LockKeyhole size={18} />}
            error={errors.password?.message}
            disabled={registerMutation.isPending}
            {...register("password")}
          />

          <PasswordStrength
            password={password}
          />
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          leftIcon={<LockKeyhole size={18} />}
          error={errors.confirmPassword?.message}
          disabled={registerMutation.isPending}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={registerMutation.isPending}
          loadingText="Creating account..."
        >
          Create account

          <ArrowRight size={18} />
        </Button>

        <p
          className="
            text-center text-xs
            leading-6 text-muted
          "
        >
          You will need to verify your email
          address before signing in to
          your account.
        </p>
      </form>

      <p
        className="
          mt-7 text-center
          text-sm text-muted
        "
      >
        Already have an account?{" "}

        <Link
          to={APP_ROUTES.LOGIN}
          className="
            font-semibold
            text-primary-700
            hover:text-primary-800
          "
        >
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
