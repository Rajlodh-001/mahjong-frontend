import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
} from 'lucide-react';
import {
  filterNavigationByPermission,
  SIDEBAR_NAVIGATION,
  type NavItem,
  type NavSection,
  type PermissionChecker,
} from '@/config/navigation';

export interface SidebarUser {
  name: string;
  role: string;
  initials: string;
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  navigation?: NavSection[];
  canAccess?: PermissionChecker;
  user?: SidebarUser;
  onQuickAction?: () => void;
  quickActionLabel?: string;
}

const DEFAULT_USER: SidebarUser = {
  name: 'Store Manager',
  role: 'Org Admin',
  initials: 'SM',
};

function SidebarDivider() {
  return (
    <div
      className="my-3 h-px w-full opacity-80"
      style={{
        background:
          'radial-gradient(circle at center, var(--sidebar-divider) 0%, transparent 80%)',
      }}
    />
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  navigation = SIDEBAR_NAVIGATION,
  canAccess,
  user = DEFAULT_USER,
  onQuickAction,
  quickActionLabel = 'New Booking',
}: SidebarProps) {
  const { pathname } = useLocation();
  const sections = filterNavigationByPermission(navigation, canAccess);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    dashboard: true,
  });
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isParentActive = (item: NavItem) => {
    if (item.to) {
      return item.end ? pathname === item.to : pathname.startsWith(item.to);
    }
    return item.children?.some((child) =>
      child.end ? pathname === child.to : pathname.startsWith(child.to),
    );
  };

  return (
    <aside
      style={{
        width: collapsed
          ? 'var(--sidebar-collapsed-width)'
          : 'var(--sidebar-width)',
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--sidebar-border)',
        boxShadow: 'var(--shadow-sidebar)',
      }}
      className="relative z-30 flex h-[calc(100vh-1.5rem)] shrink-0 flex-col rounded-[var(--radius-sidebar)] border-[0.5px] px-4 py-5 backdrop-blur-2xl transition-[width] duration-300 ease-in-out select-none"
    >
      {/* Floating Collapse / Expand Toggle Button (Figma edge pill) */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--sidebar-border)',
        }}
        className="absolute top-12 -right-3 z-40 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border text-[var(--text-secondary)] shadow-sm transition-colors hover:text-[var(--text-primary)]"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5" />
        )}
      </button>

      {/* User / Tenant Profile Header */}
      <div
        className={`flex items-center gap-3 px-1 ${
          collapsed ? 'justify-center' : ''
        }`}
      >
        <div
          style={{ borderColor: 'var(--sidebar-border)' }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-[var(--color-primary-soft)] text-sm font-semibold text-[var(--color-primary)]"
        >
          {user.initials}
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium tracking-[0.4px] text-[var(--text-muted)] uppercase">
              {user.role}
            </p>
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {user.name}
            </p>
          </div>
        )}
      </div>

      <SidebarDivider />

      {/* Scrollable Navigation Sections */}
      <nav
        className={`flex-1 space-y-5 pb-2 ${
          collapsed
            ? 'overflow-visible pr-0.5'
            // : 'sidebar-scroll overflow-y-auto overflow-x-hidden pr-2.5'
             : 'sidebar-scroll -mx-2.5 overflow-y-auto overflow-x-hidden px-4'
        }`}
      >
        {sections.map((section) => (
          <div key={section.id} className="space-y-1.5">
            {collapsed && section.id !== 'main' ? (
              <SidebarDivider />
            ) : (
              <p
                className={`text-[11px] font-medium tracking-[0.4px] text-[var(--text-muted)] uppercase ${
                  collapsed ? 'text-center' : 'px-3'
                }`}
              >
                {section.title}
              </p>
            )}

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isParentActive(item);
                const hasChildren = Boolean(item.children?.length);
                const isExpanded = Boolean(expandedGroups[item.id]);

                if (!hasChildren && item.to) {
                  return (
                    <NavLink
                      key={item.id}
                      to={item.to}
                      end={item.end}
                      title={collapsed ? item.label : undefined}
                      style={({ isActive }) =>
                        isActive
                          ? {
                              backgroundColor: 'var(--sidebar-active-bg)',
                              borderColor: 'var(--sidebar-active-border)',
                            }
                          : undefined
                      }
                      className={({ isActive }) =>
                        `relative flex items-center gap-3.5 overflow-hidden rounded-[12px] border-[0.5px] px-3.5 py-3 text-sm font-medium transition-all focus-visible:ring-1 focus-visible:ring-[var(--color-primary)] focus-visible:outline-none ${
                          collapsed ? 'justify-center px-0' : ''
                        } ${
                          isActive
                            ? 'text-[var(--text-primary)] shadow-sm'
                            : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-60 blur-xl"
                              style={{
                                background:
                                  'radial-gradient(circle at 30% 50%, var(--sidebar-glow), transparent 70%)',
                              }}
                            />
                          )}
                          <Icon className="relative z-10 h-5 w-5 shrink-0" />
                          {!collapsed && (
                            <span className="relative z-10 truncate">
                              {item.label}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                }

                // Expandable Parent Item (inline tree when open, floating popover when collapsed)
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => collapsed && setHoveredGroupId(item.id)}
                    onMouseLeave={() => collapsed && setHoveredGroupId(null)}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(item.id)}
                      title={collapsed ? item.label : undefined}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--sidebar-active-bg)',
                              borderColor: 'var(--sidebar-active-border)',
                            }
                          : undefined
                      }
                      className={`relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-[12px] border-[0.5px] px-3.5 py-3 text-sm font-medium transition-all ${
                        collapsed ? 'justify-center px-0' : 'justify-between'
                      } ${
                        active
                          ? 'border-[var(--sidebar-active-border)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-60 blur-xl"
                          style={{
                            background:
                              'radial-gradient(circle at 30% 50%, var(--sidebar-glow), transparent 70%)',
                          }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-3.5">
                        <Icon className="h-5 w-5 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </span>
                      {!collapsed && (
                        <span className="relative z-10 text-[var(--text-muted)]">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </span>
                      )}
                    </button>

                    {/* Open State: Inline Tree Submenu */}
                    {!collapsed && isExpanded && item.children && (
                      <div className="relative mt-1 ml-6 space-y-1 pl-4">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: 'var(--sidebar-tree-line)' }}
                          className="absolute top-0 bottom-3 left-0 w-px"
                        />
                        {item.children.map((child) => (
                          <div key={child.id} className="relative">
                            <span
                              aria-hidden="true"
                              style={{ borderColor: 'var(--sidebar-tree-line)' }}
                              className="absolute top-1/2 -left-4 h-3 w-3.5 -translate-y-full rounded-bl-md border-b border-l"
                            />
                            <NavLink
                              to={child.to}
                              end={child.end}
                              style={({ isActive }) =>
                                isActive
                                  ? {
                                      backgroundColor: 'var(--sidebar-active-bg)',
                                      borderColor: 'var(--sidebar-active-border)',
                                    }
                                  : undefined
                              }
                              className={({ isActive }) =>
                                `relative flex items-center overflow-hidden rounded-[10px] border-[0.5px] px-3 py-2 text-xs font-medium transition-colors ${
                                  isActive
                                    ? 'text-[var(--text-primary)]'
                                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Collapsed State: Floating Submenu Popover (Figma Sidebar/Small) */}
                    {collapsed &&
                      hoveredGroupId === item.id &&
                      item.children && (
                        <div
                          style={{
                            backgroundColor: 'var(--sidebar-bg)',
                            borderColor: 'var(--sidebar-border)',
                            boxShadow: 'var(--shadow-sidebar)',
                          }}
                          className="absolute top-0 left-[calc(100%+12px)] z-50 w-44 rounded-2xl border-[0.5px] p-2.5 backdrop-blur-2xl"
                        >
                          <div className="space-y-1">
                            {item.children.map((child) => (
                              <NavLink
                                key={child.id}
                                to={child.to}
                                end={child.end}
                                style={({ isActive }) =>
                                  isActive
                                    ? {
                                        backgroundColor: 'var(--sidebar-active-bg)',
                                        borderColor:
                                          'var(--sidebar-active-border)',
                                      }
                                    : undefined
                                }
                                className={({ isActive }) =>
                                  `block rounded-[10px] border-[0.5px] px-3 py-2 text-xs font-medium transition-colors ${
                                    isActive
                                      ? 'text-[var(--text-primary)]'
                                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                  }`
                                }
                              >
                                {child.label}
                              </NavLink>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Quick Action / Promo Block */}
      <div className="mt-4 pt-2">
        {collapsed ? (
          <button
            type="button"
            onClick={onQuickAction}
            title={quickActionLabel}
            aria-label={quickActionLabel}
            style={{
              backgroundImage:
                'linear-gradient(135deg, var(--sidebar-cta-from), var(--sidebar-cta-to))',
              boxShadow: 'var(--sidebar-cta-shadow)',
            }}
            className="mx-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-white transition-transform hover:scale-105"
          >
            <Plus className="h-5 w-5" />
          </button>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--sidebar-active-bg)',
              borderColor: 'var(--sidebar-border)',
            }}
            className="rounded-[20px] border-[0.5px] p-4 text-center"
          >
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Let&apos;s start!
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Creating or managing table bookings couldn&apos;t be easier
            </p>
            <button
              type="button"
              onClick={onQuickAction}
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--sidebar-cta-from), var(--sidebar-cta-to))',
                boxShadow: 'var(--sidebar-cta-shadow)',
              }}
              className="mt-3.5 flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] text-sm font-semibold text-white transition-opacity hover:opacity-95"
            >
              <Plus className="h-4 w-4" />
              {quickActionLabel}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
