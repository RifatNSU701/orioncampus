import Image from "next/image";

interface BrandLogoProps {
  size?: "xs" | "sm" | "md" | "lg";
  priority?: boolean;
  className?: string;
}

const sizeClasses: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  xs: "h-5",
  sm: "h-8",
  md: "h-10",
  lg: "h-12",
};

export function BrandLogo({
  size = "md",
  priority = false,
  className = "",
}: BrandLogoProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${sizeClasses[size]} ${className}`}
      style={{ aspectRatio: "43 / 12" }}
    >
      <Image
        src="/brand/logo.png"
        alt="OrionCampus"
        width={2048}
        height={2048}
        priority={priority}
        className="h-auto w-[119.07%] max-w-none select-none mix-blend-multiply"
      />
    </span>
  );
}
