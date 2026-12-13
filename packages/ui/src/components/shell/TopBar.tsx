
"use client";

import { useErpBindings } from "./ErpBindings";
import { useState } from "react";


import { Avatar } from "@erp/ui/components/Avatar";
import { Button } from "@erp/ui/components/Button";

import { HomeMenu } from "../menus/HomeMenu";
import { BranchSwitcher } from "../menus/BranchSwitcher";
import { QuickCreateMenu } from "../menus/QuickCreateMenu";
import { WatchlistPanel } from "../menus/WatchlistPanel";
import { ProfileMenu } from "../menus/ProfileMenu";
import { ShortcutPanel } from "../menus/ShortcutPanel";
import { NotificationPanel } from "../menus/NotificationPanel";
import { GlobalSearch } from "../menus/GlobalSearch";

import type { BranchOption } from "../menus/BranchSwitcher";
import { cn } from "@erp/ui/lib/utils";

export type GlobalPanel =
  | "home"
  | "search"
  | "favorite"
  | "watchlist"
  | "branch"
  | "quick-create"
  | "notifications"
  | "settings"
  | "profile";

interface TopBarProps {
  currentBranch?: string;
  pageTitle?: string;
  userName?: string;
  userRole?: string;
  notificationCount?: number;
  onOpenPanel?: (panel: GlobalPanel) => void;
  className?: string;
}

const BRANCHES: BranchOption[] = [
  {
    id: "chennai",
    name: "Chennai Distribution Center",
    gstin: "33AAAAA0000A1Z5",
    location: "Ambattur",
    status: "active",
  },
  {
    id: "coimbatore",
    name: "Coimbatore Central Hub",
    gstin: "33AAAAA0000A1Z6",
    location: "Peelamedu",
    status: "active",
  },
  {
    id: "madurai",
    name: "Madurai Logistics Node",
    gstin: "33AAAAA0000A1Z7",
    location: "Simmakkal",
    status: "active",
  },
];

