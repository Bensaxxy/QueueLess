import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import Input from "./Input";

type PasswordInputProps = Omit<
  ComponentPropsWithoutRef<typeof Input>,
  "type" | "rightIcon"
>;

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ leftIcon, disabled, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
      <Input
        {...props}
        ref={ref}
        disabled={disabled}
        type={isVisible ? "text" : "password"}
        leftIcon={leftIcon ?? <LockKeyhole size={18} aria-hidden="true" />}
        rightIcon={
          <button
            type="button"
            disabled={disabled}
            aria-label={isVisible ? "Hide password" : "Show password"}
            onClick={() => setIsVisible((previous) => !previous)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-gray-100 hover:text-foreground disabled:opacity-50"
          >
            {isVisible ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        }
      />
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
