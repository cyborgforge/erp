"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Input } from "../Input";
import { Button } from "../Button";
import { PopoverPanel } from "../PopoverPanel";
import { cn } from "../../lib/utils";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterControl {
  id: string;
  label: string;
  options: FilterOption[];
  group?: string;
}

export type FilterOperator = "equals" | "contains" | "gte" | "lte" | "between" | "in";
export interface FilterCondition {
  id: string;
  field: string;
  operator: FilterOperator;
  value: unknown;
  secondValue?: unknown;
}
export interface FilterGroup {
  conjunction: "and" | "or";
  conditions: FilterCondition[];
  groups?: FilterGroup[];
}

export function evaluateFilterGroup<T>(row: T, group: FilterGroup, getField: (row: T, field: string) => unknown): boolean {
  const results = [
    ...group.conditions.map((condition) => {
      const actual = getField(row, condition.field);
      const value = condition.value;
      switch (condition.operator) {
        case "equals": return String(actual ?? "") === String(value ?? "");
        case "contains": return String(actual ?? "").toLocaleLowerCase().includes(String(value ?? "").toLocaleLowerCase());
        case "gte": return String(actual ?? "") >= String(value ?? "");
        case "lte": return String(actual ?? "") <= String(value ?? "");
        case "between": return String(actual ?? "") >= String(value ?? "") && String(actual ?? "") <= String(condition.secondValue ?? "");
        case "in": return Array.isArray(value) && value.map(String).includes(String(actual ?? ""));
      }
    }),
    ...(group.groups ?? []).map((child) => evaluateFilterGroup(row, child, getField)),
  ];
  return results.length === 0 || (group.conjunction === "and" ? results.every(Boolean) : results.some(Boolean));
}

export interface FilterEngineProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterControl[];
  filterValues?: Record<string, string>;
  onFilterChange?: (id: string, value: string) => void;
  conditions?: FilterCondition[];
  onConditionsChange?: (conditions: FilterCondition[]) => void;
  onApply?: (filterValues: Record<string, string>, conditions: FilterCondition[]) => void;
  fields?: { id: string; label: string; type?: "text" | "number" | "date" }[];
  showAdvanced?: boolean;
  actions?: ReactNode;
  className?: string;
}

