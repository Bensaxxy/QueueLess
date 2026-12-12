
import { useState } from "react";

import { cn } from "../../../lib/utils";

type AvatarSize =
  | "sm"
  | "md"
  | "lg"
  | "xl";

interface AccountAvatarProps {
  firstName: string;

  lastName: string;

  avatarUrl?: string | null;

  size?: AvatarSize;

  className?: string;
}

const sizeClasses: Record<
  AvatarSize,
  string
> = {
  sm: "h-9 w-9 text-sm",

  md: "h-12 w-12 text-base",

  lg: "h-16 w-16 text-xl",

  xl: "h-24 w-24 text-3xl",
};

const AccountAvatar = ({
  firstName,
  lastName,
  avatarUrl,
  size = "md",
  className,
}: AccountAvatarProps) => {
  const [failedUrl, setFailedUrl] =
    useState<string | null>(null);

  const initials =
    `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`
      .toUpperCase() || "QL";

  const showImage =
    Boolean(avatarUrl) &&
    failedUrl !== avatarUrl;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-100 bg-emerald-50 font-semibold text-emerald-700",
        sizeClasses[size],
        className
      )}
    >
      {showImage && avatarUrl ? (
        <img
          src={avatarUrl}
          alt={`${firstName} ${lastName}`}
          className="h-full w-full object-cover"
          draggable={false}
          onError={() =>
            setFailedUrl(avatarUrl)
          }
        />
      ) : (
        <span aria-hidden="true">
          {initials}
        </span>
      )}
    </div>
  );
};

export default AccountAvatar;
