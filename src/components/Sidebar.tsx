import React from 'react';
import {
  LayoutDashboard,
  Building2,
  TableProperties,
  PhoneCall,
  MapPin,
  IndianRupee,
  Users,
  Cpu,
  PackageCheck,
  Globe,
  ShieldCheck,
  BookOpenCheck,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Factory,
} from 'lucide-react';
import { NavSectionId } from '../types/dataset';

export interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'directory', label: 'Company Directory', icon: Building2 },
  { id: 'explorer', label: 'Data Explorer', icon: TableProperties },
  { id: 'contacts', label: 'Contact Directory', icon: PhoneCall },
  { id: 'geographic', label: 'Geographic Analysis', icon: MapPin },
  { id: 'revenue', label: 'Revenue Analysis', icon: IndianRupee },
  { id: 'employees', label: 'Employee Analysis', icon: Users },
  { id: 'automation', label: 'Automation Analysis', icon: Cpu },
  { id: 'products', label: 'Products & Customers', icon: PackageCheck },
  { id: 'digital', label: 'Digital Presence', icon: Globe },
  { id: 'quality', label: 'Data Quality', icon: ShieldCheck },
  { id: 'sources', label: 'Research Sources', icon: BookOpenCheck },
];

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  companyCount: number;
  evidenceCount: number;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  companyCount,
  evidenceCount,
}: SidebarProps) {
  const renderNavList = (isCompact: boolean) => (
    <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5" aria-label="Primary navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectSection(item.id);
              onCloseMobile();
            }}
            title={isCompact ? item.label : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300 hover:bg-white/8 hover:text-white'
            } ${isCompact ? 'justify-center px-0' : ''}`}
          >
            <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
            {!isCompact && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#182538] text-white shrink-0 border-r border-slate-800/80 transition-[width] duration-200 select-none ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-white/10 px-4 ${
            collapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
                <Factory className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold tracking-tight text-white truncate">
                  Manesar BI
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Industrial Directory
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {renderNavList(collapsed)}

        {!collapsed && (
          <div className="p-3.5 border-t border-white/10 text-xs text-slate-400 space-y-1">
            <div className="flex items-center justify-between">
              <span>Companies Loaded</span>
              <span className="font-mono text-slate-200 tabular-nums">{companyCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Evidence Records</span>
              <span className="font-mono text-slate-200 tabular-nums">{evidenceCount}</span>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] bg-[#182538] text-white flex flex-col h-full shadow-xl">
            <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
                  <Factory className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-white truncate">
                  Manesar &amp; Gurugram BI
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(false)}
            <div className="p-4 border-t border-white/10 text-xs text-slate-400 space-y-1">
              <div className="flex items-center justify-between">
                <span>Companies Loaded</span>
                <span className="font-mono text-slate-200 tabular-nums">{companyCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Evidence Records</span>
                <span className="font-mono text-slate-200 tabular-nums">{evidenceCount}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
