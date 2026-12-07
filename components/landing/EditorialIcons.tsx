import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowRightIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M2.5 8h11M9.5 4l4 4-4 4" strokeLinecap="square" />
    </svg>
  );
}

export function SparkleIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M10 2.2l1.6 5.2 5.2 1.6-5.2 1.6L10 15.8l-1.6-5.2-5.2-1.6 5.2-1.6L10 2.2z" />
      <path d="M15.8 13.8l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6.6-1.8z" />
    </svg>
  );
}

export function ScanTargetIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M3 6.5V3h3.5M17 6.5V3h-3.5M3 13.5V17h3.5M17 13.5V17h-3.5" />
      <circle cx="10" cy="10" r="3.2" />
      <path d="M10 5.5v1.3M10 13.2v1.3M5.5 10h1.3M13.2 10h1.3" />
    </svg>
  );
}

export function UserMinimalIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="6.6" r="3.1" />
      <path d="M4.2 16.5c.7-2.9 2.9-4.5 5.8-4.5s5.1 1.6 5.8 4.5" />
    </svg>
  );
}

export function DocumentCheckIcon({ className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M6 3h9l4 4v14H6V3z" />
      <path d="M15 3v4h4" />
      <path d="M9.2 13.5l2 2 3.8-4.2" />
      <path d="M9 9h3" />
    </svg>
  );
}

export function CloudSyncIcon({ className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M6.8 17.5h10.7a3.5 3.5 0 00.5-6.96A5.5 5.5 0 007.4 9.1 4 4 0 006.8 17.5z" />
      <path d="M12 11v4.5M10.2 13.7L12 15.5l1.8-1.8" />
    </svg>
  );
}

export function PageRatioIcon({ className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="4.5" y="3.5" width="15" height="17" />
      <path d="M8 8h8M8 11.5h8M8 15h5" />
      <path d="M14.5 16.5h2v-2" />
    </svg>
  );
}

export function ShieldLockIcon({ className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="5" y="10.5" width="14" height="10" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3" />
      <circle cx="12" cy="15.2" r="1.2" />
      <path d="M12 16.4v1.6" />
    </svg>
  );
}

export function CheckMarkIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M3 8.5l3.2 3.2L13 4.8" strokeLinecap="square" />
    </svg>
  );
}

export function PlayIcon({ className = "w-3 h-3", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 14 14" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M3.5 2.2l8.3 4.8-8.3 4.8V2.2z" />
    </svg>
  );
}

export function PauseIcon({ className = "w-3 h-3", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 14 14" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <rect x="3" y="2.2" width="2.8" height="9.6" />
      <rect x="8.2" y="2.2" width="2.8" height="9.6" />
    </svg>
  );
}

export function MenuIcon({ className = "w-5 h-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M3 6h14M3 10h14M3 14h14" />
    </svg>
  );
}

export function CloseIcon({ className = "w-5 h-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
    </svg>
  );
}
