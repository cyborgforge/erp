"use client";

import { useErpBindings } from "../shell/ErpBindings";
import { Button } from "@erp/ui/components/Button";

interface InvoiceActionsProps {
  invoiceId: string;
  onRemind?: (invoiceId: string) => void;
  disabled?: boolean;
}

export function InvoiceActions({
  invoiceId,
  onRemind,
  disabled = false,
}: InvoiceActionsProps) {
  const { icons } = useErpBindings();
  const { Send } = icons;
  return (
    <Button
      variant="outline"
      size="xs"
      height={26}
      paddingX={7}
      gap={5}
      leftIcon={<Send />}
      label="Remind"
      disabled={disabled}
      onClick={() => onRemind?.(invoiceId)}
    />
  );
}

export default InvoiceActions;