# Local demos

Leave the Supabase variables unset in a local development environment. Run
`npm run dev`, choose a role and select **Explore the demo**. Use synthetic
data only. Sign out and clear site storage before switching testers.

## Retiring hosted demos

Earlier revisions contained shared credentials. Removing them from the
current files does not invalidate credentials or remove Git history.

1. Identify the seeded accounts in Supabase Auth and verify who owns each one.
2. Disable or reset those accounts and revoke their sessions. Review privileged
   profiles and sign-in activity before sharing access.
3. Review related classroom data before deleting accounts. Deletion can
   cascade to student records.
4. Use separate test identities in staging. Keep passwords out of source control.
