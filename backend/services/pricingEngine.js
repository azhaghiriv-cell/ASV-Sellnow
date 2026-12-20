import { EVALUATION_RULES } from '../data/evaluationRules.js';

/**
 * Hybrid Rule-Based Depreciation Pricing Engine.
 * Calculates final resale quote from baseMaxPrice and evaluation answers.
 */
export function calculateResaleQuote({
  categorySlug,
  baseMaxPrice,
  screening = {},
  warrantyTier = 'out_of_warranty',
  physical = {},
  hardwareIssues = [],
  accessories = [],
}) {
  const rules = EVALUATION_RULES[categorySlug];
  if (!rules) {
    throw new Error(`Unsupported categorySlug: ${categorySlug}`);
  }

  const base = Number(baseMaxPrice) || 0;
  const floorPrice = Math.max(500, Math.round((base * 0.1) / 10) * 10);

  // 1. Warranty / Age depreciation (% of base)
  const warrantyObj =
    rules.warrantyTiers.find((w) => w.id === warrantyTier) ||
    rules.warrantyTiers[rules.warrantyTiers.length - 1];
  const warrantyDeduction = Math.round(base * warrantyObj.deductionPct);

  // 2. Screening & Physical condition deductions (% of base)
  let conditionPct = 0;
  for (const q of rules.screening) {
    if (screening[q.id] === false) {
      conditionPct += q.noPenaltyPct;
    }
  }
  for (const group of rules.physical) {
    const selectedId = physical[group.id];
    const opt = group.options.find((o) => o.id === selectedId);
    if (opt) {
      conditionPct += opt.deductionPct;
    }
  }
  // Cap percentage condition deduction at 85% of base
  const conditionDeduction = Math.round(base * Math.min(conditionPct, 0.85));

  // 3. Hardware issues (fixed repair costs)
  let hardwareDeduction = 0;
  for (const issueId of hardwareIssues) {
    const issue = rules.hardwareIssues.find((h) => h.id === issueId);
    if (issue) {
      hardwareDeduction += issue.deductionFixed;
    }
  }

  // 4. Missing accessories deduction
  let accessoryDeduction = 0;
  for (const acc of rules.accessories) {
    if (!accessories.includes(acc.id)) {
      accessoryDeduction += acc.missingDeduction;
    }
  }

  const rawFinal =
    base - warrantyDeduction - conditionDeduction - hardwareDeduction - accessoryDeduction;
  const finalPrice = Math.max(floorPrice, Math.round(rawFinal / 10) * 10);

  return {
    baseMaxPrice: base,
    warrantyDeduction,
    conditionDeduction,
    hardwareDeduction,
    accessoryDeduction,
    floorPrice,
    finalPrice,
  };
}
