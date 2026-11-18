export function getGoalSaved(contributions) {
  return contributions.reduce(
    (sum, contribution) =>
      sum + Math.max(0, Number(contribution.amount) || 0),
    0,
  );
}
