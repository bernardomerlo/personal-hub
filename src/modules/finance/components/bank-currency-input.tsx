"use client";

import React, { forwardRef } from "react";
import { formatBankCurrencyInput } from "@/lib/currency-input";

export interface BankCurrencyInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "onChange"
  > {
  value: string;
  onValueChange: (formatted: string) => void;
  allowNegative?: boolean;
}

/**
 * Bank/ATM-style currency input (cents-first: 0,00 -> 0,01 -> 0,10 -> 1,00).
 */
export const BankCurrencyInput = forwardRef<
  HTMLInputElement,
  BankCurrencyInputProps
>(function BankCurrencyInput(
  {
    value,
    onValueChange,
    allowNegative = false,
    onFocus,
    onClick,
    placeholder = "0,00",
    ...rest
  },
  ref
) {
  const moveCaretToEnd = (input: HTMLInputElement) => {
    const len = input.value.length;
    requestAnimationFrame(() => {
      try {
        input.setSelectionRange(len, len);
      } catch {
        // Ignore if input is no longer focusable
      }
    });
  };

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={value}
      onChange={(e) => {
        const next = formatBankCurrencyInput(e.target.value, { allowNegative });
        onValueChange(next);
        moveCaretToEnd(e.currentTarget);
      }}
      onFocus={(e) => {
        moveCaretToEnd(e.currentTarget);
        onFocus?.(e);
      }}
      onClick={(e) => {
        moveCaretToEnd(e.currentTarget);
        onClick?.(e);
      }}
      {...rest}
    />
  );
});
