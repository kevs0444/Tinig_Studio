interface TinigLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
}

const SIZE_CLASSES: Record<NonNullable<TinigLogoProps["size"]>, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

export function TinigLogo({
  size = "sm",
  showWordmark = false,
  subtitle,
}: TinigLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-lg shadow-xs`}
      >
        <defs>
          <linearGradient
            id="tinig-logo-grad"
            x1="2"
            y1="2"
            x2="30"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#E85D3B" />
            <stop offset="100%" stopColor="#C63B1A" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="30" height="30" rx="8" fill="url(#tinig-logo-grad)" />
        <rect x="6.5" y="13" width="2.4" height="6" rx="1.2" fill="#FFFDF9" fillOpacity="0.88" />
        <rect x="10.7" y="9" width="2.4" height="14" rx="1.2" fill="#FFFDF9" />
        <rect x="14.9" y="6.5" width="2.4" height="19" rx="1.2" fill="#FFFDF9" />
        <rect x="19.1" y="9" width="2.4" height="14" rx="1.2" fill="#FFFDF9" />
        <rect x="23.3" y="13" width="2.4" height="6" rx="1.2" fill="#FFFDF9" fillOpacity="0.88" />
        <rect x="9.5" y="7" width="13" height="2.2" rx="1.1" fill="#FFFDF9" fillOpacity="0.96" />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="font-display text-lg font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF] whitespace-nowrap">
            Tinig Studio
          </span>
          {subtitle && (
            <span className="text-xs font-normal text-[#5F5E5A] dark:text-[#A3A199]">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
