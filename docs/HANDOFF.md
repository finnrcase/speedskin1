# SpeedSkin developer handoff

## First run

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Leave the Supabase
variables unset to explore synthetic data at http://localhost:3000. Choose
Student, Teacher or Admin and select **Explore the demo**. Use separate
browser profiles to keep demo state independent. Demo users cannot test
cross-account synchronization or database authorization.

For an integrated test, use a separate Supabase project. Follow the
[deployment instructions](../README.md#deployment), set the variables in
`.env.local` and restart Next.js. Never copy production student data into
a development environment.

## Where to make changes

| Area | Entry point | Responsibility |
| --- | --- | --- |
| Navigation | src/app and src/components/auth/ProtectedApp.tsx | Routes and role-specific UI |
| Sessions | src/proxy.ts and src/lib/auth/AuthProvider.tsx | Session refresh, profiles and sign-in |
| Lessons | src/lib/curriculum | Lessons, validation and scoring |
| Progress | src/lib/progress | Practice state and synchronization |
| Classroom | src/lib/classroom/ClassroomProvider.tsx | Classes, assignment targets and join codes |
| Authorization | supabase/migrations | PostgreSQL policies, triggers and functions |

Auth users map to profiles by ID. A teacher owns classrooms. Memberships
link students to classes. Assignments belong to classrooms. Attempts and
progress belong to the learner. Teachers can review progress through class
membership. Database policies enforce access independently of page navigation.

## Release and verification

1. Run `npm run lint && npm test && npm run build`. The build validates
   curriculum first. CI runs these checks without production secrets.
2. Compare the target migration history **by name and content**. Hosted
   versions may be timestamped. Apply only missing migrations in order.
   Never replay the full directory against an existing installation.
3. In Supabase, allow the exact app URLs for both `/auth/callback` and
   `/auth/callback?next=/auth/reset`. Configure Google with the Supabase
   provider callback described in the README. Test recovery in the browser
   that requested the email.
4. With separate staging accounts, create a class as a teacher. Join as a
   student, submit a lesson, refresh and verify the teacher sees progress.
   Confirm another teacher cannot see that class. Archive it and check that
   new joins fail. Confirm signup never offers Admin.
5. Deploy a preview with staging keys. Check email, Google, password reset,
   sign-out and a phone-sized viewport. Verify the production Git connection
   and production variables before promoting. For app regressions restore
   the last good deployment. Database changes require a separate fix.

## Ownership checklist

- Transfer the GitHub repository, Vercel project and Supabase project separately.
- Verify OAuth credentials, sender configuration, DNS, billing and recovery
  contacts under the receiving owner. Rotate shared credentials through
  the provider. Never send secret values in a handoff document.
- After transfer, verify a deployment from the new repository owner and
  repeat the staging checks before removing former access.

## Known limits

Teacher registration is self-service. Review whether school approval is
required before onboarding real schools. XP is computed on the client with
database bounds, so do not use it for high-stakes assessment. The database
helpers for role and membership checks and class joining run with elevated
privileges. Keep anonymous execution disabled and review each change with
separate test identities. Monitor email delivery and Supabase inactivity
before demonstrations. The local demo remains available without hosted auth.
