"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../Button";

export interface DropdownAction {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
}

interface ActionDropdownProps {
  label: string;
  actions: DropdownAction[];
  disabled?: boolean;
  align?: "left" | "right";
  ariaLabel?: string;
  iconOnly?: boolean;
}

export function ActionDropdown({ label, actions, disabled = false, align = "right", ariaLabel, iconOnly = false }: ActionDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <Button type="button" variant={iconOnly ? "ghost" : "outline"} size="xs" height={iconOnly ? 26 : 28} paddingX={iconOnly ? 6 : 8} gap={5} iconSize={12} aria-label={ariaLabel ?? label} aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={() => setOpen((value) => !value)} leftIcon={iconOnly ? <span aria-hidden="true" className="text-[17px] leading-none">…</span> : undefined} rightIcon={iconOnly ? undefined : <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="text-[#64748B]"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>} label={iconOnly ? undefined : label} className={iconOnly ? "text-[#8993A4] hover:bg-[#F1F5F9]" : "text-[9px]"} />
      {open && <div role="menu" className={`absolute ${align === "right" ? "right-0" : "left-0"} z-30 mt-1.5 min-w-44 rounded-lg border border-[#E1E5EB] bg-white p-1.5 text-[#273142] shadow-xl ring-1 ring-black/5`}>
        {actions.map((action) => <Button key={action.id} type="button" role="menuitem" variant="ghost" size="sm" fullWidth disabled={action.disabled} onClick={() => { setOpen(false); action.onSelect(); }} label={action.label} className="h-8 justify-start rounded px-2 text-left text-[12px] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#273142]" />)}
      </div>}
    </div>
  );
}
