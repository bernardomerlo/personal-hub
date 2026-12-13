import { describe, expect, it } from "vitest";
import type { ComputedDayRow } from "@/lib/cashflow-engine";
import {
  applySingleCellToggle,
  buildContiguousDateRange,
  computeColumnSelectionSummary,
  getCellNumericValue,
} from "./column-selection-utils";

function makeDay(
  date: string,
  overrides: Partial<ComputedDayRow> = {}
): ComputedDayRow {
  return {
    date,
    dayOfMonth: Number(date.slice(8, 10)),
    monthKey: date.slice(0, 7),
    isToday: false,
    isPast: false,
    isFuture: true,
    incomeTotal: 0,
    fixedExpenseTotal: 0,
    simulatedExpenseTotal: 0,
    simulatedIncomeTotal: 0,
    dailyAmount: 0,
    dailyTarget: 50,
    dailyDeviation: -50,
    isDailyOverridden: false,
    dailyNote: null,
    isReconciled: false,
    realBalance: 1000,
    projectedBalance: 1000,
    liquidity: {
      key: "safe",
      label: "Seguro",
      shortLabel: "Seg",
      hex: "#2d6a3e",
      bgClass: "",
      textClass: "",
      borderClass: "",
      badgeClass: "",
    },
    realLiquidity: {
      key: "safe",
      label: "Seguro",
      shortLabel: "Seg",
      hex: "#2d6a3e",
      bgClass: "",
      textClass: "",
      borderClass: "",
      badgeClass: "",
    },
    items: [],
    hasSimulation: false,
    ...overrides,
  };
}

const ORDERED_DATES = [
  "2026-12-01",
  "2026-12-02",
  "2026-12-03",
  "2026-12-04",
  "2026-12-05",
];

describe("column-selection-utils", () => {
  it("extracts numeric values for all four column types", () => {
    const day = makeDay("2026-12-01", {
      incomeTotal: 1500.5,
      fixedExpenseTotal: 320.25,
      dailyAmount: 45,
      projectedBalance: 2135.25,
    });

    expect(getCellNumericValue(day, "income")).toBe(1500.5);
    expect(getCellNumericValue(day, "expense_fixed")).toBe(320.25);
    expect(getCellNumericValue(day, "expense_daily")).toBe(45);
    expect(getCellNumericValue(day, "balance")).toBe(2135.25);
  });

  it("builds contiguous date ranges both downward and upward", () => {
    expect(
      buildContiguousDateRange(ORDERED_DATES, "2026-12-02", "2026-12-04")
    ).toEqual(["2026-12-02", "2026-12-03", "2026-12-04"]);

    expect(
      buildContiguousDateRange(ORDERED_DATES, "2026-12-04", "2026-12-02")
    ).toEqual(["2026-12-02", "2026-12-03", "2026-12-04"]);

    expect(
      buildContiguousDateRange(ORDERED_DATES, "2026-12-03", "2026-12-03")
    ).toEqual(["2026-12-03"]);
  });

  it("toggles individual cells, supports shift-range, and resets on column switch", () => {
    let state = applySingleCellToggle(null, {
      yearMonth: "2026-12",
      colType: "income",
      date: "2026-12-02",
      orderedDates: ORDERED_DATES,
    });
    expect(state?.dates).toEqual(["2026-12-02"]);

    // Add a non-adjacent cell
    state = applySingleCellToggle(state, {
      yearMonth: "2026-12",
      colType: "income",
      date: "2026-12-05",
      orderedDates: ORDERED_DATES,
    });
    expect(state?.dates).toEqual(["2026-12-02", "2026-12-05"]);

    // Shift-click extends from anchor (2026-12-05) to 2026-12-03
    state = applySingleCellToggle(state, {
      yearMonth: "2026-12",
      colType: "income",
      date: "2026-12-03",
      orderedDates: ORDERED_DATES,
      shiftKey: true,
    });
    expect(state?.dates).toEqual(["2026-12-03", "2026-12-04", "2026-12-05"]);

    // Switching column resets to the newly clicked cell
    state = applySingleCellToggle(state, {
      yearMonth: "2026-12",
      colType: "expense_fixed",
      date: "2026-12-01",
      orderedDates: ORDERED_DATES,
    });
    expect(state?.colType).toBe("expense_fixed");
    expect(state?.dates).toEqual(["2026-12-01"]);

    // Deselecting the last cell returns null
    state = applySingleCellToggle(state, {
      yearMonth: "2026-12",
      colType: "expense_fixed",
      date: "2026-12-01",
      orderedDates: ORDERED_DATES,
    });
    expect(state).toBeNull();
  });

  it("computes accurate sums without floating point drift", () => {
    const allDaysMap: Record<string, ComputedDayRow> = {
      "2026-12-01": makeDay("2026-12-01", { incomeTotal: 10.1 }),
      "2026-12-02": makeDay("2026-12-02", { incomeTotal: 0 }),
      "2026-12-03": makeDay("2026-12-03", { incomeTotal: 20.2 }),
      "2026-12-04": makeDay("2026-12-04", { incomeTotal: 30.3 }),
    };

    const summary = computeColumnSelectionSummary(
      {
        yearMonth: "2026-12",
        colType: "income",
        dates: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"],
        anchorDate: "2026-12-01",
      },
      allDaysMap
    );

    expect(summary).toEqual({
      yearMonth: "2026-12",
      colType: "income",
      count: 4,
      nonZeroCount: 3,
      sum: 60.6,
      average: 15.15,
    });
  });

  it("returns null when selection is empty", () => {
    expect(computeColumnSelectionSummary(null, {})).toBeNull();
    expect(
      computeColumnSelectionSummary(
        {
          yearMonth: "2026-12",
          colType: "balance",
          dates: [],
          anchorDate: null,
        },
        {}
      )
    ).toBeNull();
  });
});
