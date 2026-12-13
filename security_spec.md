# Security Specification — Tenx - 9x Agent List & Admin CMS

## 1. Data Invariants
1. Public visitors may only read `/siteSettings/main` and active (`is_active == true`) records in `/agents`, `/banners`, `/links`, and `/quizzes`.
2. Public visitors may submit `/complaints` (`status == 'pending'` only) and `/quizEntries` (only referencing an existing `quiz_id` in `/quizzes`, with server `request.time` timestamp).
3. PII collections (`/complaints` and `/quizEntries`) contain phone numbers (`reporter_phone`, `participant_phone`) and are strictly readable, updatable, and deletable ONLY by verified admins (`isAdmin()`).
4. Administrative mutations (`/siteSettings`, `/agents`, `/banners`, `/links`, `/quizzes`, `/admins`, complaint resolution, deletion) require a verified admin user (`request.auth.token.email_verified == true` and either matching the bootstrapped admin email `mahimkhanvpro@gmail.com` or existing in `/admins/{request.auth.uid}`).
5. Every document ID (`{settingId}`, `{agentId}`, `{bannerId}`, `{linkId}`, `{quizId}`, `{entryId}`, `{complaintId}`, `{adminUid}`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
6. Every string field enforces explicit `.size()` boundaries matching `firebase-blueprint.json` to prevent resource exhaustion attacks.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Settings Tamper**: `update /siteSettings/main` without auth -> DENIED.
2. **Non-Admin Settings Tamper**: `update /siteSettings/main` as signed-in non-admin user -> DENIED.
3. **Unverified Admin Email Spoof**: `update /siteSettings/main` with `email == 'mahimkhanvpro@gmail.com'` and `email_verified == false` -> DENIED.
4. **Shadow Field Injection on Complaint**: `create /complaints/c1` with extra field `isAdmin: true` -> DENIED (`hasOnly`).
5. **Complaint Status Spoofing**: `create /complaints/c1` with `status: 'resolved'` -> DENIED (must be `'pending'`).
6. **Public PII Read on Complaints**: `list /complaints` or `get /complaints/c1` as unauthenticated or non-admin user -> DENIED.
7. **Public PII Read on Quiz Entries**: `list /quizEntries` or `get /quizEntries/e1` as non-admin user -> DENIED.
8. **Orphaned Quiz Entry**: `create /quizEntries/e1` referencing a non-existent `quiz_id: 'fake-quiz'` -> DENIED (`exists()` check fails).
9. **Client Timestamp Forgery**: `create /complaints/c1` with arbitrary `created_at` instead of `request.time` -> DENIED.
10. **ID Poisoning Attack**: `create /complaints/abc$123_long...` (>128 chars or invalid chars) -> DENIED (`isValidId`).
11. **Self-Privilege Escalation**: Non-admin user creating `/admins/{theirUid}` -> DENIED.
12. **Unfiltered Inactive Agent Scraping**: `list /agents` without `where('is_active', '==', true)` by public visitor -> DENIED (`resource.data.is_active == true` fails if inactive docs exist or query doesn't constrain).
