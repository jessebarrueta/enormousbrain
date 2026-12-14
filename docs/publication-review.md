# Publication peer review

Review is an optional layer on versioned Markdown publications. The Markdown is canonical; accepting a proposed edit does not change it. Existing publication URLs and project footnotes are unchanged.

## What is implemented

- Passage anchors consist of publication slug, immutable version, section/block ID, Unicode code-point start/end, exact quote, and up to 80 characters of preceding/following context. A mismatch is not silently reattached.
- Authors choose `mode: "discussion"` or `mode: "publication"` in `publications/catalog.json`. Only open-for-discussion publications have the selection toolbar, section discussion buttons, and review drawer.
- Readers can read without signing in. Contributors authenticate with a one-time email code and attest they are adults; profiles contain a display name, optional self-reported expertise/affiliation, and a short bio. Email is not shown on public profiles.
- All profiles, threads, and replies begin pending. Only an authenticated editor explicitly assigned in the database can publish, reject, or withdraw them. Decisions on proposed edits may be accepted, declined, deferred, or reopened; discussions can be resolved. The editorial rationale is stored with the decision.
- Accepted proposals can be exported as Markdown for a human-reviewed subsequent revision. Contributors may copy or email exact anchored feedback when shared storage is offline.
- No likes, scores, tracking, or retention incentives. No child-facing accounts, private case histories, or identifiable information about children. Adult attestation is not verified age.

## Activation checklist (shared review is deliberately disabled by default)

1. Select an active dedicated Supabase project, verify ownership and inspect existing schemas, and confirm ongoing infrastructure charges with Jesse before activating a paused project or purchasing new services. Never reuse another application's auth/data store without explicit approval.
2. Apply `database/publication-review.sql` as a controlled migration. Test it on staging using `database/publication-review-smoke.sql` (synthetic rows, rollback; review existing auth triggers before running). Verify anonymous/authenticated/editor access boundaries and run Supabase security advisors. Do not enable public review before this passes.
3. Generate immutable passage data: `node scripts/publication-review-seed.mjs > review-seed.sql`, then execute that generated SQL against the intended database. It checks that existing version anchors have not changed. Never overwrite a released version to accept an amendment.
4. In Supabase Auth, enable email OTP and configure the email template to include `{{ .Token }}` as an actual code (not a magic-link-only email), verified email, delivery via a configured SMTP provider for production, abuse/rate limits, and suitable email confirmation settings. Disable anonymous sign-ins. Review the auth redirect allowlist and signup/abuse settings. No secret key belongs in the website or source code.
5. Have Jesse sign in with the verified email he wants to use for editorial work. Resolve that exact user ID in Supabase Auth, verify it with Jesse, and add only that ID to `public.eb_review_editors` using an administrator connection. Do not automatically promote a profile based on its name or self-reported affiliation.
6. Set Vercel build env vars for the selected preview environment: `PUBLICATION_REVIEW_ENABLED=true`, `PUBLICATION_REVIEW_SUPABASE_URL=https://<project-ref>.supabase.co`, and `PUBLICATION_REVIEW_SUPABASE_KEY=sb_publishable_...`. Use a **publishable** key, never service-role or secret keys. Build fails if enabled but configuration is invalid. The generated config contains only a public project URL and public key. Preview and production should use separate databases, or keep preview disabled when not actively testing.
7. In a protected preview, test desktop and mobile selection across formatting, multiple accounts, OTP delivery, profile moderation, private pending submissions, publishing, replies, editorial decisions, withdrawal, link to thread, and export. Check whether the RLS tests actually pass and verify denied operations directly against the API. Only then enable the production environment. If the backend is disabled or unavailable, readers can prepare and send email feedback but cannot post to a shared database.

## Publishing another revision

Keep the previous Markdown file intact. Add a new version entry and source file to the catalog; run the seed generator, review proposals and attribution with contributor consent, and publish the new version. The original annotation remains pinned to the exact original version. No automatic cross-version reattachment is implemented. To close discussion, set the publication mode to `publication` and rerun the seed script; original records remain in the database. If a previously published version is removed from the catalog, explicitly close it in the database before deploying.

## Current limits

No production database migration, auth-provider configuration, SMTP setup, editor assignment, or real multi-user test is implied by a successful static preview. The current editor queue loads up to 200 profiles, 500 threads and 1000 replies per batch; introduce proper pagination before large-scale use. Sign-in sessions are kept in sessionStorage, not a permanent local device login. Access to an authenticated session is not a substitute for database RLS. A rejected profile can be resubmitted and requires moderation again. A full privacy/deletion policy, abuse-reporting UI, moderator event audit history, rate-limit monitoring and accessibility/browser QA should be completed before broad invitations. Withdrawal hides content from public view; it does not erase stored records. This is an adult peer-review MVP, not a child-facing social system.
