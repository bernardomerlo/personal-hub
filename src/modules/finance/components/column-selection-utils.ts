import type { ComputedDayRow } from "@/lib/cashflow-engine";

export type SelectableColumnType =
  | "income"
  | "expense_fixed"
  | "expense_daily"
  | "balance";

export interface ColumnSelectionState {
  yearMonth: string;
  colType: SelectableColumnType;
  dates: string[];
  anchorDate: string | null;
}

export interface ColumnSelectionSummary {
  yearMonth: string;
  colType: SelectableColumnType;
  count: number;
  nonZeroCount: number;
  sum: number;
  average: number;
}

/**
 * Extracts the numeric value of a day cell for a given spreadsheet column.
 */
export function getCellNumericValue(
  day: ComputedDayRow,
  colType: SelectableColumnType
): number {
  switch (colType) {
    case "income":
      return day.incomeTotal;
    case "expense_fixed":
      return day.fixedExpenseTotal;
    case "expense_daily":
      return day.dailyAmount;
    case "balance":
      return day.projectedBalance;
  }
}

/**
 * Builds an ordered contiguous list of dates between anchorDate and targetDate
 * within a month's ordered date list (supporting both downward and upward drags).
 */
export function buildContiguousDateRange(
  orderedDates: ReadonlyArray<string>,
  anchorDate: string,
  targetDate: string
): string[] {
  const startIdx = orderedDates.indexOf(anchorDate);
  const endIdx = orderedDates.indexOf(targetDate);
  if (startIdx === -1 || endIdx === -1) {
    return orderedDates.includes(targetDate) ? [targetDate] : [];
  }
  const low = Math.min(startIdx, endIdx);
  const high = Math.max(startIdx, endIdx);
  return orderedDates.slice(low, high + 1);
}

/**
 * Toggles a single cell in the column selection (or extends a range when shiftKey is held).
 * Switching to a different month or column starts a fresh selection with that cell.
 */
export function applySingleCellToggle(
  current: ColumnSelectionState | null,
  params: {
    yearMonth: string;
    colType: SelectableColumnType;
    date: string;
    orderedDates: ReadonlyArray<string>;
    shiftKey?: boolean;
  }
): ColumnSelectionState | null {
  const { yearMonth, colType, date, orderedDates, shiftKey = false } = params;

  if (!current || current.yearMonth !== yearMonth || current.colType !== colType) {
    return {
      yearMonth,
      colType,
      dates: [date],
      anchorDate: date,
    };
  }

  if (shiftKey && current.anchorDate) {
    const range = buildContiguousDateRange(orderedDates, current.anchorDate, date);
    return {
      yearMonth,
      colType,
      dates: range,
      anchorDate: current.anchorDate,
    };
  }

  const exists = current.dates.includes(date);
  const nextDates = exists
    ? current.dates.filter((d) => d !== date)
    : [...current.dates, date].sort(
        (a, b) => orderedDates.indexOf(a) - orderedDates.indexOf(b)
      );

  if (nextDates.length === 0) {
    return null;
  }

  return {
    yearMonth,
    colType,
    dates: nextDates,
    anchorDate: exists ? nextDates[nextDates.length - 1] ?? null : date,
  };
}

/**
 * Computes the aggregated sum, count, and average for the currently selected column cells.
 */
export function computeColumnSelectionSummary(
  selection: ColumnSelectionState | null,
  allDaysMap: Record<string, ComputedDayRow>
): ColumnSelectionSummary | null {
  if (!selection || selection.dates.length === 0) {
    return null;
  }

  let rawSum = 0;
  let count = 0;
  let nonZeroCount = 0;

  for (const date of selection.dates) {
    const day = allDaysMap[date];
    if (!day) continue;
    const val = getCellNumericValue(day, selection.colType);
    rawSum += val;
    count += 1;
    if (val !== 0) {
      nonZeroCount += 1;
    }
  }

  if (count === 0) {
    return null;
  }

  const sum = Number(rawSum.toFixed(2));
  const average = Number((sum / count).toFixed(2));

  return {
    yearMonth: selection.yearMonth,
    colType: selection.colType,
    count,
    nonZeroCount,
    sum,
    average,
  };
}
