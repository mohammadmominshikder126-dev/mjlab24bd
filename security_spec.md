# Security Specification — MJLAB Portfolio & Admin Analytics

## 1. Data Invariants
1. **Default Deny**: Every unspecified path in Firestore denies all reads and writes.
2. **Admin-Only Project Management**: Portfolio projects (`/projects/{projectId}`) are publicly readable by visitors, but only the verified admin (`scscania590@gmail.com` with `email_verified == true` or a server-managed `/admins/{uid}` document) may create, update, or delete projects.
3. **Project Identity & Immutability**: On create, `createdBy` must equal `request.auth.uid`, and `createdAt`/`updatedAt` must equal `request.time`. On update, `createdBy` and `createdAt` are immutable, and `updatedAt` must equal `request.time`.
4. **Append-Only Analytics**: Visitors may only `create` valid `/analyticsEvents/{eventId}` documents with `eventType` in `['visit', 'whatsapp_click', 'project_view']` and server timestamp `createdAt == request.time`. Visitors cannot read, list, update, or delete analytics events.
5. **No Self-Assigned Admin Roles**: `/admins/{uid}` denies all client writes. A user may only `get` their own `/admins/{uid}` marker.
6. **Strict Schema & Bounds**: Every string field has explicit `.size()` bounds; every array has a `.size() <= 8` bound and first-element type check; every document ID matches `^[a-zA-Z0-9_-]+$` and length `<= 128`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Project Create**: Anonymous user creates `/projects/hack1`.
2. **Non-Admin Project Create**: Authenticated non-admin (`other@gmail.com`) creates `/projects/hack2`.
3. **Unverified Admin Email Spoof**: User with `email: 'scscania590@gmail.com'` and `email_verified: false` tries to create a project.
4. **Shadow Field Injection**: Admin creates project with extra key `featuredRank: 999`.
5. **Invalid Category Enum**: Admin creates project with `category: 'Crypto'`.
6. **Forged Timestamp on Create**: Admin creates project with client timestamp `createdAt: 2020-01-01`.
7. **Forged Owner UID**: Admin tries to create project with `createdBy: 'someone-else'`.
8. **ID Poisoning**: Creating `/projects/bad$id/..` or ID > 128 chars.
9. **Array Overflow**: Admin creates project with 12 deliverables (`> 8`).
10. **Public Analytics Read/Scrape**: Visitor or non-admin attempts `list` or `get` on `/analyticsEvents`.
11. **Analytics Mutation/Tamper**: Visitor attempts `update` or `delete` on `/analyticsEvents/evt1`.
12. **Self-Admin Privilege Escalation**: Signed-in user attempts to write `/admins/{theirUid}` with `{ active: true }`.
