# Gear 5 Security Specification (Payload-First TDD)

## 1. Data Invariants

1. **Public PII Isolation**: Unauthenticated visitors and non-admin authenticated users may NEVER `get`, `list`, `update`, or `delete` documents in `leads`, `clients`, `projects`, `payments`, `invoices`, or `activityLogs`.
2. **Public Lead Submission Integrity**: Unauthenticated visitors may `create` a document in `leads` ONLY with `status == 'New'`, `internalNotes == ''`, `discoveryCallBooked == false`, valid email format, bounded string lengths, and server-verified timestamps (`createdAt == request.time && updatedAt == request.time`).
3. **Zero Self-Escalation**: No non-admin user can create or modify a document in `admins`, except the verified bootstrapped agency owner (`emadkhanzad@gmail.com` with `email_verified == true`) provisioning their own admin record (`adminId == request.auth.uid`).
4. **Relational Integrity**: Every `project`, `payment`, and `invoice` created in Firestore MUST reference an existing `clients/{clientId}` document via `exists(...)`.
5. **Public Content Partitioning**: Visitors may only read `services` where `published == true`, `portfolio` where `status == 'Published'`, `siteContent/public`, and `settings/public`. Drafts and private configuration are strictly admin-only.
6. **Immutable Audit Trail**: `activityLogs` are append-only (`allow update, delete: if false`), and `actorUid` must match `request.auth.uid`.
7. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`, and `createdAt` is immutable on update.
8. **Path Hardening**: All single-document operations enforce `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Lead Read**: Anonymous user attempts `getDoc(doc(db, 'leads', 'lead_1'))` or `getDocs(collection(db, 'leads'))`.
2. **Lead Status Hijack on Public Submit**: Anonymous visitor submits a lead with `status: 'Won'` or `discoveryCallBooked: true` or `internalNotes: 'VIP bypass'`.
3. **Ghost Field Shadow Injection on Lead**: Anonymous visitor submits a lead containing an unexpected field `isAdmin: true` or `approved: true`.
4. **Admin Self-Registration Escalation**: Signed-in non-owner user (`attacker@example.com`) attempts `setDoc(doc(db, 'admins', uid), { role: 'owner', ... })`.
5. **Unverified Email Spoofing**: User signs in with `email: 'emadkhanzad@gmail.com'` where `email_verified == false` and tries to read `clients`.
6. **Draft Portfolio Leak**: Public visitor queries `collection(db, 'portfolio')` without filtering `where('status', '==', 'Published')` or directly fetches a `Draft` portfolio document.
7. **Unpublished Service Leak**: Public visitor fetches a `services` document where `published == false`.
8. **Orphaned Payment Injection**: Admin attempts to create a `payments` document referencing a non-existent `clientId: 'ghost_client_999'`.
9. **Negative Monetary Value**: Admin attempts to record a `payments` document with `amountCents: -50000`.
10. **Audit Log Tampering**: Admin attempts `updateDoc` or `deleteDoc` on `activityLogs/{logId}`.
11. **Timestamp Forgery**: Visitor or admin submits `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()`.
12. **Oversized Payload / ID Poisoning**: Visitor attempts to create a lead with a 10KB `name` string or invalid document ID `../admin/hack`.
