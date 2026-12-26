import type { ReactNode } from "react";

export interface MasterDetailTab {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface MasterDetailLayoutProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref: string;
  backLabel: string;
  actions?: ReactNode;
  headerDetails?: ReactNode;
  stats?: ReactNode;
  pageActions?: ReactNode;
  tabs: MasterDetailTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  children: ReactNode;
}

export function MasterDetailLayout({
  title,
  subtitle,
  eyebrow,
  backHref,
  backLabel,
  actions,
  headerDetails,
  stats,
  pageActions,
  tabs,
  activeTab,
  onTabChange,
  children,
}: MasterDetailLayoutProps) {
  return (
    <section className="mx-auto min-w-0 max-w-[1440px] space-y-4 pb-8">
      <header className="rounded-xl border border-[#E6EAF0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:px-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
          <div className="min-w-0">
            <section aria-label="Title">
              {eyebrow && <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7A8799]">{eyebrow}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[19px] font-semibold text-[#273142]">{title}</h1>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
              </div>
              {subtitle && <p className="mt-1 text-[11px] text-[#7A8799]">{subtitle}</p>}
            </section>
          </div>
          {pageActions && <div className="flex flex-wrap items-center gap-2 lg:justify-end">{pageActions}</div>}
        </div>
        {headerDetails && <section aria-label="Header details" className="mt-10">{headerDetails}</section>}
      </header>

      {stats && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats}</div>}
      <div className="overflow-hidden rounded-xl border border-[#E6EAF0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div role="tablist" aria-label={`${title} sections`} className="flex gap-1 overflow-x-auto border-b border-[#E8EDF3] px-3 pt-2 sm:px-5">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return <button
              key={tab.id}
              id={`master-detail-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="master-detail-panel"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[11px] font-medium transition-colors ${selected ? "border-[#0B57D0] text-[#0B57D0]" : "border-transparent text-[#64748B] hover:text-[#273142]"}`}
            >
              {tab.icon}{tab.label}
            </button>;
          })}
        </div>
        <div id="master-detail-panel" role="tabpanel" aria-labelledby={`master-detail-tab-${activeTab}`} className="min-w-0 p-4 sm:p-5">
          {children}
        </div>
      </div>
    </section>
  );
}
