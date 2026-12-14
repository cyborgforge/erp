"use client";

import { useCallback, useMemo, useState } from "react";
import type {
  MasterFilterConfig,
  MasterTabId,
  RecordStatus,
} from "@/types/master";

export interface FeedbackNotice {
  type: "success" | "info";
  message: string;
}

export interface UseMasterListStateOptions<
  T extends { id: string },
  FilterKey extends string,
  TabId extends string = MasterTabId,
> {
  initialData: T[];
  filterConfigs: MasterFilterConfig<T, FilterKey>[];
  getSearchText: (row: T) => string[];
  defaultTab?: TabId;
  matchTab?: (row: T, tabId: TabId) => boolean;
}

function defaultMatchTab<T extends { id: string }>(
  row: T,
  tabId: string,
): boolean {
  const status = (row as { status?: RecordStatus }).status;
  if (tabId === "active") return status === "Active";
  if (tabId === "inactive") return status === "Inactive";
  return true;
}

export function useMasterListState<
  T extends { id: string },
  FilterKey extends string,
  TabId extends string = MasterTabId,
>({
  initialData,
  filterConfigs,
  getSearchText,
  defaultTab = "all" as TabId,
  matchTab,
}: UseMasterListStateOptions<T, FilterKey, TabId>) {
  const [records, setRecords] = useState<T[]>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>(defaultTab);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<FilterKey, string>>(() => {
    const initial = {} as Record<FilterKey, string>;
    for (const config of filterConfigs) {
      initial[config.id] = "all";
    }
    return initial;
  });
  const [feedback, setFeedback] = useState<FeedbackNotice | null>(null);

  const setFilterValue = useCallback((key: FilterKey, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  }, []);

  const hasActiveFilters = useMemo(() => {
    const hasDropdownFilter = Object.values(filters).some(
      (value) => value !== "all",
    );
    return activeTab !== defaultTab || search.trim().length > 0 || hasDropdownFilter;
  }, [activeTab, defaultTab, filters, search]);

  const resetFilters = useCallback(() => {
    setActiveTab(defaultTab);
    setSearch("");
    setFilters(() => {
      const reset = {} as Record<FilterKey, string>;
      for (const config of filterConfigs) {
        reset[config.id] = "all";
      }
      return reset;
    });
  }, [defaultTab, filterConfigs]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return records.filter((row) => {
      const tabMatches = matchTab
        ? matchTab(row, activeTab)
        : defaultMatchTab(row, activeTab);
      if (!tabMatches) {
        return false;
      }

      for (const config of filterConfigs) {
        const selected = filters[config.id];
        if (selected && selected !== "all" && config.getValue(row) !== selected) {
          return false;
        }
      }

      if (query.length > 0) {
        const searchableValues = getSearchText(row);
        const matchesQuery = searchableValues.some((value) =>
          value.toLocaleLowerCase().includes(query),
        );
        if (!matchesQuery) {
          return false;
        }
      }

      return true;
    });
  }, [records, activeTab, matchTab, filterConfigs, filters, search, getSearchText]);

  const toggleRecordStatus = useCallback(
    (id: string, getDisplayName: (row: T) => string) => {
      let nextStatus: RecordStatus = "Active";
      let displayName = "";

      setRecords((current) =>
        current.map((row) => {
          if (row.id !== id) return row;
          const currentStatus = (row as { status?: RecordStatus }).status;
          if (!currentStatus) return row;
          nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
          displayName = getDisplayName(row);
          return { ...row, status: nextStatus } as T;
        }),
      );

      if (displayName) {
        setFeedback({
          type: "success",
          message: `${displayName} marked as ${nextStatus}.`,
        });
      }
    },
    [],
  );

  const bulkUpdateStatus = useCallback(
    (ids: string[], nextStatus: RecordStatus, entityPluralLabel: string) => {
      const idSet = new Set(ids);
      setRecords((current) =>
        current.map((row) =>
          idSet.has(row.id) ? ({ ...row, status: nextStatus } as T) : row,
        ),
      );
      setFeedback({
        type: "success",
        message: `${ids.length} ${entityPluralLabel} marked as ${nextStatus}.`,
      });
    },
    [],
  );

  const upsertRecord = useCallback(
    (record: T, mode: "create" | "edit", displayName: string) => {
      setRecords((current) => {
        if (mode === "create") {
          return [record, ...current];
        }
        return current.map((row) => (row.id === record.id ? record : row));
      });
      setFeedback({
        type: "success",
        message:
          mode === "create"
            ? `${displayName} created.`
            : `${displayName} updated.`,
      });
    },
    [],
  );

  const resetRecordsToInitial = useCallback(() => {
    setRecords(initialData);
    resetFilters();
    setFeedback({
      type: "info",
      message: "Records refreshed to initial dataset.",
    });
  }, [initialData, resetFilters]);

  return {
    records,
    filteredRecords,
    activeTab,
    setActiveTab,
    search,
    setSearch,
    filters,
    setFilterValue,
    hasActiveFilters,
    resetFilters,
    feedback,
    setFeedback,
    toggleRecordStatus,
    bulkUpdateStatus,
    upsertRecord,
    resetRecordsToInitial,
  };
}