export function FilterEngineV1({
  search,
  onSearchChange,
  searchPlaceholder = "Search",
  filters = [],
  filterValues = {},
  onFilterChange,
  conditions = [],
  onConditionsChange,
  onApply,
  fields = [],
  showAdvanced = false,
  actions,
  className,
}: FilterEngineProps) {
  const [open, setOpen] = useState(false);
  const [draftValues, setDraftValues] = useState(filterValues);
  const [draftConditions, setDraftConditions] = useState(conditions);

  useEffect(() => {
    if (open) {
      setDraftValues(filterValues);
      setDraftConditions(conditions);
    }
  }, [open, filterValues, conditions]);

  const updateConditions = (next: FilterCondition[]) => {
    setDraftConditions(next);
  };
  const resetFilters = () => {
    setDraftValues({});
    setDraftConditions([]);
    if (onApply) onApply({}, []);
    else {
      filters.forEach((filter) => onFilterChange?.(filter.id, ""));
      onConditionsChange?.([]);
    }
    setOpen(false);
  };
  const applyDraft = () => {
    if (onApply) onApply(draftValues, draftConditions);
    else {
      Object.entries(draftValues).forEach(([id, value]) => onFilterChange?.(id, value));
      onConditionsChange?.(draftConditions);
    }
    setOpen(false);
  };
  const activeFilterCount = Object.values(filterValues).filter(Boolean).length + conditions.length;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-[#EEF1F5] px-3 py-3",
        className,
      )}
    >
      <div className="min-w-0 flex-1 sm:max-w-[360px]">
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          size="sm"
          wrapperClassName="h-[30px] w-full border-[#E1E5EB] bg-white"
          inputClassName="text-[11px] text-[#273142]"
        />
      </div>

      {(filters.length > 0 || (showAdvanced && fields.length > 0) || actions) && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {(filters.length > 0 || (showAdvanced && fields.length > 0)) && <PopoverPanel
          open={open}
          onOpenChange={setOpen}
          width={440}
          padding={0}
          align="end"
          trigger={<Button type="button" variant="outline" size="xs" height={28} paddingX={8} gap={6} aria-label="Configure filters" aria-expanded={open} leftIcon={<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M2 3.25h12L9.2 8.55v3.8l-2.4 1.4v-5.2L2 3.25Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>} label={activeFilterCount ? `Filters (${activeFilterCount})` : "Filters"} />}
        >
          <div className="overflow-hidden rounded-[7px]">
            <div className="border-b border-[#E9EDF2] px-4 py-3"><h2 className="text-[13px] font-semibold text-[#273142]">Filter orders</h2><p className="mt-0.5 text-[11px] text-[#7A8799]">Choose filter values and apply them together.</p></div>
            <div className="max-h-[min(60vh,420px)] space-y-4 overflow-y-auto p-4">
              {filters.length > 0 && <div className="space-y-3">{filters.map((filter) => <label key={filter.id} className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-3"><span className="text-[11px] font-medium text-[#475569]">{filter.label}</span><select value={draftValues[filter.id] ?? ""} onChange={(event) => setDraftValues((current) => ({ ...current, [filter.id]: event.target.value }))} aria-label={`Filter by ${filter.label}`} className="h-8 w-full rounded-[5px] border border-[#E1E5EB] bg-white px-2 text-[11px] text-[#475569] outline-none focus:border-[#0B57D0]"><option value="">All {filter.label.toLowerCase()}</option>{filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}</div>}
              {showAdvanced && fields.length > 0 && <div className="space-y-3 border-t border-[#E9EDF2] pt-3">
                <div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-[#475569]">Advanced conditions</span><Button type="button" variant="text" size="xs" label="+ Add condition" onClick={() => setDraftConditions((current) => [...current, { id: `condition-${Date.now()}`, field: fields[0].id, operator: "contains", value: "" }])} /></div>
                {draftConditions.map((condition) => {
                  const field = fields.find((item) => item.id === condition.field);
                  const inputType = field?.type === "date" ? "date" : field?.type === "number" ? "number" : "text";
                  return <div key={condition.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
                    <select aria-label="Filter field" value={condition.field} onChange={(event) => updateConditions(draftConditions.map((item) => item.id === condition.id ? { ...item, field: event.target.value } : item))} className="h-8 min-w-0 rounded-[5px] border border-[#E1E5EB] bg-white px-2 text-[11px] text-[#475569]">{fields.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
                    <select aria-label="Filter operator" value={condition.operator} onChange={(event) => updateConditions(draftConditions.map((item) => item.id === condition.id ? { ...item, operator: event.target.value as FilterCondition["operator"] } : item))} className="h-8 min-w-0 rounded-[5px] border border-[#E1E5EB] bg-white px-2 text-[11px] text-[#475569]"><option value="contains">contains</option><option value="equals">is</option><option value="gte">at least</option><option value="lte">at most</option><option value="between">between</option></select>
                    <Input type={inputType} value={String(condition.value ?? "")} onChange={(event) => updateConditions(draftConditions.map((item) => item.id === condition.id ? { ...item, value: event.target.value } : item))} aria-label="Filter value" size="sm" wrapperClassName="h-8 w-full" inputClassName="text-[11px]" />
                    <Button type="button" variant="ghost" size="xs" aria-label="Remove condition" label="×" onClick={() => updateConditions(draftConditions.filter((item) => item.id !== condition.id))} className="text-[#64748B]" />
                    {condition.operator === "between" && <Input type={inputType} value={String(condition.secondValue ?? "")} onChange={(event) => updateConditions(draftConditions.map((item) => item.id === condition.id ? { ...item, secondValue: event.target.value } : item))} aria-label="Second filter value" size="sm" wrapperClassName="col-start-3 h-8 w-full" inputClassName="text-[11px]" />}
                  </div>;
                })}
              </div>}
            </div>
            <div className="flex items-center justify-between border-t border-[#E9EDF2] bg-[#FAFBFD] px-4 py-3"><Button type="button" variant="text" size="xs" label="Reset" onClick={resetFilters} /><Button type="button" variant="primary" size="xs" height={28} paddingX={10} label="Apply filters" onClick={applyDraft} /></div>
          </div>
        </PopoverPanel>}
        {actions}
      </div>}
    </div>
  );
}

export default FilterEngineV1;
