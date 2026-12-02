export const RENTAL_DURATION_OPTIONS = [
  { days: 1, label: '1 day' },
  { days: 3, label: '3 days' },
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
];

/**
 * Calculate estimated rental cost based on selected days and pricing period.
 * - Daily ('day'): price * days
 * - Weekly ('week'): price * Math.ceil(days / 7)
 * Security deposit is intentionally kept separate and never included in estimatedCost.
 */
export function calculateRentalEstimate({ price, priceUnit = 'day', days }) {
  const numericPrice = Number(price) || 0;
  const numericDays = Math.max(1, Number(days) || 1);

  if (priceUnit === 'week') {
    const weeksRequired = Math.ceil(numericDays / 7);
    return {
      estimatedCost: numericPrice * weeksRequired,
      unitsCharged: weeksRequired,
      unitLabel: weeksRequired === 1 ? 'week' : 'weeks',
      ruleDescription:
        'Weekly rate rule: billed per started 7-day week (ceil(days / 7)).',
    };
  }

  return {
    estimatedCost: numericPrice * numericDays,
    unitsCharged: numericDays,
    unitLabel: numericDays === 1 ? 'day' : 'days',
    ruleDescription: 'Daily rate rule: billed per selected day.',
  };
}
