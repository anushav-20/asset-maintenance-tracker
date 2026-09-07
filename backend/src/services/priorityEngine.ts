/**
 * Maintenance priority engine.
 *
 * Categorizes equipment into priority tiers based on three factors:
 *   1. Breakdown frequency in the recent period (frequent breakdowns
 *      indicate a failing asset that needs attention even if nothing is
 *      currently wrong)
 *   2. How overdue a scheduled service is (days past the due date)
 *   3. Current operational status (an active breakdown is always urgent)
 *
 * This produces a single ranked worklist for technicians instead of them
 * having to cross-reference breakdown logs, due dates, and status
 * separately for every asset.
 */

export interface AssetMaintenanceInput {
  asset_id: number;
  asset_name: string;
  status: "operational" | "under_maintenance" | "breakdown" | "retired";
  breakdown_count_last_90_days: number;
  scheduled_due_date: string | null; // ISO date string, or null if none scheduled
}

export type PriorityLevel = "critical" | "high" | "medium" | "low";

export interface PriorityResult {
  asset_id: number;
  asset_name: string;
  priority: PriorityLevel;
  score: number;
  reasons: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function scoreMaintenancePriority(asset: AssetMaintenanceInput, now: Date = new Date()): PriorityResult {
  let score = 0;
  const reasons: string[] = [];

  if (asset.status === "breakdown") {
    score += 100;
    reasons.push("Asset is currently in a breakdown state");
  } else if (asset.status === "retired") {
    return { asset_id: asset.asset_id, asset_name: asset.asset_name, priority: "low", score: 0, reasons: ["Asset is retired"] };
  }

  if (asset.breakdown_count_last_90_days >= 3) {
    score += 40;
    reasons.push(`${asset.breakdown_count_last_90_days} breakdowns in the last 90 days -- recurring failure pattern`);
  } else if (asset.breakdown_count_last_90_days > 0) {
    score += 15 * asset.breakdown_count_last_90_days;
    reasons.push(`${asset.breakdown_count_last_90_days} breakdown(s) in the last 90 days`);
  }

  if (asset.scheduled_due_date) {
    const dueDate = new Date(asset.scheduled_due_date);
    const daysOverdue = Math.floor((now.getTime() - dueDate.getTime()) / DAY_MS);
    if (daysOverdue > 0) {
      // overdue service escalates quickly the longer it's ignored
      score += Math.min(daysOverdue * 2, 50);
      reasons.push(`Scheduled service is ${daysOverdue} day(s) overdue`);
    } else if (daysOverdue > -7) {
      score += 5;
      reasons.push("Scheduled service is due within the next 7 days");
    }
  }

  let priority: PriorityLevel;
  if (score >= 80) priority = "critical";
  else if (score >= 40) priority = "high";
  else if (score >= 15) priority = "medium";
  else priority = "low";

  if (reasons.length === 0) reasons.push("No outstanding issues");

  return { asset_id: asset.asset_id, asset_name: asset.asset_name, priority, score, reasons };
}

export function rankMaintenanceWorklist(assets: AssetMaintenanceInput[], now: Date = new Date()): PriorityResult[] {
  return assets
    .map((a) => scoreMaintenancePriority(a, now))
    .sort((a, b) => b.score - a.score);
}
