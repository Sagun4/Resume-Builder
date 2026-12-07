import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function PlusIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true" {...props}>
      <path d="M8 3v10M3 8h10" strokeLinecap="square" />
    </svg>
  );
}

export function CopyIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <rect x="5.5" y="5.5" width="8" height="8" />
      <path d="M10.5 5.5v-3h-8v8h3" />
    </svg>
  );
}

export function TrashIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M2.5 4.2h11M6 4.2V2.6h4v1.6M4.2 4.2l.6 9.3h6.4l.6-9.3M6.8 6.8v4.5M9.2 6.8v4.5" />
    </svg>
  );
}

export function DownloadIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} aria-hidden="true" {...props}>
      <path d="M8 2.5v8M5 7.8L8 10.8l3-3M2.5 13.2h11" strokeLinecap="square" />
    </svg>
  );
}

export function SlidersIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
      <circle cx="5.5" cy="4.5" r="1.4" fill="currentColor" />
      <circle cx="10.5" cy="8" r="1.4" fill="currentColor" />
      <circle cx="6.5" cy="11.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function ChevronUpIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true" {...props}>
      <path d="M4 10l4-4 4 4" strokeLinecap="square" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true" {...props}>
      <path d="M4 6l4 4 4-4" strokeLinecap="square" />
    </svg>
  );
}

export function EyeIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M1.8 8s2.3-4 6.2-4 6.2 4 6.2 4-2.3 4-6.2 4-6.2-4-6.2-4z" />
      <circle cx="8" cy="8" r="1.7" />
    </svg>
  );
}

export function EyeOffIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M2.2 2.2l11.6 11.6M6.6 4.2A6.5 6.5 0 018 4c3.9 0 6.2 4 6.2 4a10.4 10.4 0 01-2 2.4M9.4 11.8c-.45.13-.92.2-1.4.2-3.9 0-6.2-4-6.2-4a10.5 10.5 0 012.5-2.7" />
    </svg>
  );
}

export function LockIcon({ className = "w-3 h-3", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} aria-hidden="true" {...props}>
      <rect x="3.5" y="7" width="9" height="6.8" />
      <path d="M5.5 7V5.2a2.5 2.5 0 015 0V7" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} aria-hidden="true" {...props}>
      <path d="M13.5 8h-11M6.5 4l-4 4 4 4" strokeLinecap="square" />
    </svg>
  );
}

export function EditPencilIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M10.8 2.8l2.4 2.4L5.6 12.8H3.2v-2.4l7.6-7.6z" />
    </svg>
  );
}

export function AlertTriangleIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.35} className={className} aria-hidden="true" {...props}>
      <path d="M8 2.2l6.2 11.2H1.8L8 2.2z" />
      <path d="M8 6.4v3.4M8 11.5v.5" />
    </svg>
  );
}

export function RefreshIcon({ className = "w-3.5 h-3.5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} aria-hidden="true" {...props}>
      <path d="M13 8a5 5 0 11-1.3-3.4M13 2.8v2.6h-2.6" strokeLinecap="square" />
    </svg>
  );
}

export function GoogleBadgeIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M16.5 9.2c0-.6-.05-1.15-.15-1.7H9v3.2h4.2a3.6 3.6 0 01-1.56 2.36v1.96h2.52c1.48-1.36 2.34-3.36 2.34-5.82z"
        fill="#0E0E0E"
      />
      <path
        d="M9 16.8c2.1 0 3.87-.7 5.16-1.88l-2.52-1.96c-.7.47-1.6.75-2.64.75-2.03 0-3.75-1.37-4.37-3.22H2.02v2.02A7.8 7.8 0 009 16.8z"
        fill="#0E0E0E"
        fillOpacity="0.72"
      />
      <path
        d="M4.63 10.49a4.68 4.68 0 010-2.98V5.49H2.02a7.8 7.8 0 000 7.02l2.61-2.02z"
        fill="#0E0E0E"
        fillOpacity="0.45"
      />
      <path
        d="M9 4.29c1.14 0 2.17.39 2.98 1.16l2.23-2.23A7.78 7.78 0 002.02 5.49l2.61 2.02C5.25 5.66 6.97 4.29 9 4.29z"
        fill="#0E0E0E"
        fillOpacity="0.86"
      />
    </svg>
  );
}
