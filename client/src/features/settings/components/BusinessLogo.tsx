import { useState } from "react";

import { cn } from "../../../lib/utils";

import { getBusinessInitials } from "../constants/settings.constants";

type LogoSize = "sm" | "md" | "lg" | "xl";

interface BusinessLogoProps {
  name: string;
  logoUrl?: string | null;
  size?: LogoSize;
  className?: string;
}

const sizeClasses: Record<LogoSize, string> = {
  sm: "h-9 w-9 rounded-lg text-sm",

  md: "h-12 w-12 rounded-xl text-base",

  lg: "h-20 w-20 rounded-2xl text-2xl",

  xl: "h-28 w-28 rounded-2xl text-3xl",
};

const BusinessLogo = ({
  name,
  logoUrl,
  size = "md",
  className,
}: BusinessLogoProps) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const showImage = Boolean(logoUrl) && failedUrl !== logoUrl;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden border border-emerald-100 bg-emerald-50 font-bold text-emerald-700",
        sizeClasses[size],
        className,
      )}
    >
      {showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-contain"
          draggable={false}
          onError={() => setFailedUrl(logoUrl)}
        />
      ) : (
        <span aria-hidden="true">{getBusinessInitials(name)}</span>
      )}
    </div>
  );
};

export default BusinessLogo;
