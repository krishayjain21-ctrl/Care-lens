# Care Lens Firestore Security Specification

## Data Invariants
1. **Default Deny**: All unmatched paths deny read and write access (`allow read, write: if false;`).
2. **Identity Isolation (PII Protection)**: Only the authenticated owner (`request.auth.uid == userId`, non-anonymous) can read, list, create, update, or delete their own `/users/{userId}`, `/users/{userId}/threads/{threadId}`, and `/users/{userId}/threads/{threadId}/messages/{messageId}` documents.
3. **Immutable Ownership & Timestamps**: `uid` / `ownerId` and `createdAt` cannot change after creation; `createdAt` and `updatedAt` must match `request.time`.
4. **No Shadow Fields**: Strict `hasAll` / `hasOnly` checks on `create` and `affectedKeys().hasOnly(...)` on `update`.
5. **No Raw Health Images**: Documents store text metadata and structured educational JSON only — never raw image bytes.
6. **ID Hardening**: Document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` chars on single-document operations.

## Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/alice/threads/t1`.
2. Anonymous auth user attempting write to `/users/anon/threads/t1`.
3. Cross-user read: Bob attempting `get` on `/users/alice` (PII phone number leak).
4. Cross-user list: Bob attempting `list` on `/users/alice/threads`.
5. Identity spoofing on create: Alice creating `/users/alice/threads/t1` with `ownerId: "bob"`.
6. Shadow field injection: Alice creating `/users/alice` with extra field `isAdmin: true`.
7. Client timestamp tampering: Alice creating `/users/alice/threads/t1` with fake `createdAt` instead of `request.time`.
8. Immutable field update: Alice changing `ownerId` or `createdAt` on an existing thread.
9. Oversized message body: Alice creating a message with `text` > 8000 characters.
10. Oversized ID poisoning: Alice creating a thread with a 500-character document ID.
11. Invalid enum poisoning: Alice creating a message with `role: "doctor"` instead of `"user"` or `"assistant"`.
12. Orphaned message creation: Alice creating `/users/alice/threads/missing_thread/messages/m1` when parent thread does not exist.
