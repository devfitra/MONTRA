export function getGoalSaved(contributions) {
  return contributions.reduce(
    (sum, contribution) =>
      sum + Math.max(0, Number(contribution.amount) || 0),
    0,
  );
}

export function isValidGoalInput({ title, targetAmount }) {
  return (
    Boolean(title) &&
    Number.isFinite(targetAmount) &&
    targetAmount > 0 &&
    targetAmount <= 1e13
  );
}

export function isValidContributionInput({ amount, date }) {
  return (
    Number.isFinite(amount) && amount > 0 && amount <= 1e13 && Boolean(date)
  );
}
