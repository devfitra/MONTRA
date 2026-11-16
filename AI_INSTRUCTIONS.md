# AI collaboration rules for MONTRA

You are contributing to an existing application, not creating a new app.

1. Read `README.md`, `docs/AUDIT-AWAL.md`, `docs/ARCHITECTURE.md`, and `docs/MIGRATION-PLAN.md` first.
2. Treat `index.html` as the current baseline until a migration milestone explicitly replaces it.
3. Never rewrite the whole app or replace the stack with React/Vue unless the owner explicitly requests it.
4. Preserve existing DOM IDs, event behavior, Firebase collection names, document fields, and data ownership rules.
5. Before editing, explain which files and behaviors will change. Keep each change small.
6. Do not invent Firestore schema. Inspect the actual read/write code before changing data access.
7. Do not claim a browser/Firebase test passed unless it was actually run.
8. After each change, provide: changed files, behavior preserved, tests performed, tests still needed, and rollback instructions.
9. Never expose private credentials. Firebase frontend config is not a substitute for secure Firestore Rules.
10. If uncertain about a dependency, stop and inspect rather than guessing.
