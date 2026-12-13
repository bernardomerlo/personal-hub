const MAX_CENTS = 999_999_999_99; // R$ 999.999.999,99

/**
 * Formats raw user input into bank-style ATM currency (cents-first),
 * e.g. "" -> "0,00", "1" -> "0,01", "10" -> "0,10", "100" -> "1,00", "100000" -> "1.000,00".
 */
export function formatBankCurrencyInput(
  rawValue: string,
  options: { allowNegative?: boolean } = {}
): string {
  const { allowNegative = false } = options;
  const trimmed = rawValue.trim();
  const hasMinus = allowNegative && trimmed.startsWith("-");
  const digits = trimmed.replace(/\D/g, "");

  if (!digits) {
    return hasMinus ? "-0,00" : "0,00";
  }

  const parsedCents = Number.parseInt(digits, 10);
  const cents = Number.isFinite(parsedCents)
    ? Math.min(parsedCents, MAX_CENTS)
    : 0;

  const formatted = (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (hasMinus) {
    return `-${formatted}`;
  }
  return formatted;
}

/**
 * Formats a numeric amount into bank-style currency string (e.g. 1234.5 -> "1.234,50").
 */
export function formatBankCurrencyFromNumber(value: number): string {
  if (!Number.isFinite(value)) return "0,00";
  const roundedCents = Math.round(value * 100);
  const absFormatted = (Math.abs(roundedCents) / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return roundedCents < 0 ? `-${absFormatted}` : absFormatted;
}

/**
 * Parses a pt-BR formatted currency string (e.g. "1.234,56" or "-50,00") back to a number.
 */
export function parseBankCurrencyInput(
  rawValue: string,
  options: { allowNegative?: boolean } = {}
): number {
  const { allowNegative = false } = options;
  const trimmed = rawValue.trim();
  if (!trimmed) return 0;

  const isNegative = allowNegative && trimmed.startsWith("-");
  const normalized = trimmed
    .replace(/\./g, "")
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed)) return 0;

  const rounded = Number(parsed.toFixed(2));
  return isNegative && rounded > 0 ? -rounded : rounded;
}
