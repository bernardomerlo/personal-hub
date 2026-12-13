import { describe, expect, it } from "vitest";
import {
  formatBankCurrencyFromNumber,
  formatBankCurrencyInput,
  parseBankCurrencyInput,
} from "./currency-input";

describe("currency-input", () => {
  it("formats digits in bank-style cents-first sequence", () => {
    expect(formatBankCurrencyInput("")).toBe("0,00");
    expect(formatBankCurrencyInput("0")).toBe("0,00");
    expect(formatBankCurrencyInput("1")).toBe("0,01");
    expect(formatBankCurrencyInput("0,010")).toBe("0,10");
    expect(formatBankCurrencyInput("0,100")).toBe("1,00");
    expect(formatBankCurrencyInput("1,005")).toBe("10,05");
    expect(formatBankCurrencyInput("100000")).toBe("1.000,00");
  });

  it("supports negative values only when allowNegative is enabled", () => {
    expect(formatBankCurrencyInput("-150")).toBe("1,50");
    expect(formatBankCurrencyInput("-150", { allowNegative: true })).toBe(
      "-1,50"
    );
    expect(formatBankCurrencyInput("-0", { allowNegative: true })).toBe("-0,00");
  });

  it("formats numbers to pt-BR bank currency strings", () => {
    expect(formatBankCurrencyFromNumber(0)).toBe("0,00");
    expect(formatBankCurrencyFromNumber(50)).toBe("50,00");
    expect(formatBankCurrencyFromNumber(1234.5)).toBe("1.234,50");
    expect(formatBankCurrencyFromNumber(-42.1)).toBe("-42,10");
  });

  it("parses formatted strings with thousands dots and commas accurately", () => {
    expect(parseBankCurrencyInput("")).toBe(0);
    expect(parseBankCurrencyInput("0,00")).toBe(0);
    expect(parseBankCurrencyInput("0,01")).toBe(0.01);
    expect(parseBankCurrencyInput("0,10")).toBe(0.1);
    expect(parseBankCurrencyInput("1,00")).toBe(1);
    expect(parseBankCurrencyInput("1.234,56")).toBe(1234.56);
    expect(parseBankCurrencyInput("-1.234,56", { allowNegative: true })).toBe(
      -1234.56
    );
    expect(parseBankCurrencyInput("-1.234,56")).toBe(1234.56);
  });
});