export function TopBar({
  currentBranch,
  pageTitle = "Home",
  userName = "Elango",
  userRole = "Admin · Tuticorin",
  notificationCount = 3,
  onOpenPanel,
  className,
}: TopBarProps) {
  const { Link, router, icons } = useErpBindings();
  const { Bell, ListChecks, Building2, ChevronDown, Plus, Settings, Star } = icons;


  const initialBranchId =
    BRANCHES.find((branch) => branch.name === currentBranch)?.id ??
    "chennai";

  const [currentBranchId, setCurrentBranchId] =
    useState(initialBranchId);

  const selectedBranch =
    BRANCHES.find((branch) => branch.id === currentBranchId) ??
    BRANCHES[0];

  return (
    <header
      className={cn(
        "relative z-50 flex h-[48px] w-full shrink-0",
        "items-center gap-1 xl:gap-2.5 border-b border-[#E5E7EB]",
        "bg-white px-2.5",
        className
      )}
    >
      {/* Brand */}
      <Link
        href="/"
        aria-label="ERP Home"
        className="flex shrink-0 items-center gap-1.5"
      >
        <img
          src="/onlylogo.png"
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 object-contain"
        />

        <span className="hidden min-w-0 flex-col sm:flex">
          <span className="text-[10px] font-bold leading-[12px] text-[#273142]">
            ERP
          </span>
          <span className="text-[8px] leading-[10px] text-[#7A8799]">
            Cloud
          </span>
        </span>
      </Link>

      {/* Home */}
      <div className="shrink-0 ml-5.5">
        <HomeMenu
          trigger={
            <Button
              variant="ghost"
              size="xs"
              height={28}
              paddingX={7}
              gap={5}
              label={pageTitle}
              rightIcon={<ChevronDown size={12} />}
              className="border-0 bg-transparent shadow-none outline-none hover:bg-[#F5F7FA] focus-visible:ring-0"
            />
          }
        />
      </div>

      {/* Global search, anchored dropdown */}
      <div className="shrink-0 xl:absolute xl:left-1/2 xl:top-1/2 xl:-translate-x-1/2 xl:-translate-y-1/2">
        <GlobalSearch onOpen={() => onOpenPanel?.("search")} />
      </div>


      <div className="flex shrink-0 items-center gap-1 xl:absolute xl:left-1/2 xl:top-1/2 xl:translate-x-[210px] xl:-translate-y-1/2 xl:gap-2.5">
        {/* Quick Create: its menu controls the hover shortcut */}
        <div className="shrink-0">
          <QuickCreateMenu
            trigger={
              <Button
                variant="primary"
                size="xs"
                height={30}
                paddingX={8}
                gap={5}
                leftIcon={<Plus size={14} />}
                label="Quick Create"
                // rightIcon={undefined /* <ChevronDown size={12} /> */}
                className="rounded-[5px]"
              />
            }
          />
        </div>

        {/* Pinned shortcuts */}
        <div className="shrink-0">
          <ShortcutPanel
            trigger={
              <Button
                variant="ghost"
                size="xs"
                height={28}
                paddingX={0}
                leftIcon={
                  <Star
                    size={14}
                    strokeWidth={1.8}
                    className="text-[#D97706]"
                  />
                }
                ariaLabel="Pinned shortcuts"
                className="w-7 justify-center rounded-[5px] border border-[#F0E1B6] bg-[#FFFBEB] text-[#B77908] hover:bg-[#FFF5D6]"
              />
            }
          />
        </div>

        {/* Watchlist */}
        <div className="hidden shrink-0 sm:block">
          <WatchlistPanel
            trigger={
              <Button
                variant="outline"
                size="xs"
                height={28}
                paddingX={0}
                leftIcon={<ListChecks size={14} strokeWidth={1.8} />}
                ariaLabel="Watchlist"
                className="w-7 justify-center"
              />
            }
            onOpenOperationsCenter={() => router.push("/operations")}
            onConfigure={() => router.push("/settings/watchlist")}
          />
        </div>
      </div>


      {/* Branch selector */}
      {/* <div className="hidden min-w-0 shrink xl:block">
        <BranchSwitcher
          trigger={
            <Button
              variant="outline"
              size="xs"
              height={28}
              paddingX={7}
              gap={5}
              leftIcon={<Building2 size={14} strokeWidth={1.8} />}
              label={
                <span className="max-w-[145px] truncate">
                  {selectedBranch.name}
                </span>
              }
              rightIcon={<ChevronDown size={12} />}
            />
          }
          branches={BRANCHES}
          currentBranchId={currentBranchId}
          onSelect={(branch) => {
            setCurrentBranchId(branch.id);
            onOpenPanel?.("branch");
          }}
          onAddBranch={() => router.push("/settings/branches")}
        />
      </div> */}


      <div className="min-w-1 flex-1" />

      {/* Notifications */}
      <div className="shrink-0">
        <NotificationPanel
          trigger={
            <span className="relative inline-flex">
              <Button
                variant="ghost"
                size="xs"
                height={28}
                paddingX={0}
                leftIcon={<Bell size={15} />}
                ariaLabel={`Notifications: ${notificationCount}`}
                className="w-7 justify-center"
              />

              {notificationCount > 0 && (
                <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#DC2626] px-0.5 text-[8px] font-semibold text-white">
                  {notificationCount > 99
                    ? "99+"
                    : notificationCount}
                </span>
              )}
            </span>
          }
        />
      </div>

      {/* Settings */}
      <Button
        variant="ghost"
        size="xs"
        height={28}
        paddingX={0}
        leftIcon={<Settings size={15} />}
        ariaLabel="Settings"
        onClick={() => onOpenPanel?.("settings")}
        className="w-7 shrink-0 justify-center"
      />

      {/* Profile */}
      <div className="shrink-0">
        <ProfileMenu
          userName={userName}
          role={userRole}
          branch="Tamil Nadu Hub"
          trigger={
            <Button
              variant="ghost"
              size="xs"
              height={34}
              paddingX={0}
              gap={4}
              leftIcon={<Avatar fallback="KS" size="md" />}
              label={
                <span className="hidden min-w-0 flex-col text-left xl:flex">
                  <span className="max-w-[105px] truncate text-[10px] font-semibold leading-[13px] text-[#273142]">
                    {userName}
                  </span>
                  <span className="max-w-[105px] truncate text-[9px] leading-[11px] text-[#8993A4]">
                    {userRole}
                  </span>
                </span>
              }
              ariaLabel={`User profile: ${userName}`}
            />
          }
        />
      </div>
    </header>
  );
}

export default TopBar;
