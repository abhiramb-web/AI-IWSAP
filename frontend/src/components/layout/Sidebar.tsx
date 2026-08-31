import { NavLink, useLocation } from "react-router-dom";
import { ShieldHalf } from "lucide-react";
import { NAV_SECTIONS, type NavItem } from "../../utils/navigation";

interface SidebarProps {
  /** Icon-only rail (used at tablet widths). Full labels otherwise. */
  compact?: boolean;
  /** Called after a nav link is activated - used to close the mobile drawer. */
  onNavigate?: () => void;
}

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.matchPrefixes && item.matchPrefixes.length > 0) {
    return item.matchPrefixes.some((prefix) => pathname.startsWith(prefix));
  }
  return pathname === item.to;
}

export function Sidebar({ compact = false, onNavigate }: SidebarProps) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Primary"
      className="flex h-full flex-col bg-surface"
    >
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
          <ShieldHalf size={18} strokeWidth={1.75} />
        </div>
        {!compact && (
          <span className="font-display text-sm font-semibold tracking-tight text-ink">
            AI-IWSAP
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5 last:mb-0">
            {!compact && (
              <h2 className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                {section.label}
              </h2>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isItemActive(item, pathname);
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      title={compact ? item.label : undefined}
                      className={`group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors ${
                        active
                          ? "bg-accent-muted text-ink font-medium"
                          : "text-ink-muted hover:bg-surface-hover hover:text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full transition-colors ${
                          active ? "bg-accent-strong" : "bg-transparent"
                        }`}
                      />
                      <Icon
                        size={18}
                        strokeWidth={active ? 2 : 1.75}
                        className={active ? "text-accent-strong" : "text-ink-faint group-hover:text-ink-muted"}
                      />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-border px-4 py-3">
        <p className="font-mono text-[11px] leading-tight text-ink-faint">
          {compact ? "v0.1" : "AI-IWSAP v0.1 · Frontend"}
        </p>
      </div>
    </nav>
  );
}
