import type { ReactNode } from "react";

interface BadgeProps {
  icon?: ReactNode;
  label: string;
  fg: string;
  bg: string;
  className?: string;
}

/**
 * Generic status/severity badge. Always renders an icon (when provided)
 * alongside the text label, per the accessibility requirement that
 * severity is never communicated by color alone.
 */
export function Badge({ icon, label, fg, bg, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${fg} ${bg} ${className}`}
    >
      {icon}
      {label}
    </span>
  );
}

interface SeverityBadgeProps {
  meta: { label: string; fg: string; bg: string; icon?: React.ComponentType<{ size?: number }> };
  className?: string;
}

/** Convenience wrapper for the SEVERITY_META / STATUS_META shape. */
export function MetaBadge({ meta, className }: SeverityBadgeProps) {
  const Icon = meta.icon;
  return (
    <Badge
      icon={Icon ? <Icon size={13} /> : undefined}
      label={meta.label}
      fg={meta.fg}
      bg={meta.bg}
      className={className}
    />
  );
}
