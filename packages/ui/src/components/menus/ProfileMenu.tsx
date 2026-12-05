"use client";

import { useErpBindings } from "../shell/ErpBindings";
import type { ReactElement } from "react";
import { useTopBarPopup } from "./TopBarPopupContext";

import { Avatar } from "@erp/ui/components/Avatar";
import { MenuItem } from "@erp/ui/components/MenuItem";
import { Separator } from "@erp/ui/components/Separator";
import { PopoverPanel } from "@erp/ui/components/PopoverPanel";

interface ProfileMenuProps {
  trigger: ReactElement;
  userName?: string;
  role?: string;
  branch?: string;
  onSignOut?: () => void;
}

export function ProfileMenu({
  trigger,
  userName = "Kavitha Selvam",
  role = "Administrator",
  branch = "Tamil Nadu Hub",
  onSignOut,
}: ProfileMenuProps) {
  const { Link, icons } = useErpBindings();
  const { Building2, Keyboard, KeyRound, LogOut, UserRound } = icons;
const [open, setOpen] = useTopBarPopup("profile");
  return (
    <PopoverPanel
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
      width={260}
      padding={8}
      align="end"
    >
      <div className="flex items-center gap-2.5 px-2 py-3">
        <Avatar fallback="KS" size="lg" />

        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-[#273142]">
            {userName}
          </p>
          <p className="text-[10px] text-[#64748B]">{role}</p>
          <p className="text-[9px] text-[#8993A4]">{branch}</p>
        </div>
      </div>

      <Separator />

      <div className="space-y-0.5 py-2">
        <MenuItem
          icon={<UserRound />}
          label="My Profile & Security"
          linkComponent={Link}
          href="/settings/profile"
          onSelect={() => setOpen(false)}
        />

        <MenuItem
          icon={<Building2 />}
          label="Company Details"
          linkComponent={Link}
          href="/settings/company"
          onSelect={() => setOpen(false)}
        />

        <MenuItem
          icon={<KeyRound />}
          label="E-Way Bill NIC API Keys"
          linkComponent={Link}
          href="/settings/integrations"
          onSelect={() => setOpen(false)}
        />

        <MenuItem
          icon={<Keyboard />}
          label="Keyboard Shortcuts Reference"
          linkComponent={Link}
          href="/settings/shortcuts"
          onSelect={() => setOpen(false)}
        />
      </div>

      <Separator />

      <div className="pt-1">
        <MenuItem
          icon={<LogOut />}
          label="Sign Out"
          onSelect={() => {
            setOpen(false);
            onSignOut?.();
          }}
          className="text-[#DC2626] hover:bg-[#FFF0F0]"
        />
      </div>
    </PopoverPanel>
  );
}

export default ProfileMenu;