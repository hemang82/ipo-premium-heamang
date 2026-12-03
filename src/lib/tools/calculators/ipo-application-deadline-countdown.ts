import { CalculatorFn } from "../types";

export const calculateDeadlineCountdown: CalculatorFn = (inputs) => {
  const closingDate = String(inputs.closingDate || "").trim();
  const closingTime = String(inputs.closingTime || "17:00").trim();

  const errors: Record<string, string> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(closingDate)) {
    errors.closingDate = "Select a valid closing date (YYYY-MM-DD).";
  }
  if (!/^\d{2}:\d{2}$/.test(closingTime)) {
    errors.closingTime = "Enter closing time in HH:MM (24-hr IST).";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Time Remaining (IST)", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  // Target in IST (+05:30)
  const targetMs = new Date(`${closingDate}T${closingTime}:00+05:30`).getTime();
  const nowMs = Date.now();
  const diffMs = targetMs - nowMs;

  if (diffMs <= 0) {
    return {
      valid: true,
      primaryLabel: "IPO Bidding Status",
      primaryValue: "Window Closed",
      primarySubtext: `Closed on ${closingDate} at ${closingTime} IST`,
      primaryTone: "negative",
      secondaryMetrics: [
        { label: "Days", value: "0" },
        { label: "Hours", value: "0" },
        { label: "Minutes", value: "0" },
      ],
      breakdown: [
        { label: "Target Closing (IST)", value: `${closingDate} ${closingTime} IST` },
        { label: "Status", value: "Bidding Window Closed", highlight: "negative" },
      ],
    };
  }

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  return {
    valid: true,
    primaryLabel: "Time Remaining (IST)",
    primaryValue: `${days}d ${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`,
    primarySubtext: `Closes ${closingDate} at ${closingTime} IST (Standard Retail/UPI cut-off is 5:00 PM IST)`,
    primaryTone: days === 0 && hours < 3 ? "negative" : "positive",
    secondaryMetrics: [
      { label: "Days Left", value: String(days) },
      { label: "Hours Left", value: String(hours) },
      { label: "Minutes Left", value: String(mins) },
    ],
    breakdown: [
      { label: "Target Closing (IST)", value: `${closingDate} ${closingTime} IST` },
      { label: "Remaining Time", value: `${days} days, ${hours} hrs, ${mins} mins, ${secs} secs`, highlight: "positive" },
    ],
    warnings: [
      "Most brokers & UPI apps stop accepting new IPO mandates 30–60 minutes before the official 5:00 PM IST exchange close.",
    ],
  };
};
