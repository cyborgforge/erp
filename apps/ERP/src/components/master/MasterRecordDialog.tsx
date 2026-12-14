"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export interface MasterRecordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  headerBadge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function MasterRecordDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  headerBadge,
  children,
  footer,
}: MasterRecordDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-[#0F172A]/40 backdrop-blur-[1px]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[120] flex max-h-[88vh] w-[calc(100vw-24px)] max-w-[640px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[10px] border border-[#E3E8EF] bg-white text-[#273142] shadow-[0_18px_48px_rgba(15,23,42,0.18)] outline-none">
          <div className="flex items-start justify-between gap-3 border-b border-[#E9EDF2] px-5 py-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Dialog.Title className="text-[15px] font-semibold text-[#273142]">
                  {title}
                </Dialog.Title>
                {headerBadge}
              </div>
              {subtitle && (
                <Dialog.Description className="mt-1 text-[11px] text-[#7A8799]">
                  {subtitle}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Close dialog"
              className="rounded-[6px] p-1 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#273142]"
            >
              <X size={16} />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

          {footer && (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E9EDF2] bg-[#FAFBFD] px-5 py-3">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
