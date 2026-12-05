"use client";

import { useErpBindings } from "../shell/ErpBindings";
import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
} from "@erp/ui/components/Card";

import { Button } from "@erp/ui/components/Button";
import { Badge } from "@erp/ui/components/Badge";
import { ActivityItem } from "./ActivityItem";

import type { ActivityItemData } from "../../types/dashboard";

interface ActivityFeedProps {
  items: ActivityItemData[];
  onRefresh?: () => void | Promise<void>;
  onViewAll?: () => void;
}

export function ActivityFeed({
  items,
  onRefresh,
  onViewAll,
}: ActivityFeedProps) {
  const { icons } = useErpBindings();
  const { ArrowRight, RefreshCw } = icons;
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    if (refreshing) return;

    setRefreshing(true);

    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="gap-2 border-b border-[#E9EDF2] px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <CardTitle className="shrink-0 text-[12px]">
            Recent Activity
          </CardTitle>

          <Badge
            variant="neutral"
            appearance="soft"
            size="xs"
            dot
          >
            Live feed
          </Badge>
        </div>

        <Button
          variant="ghost"
          size="xs"
          leftIcon={<RefreshCw />}
          ariaLabel="Refresh activity"
          loading={refreshing}
          onClick={handleRefresh}
          className="shrink-0"
        />
      </CardHeader>

      <div className="divide-y divide-[#EDF0F4] px-3">
        {items.map((item) => (
          <ActivityItem key={item.id} item={item} />
        ))}
      </div>

      <div className="border-t border-[#E9EDF2] px-3 py-2">
        <Button
          variant="text"
          size="xs"
          fullWidth
          rightIcon={<ArrowRight />}
          label="View complete audit log"
          onClick={
            onViewAll ??
            (() => {
              window.location.href = "/audit-log";
            })
          }
          className="justify-start"
        />
      </div>
    </Card>
  );
}

export default ActivityFeed;