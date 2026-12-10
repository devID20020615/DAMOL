# DAMOL Gallery Firestore Security Specification

## Phase 0: Data Model & Security Invariants

1. **Zero PII in Public Exhibition Collections**: Neither `/photoLikes` nor `/photoComments` stores email addresses, phone numbers, or private tokens. Only public display names, optional HTTPS avatar URLs, UID ownership bindings, and exhibition content are stored.
2. **Valid Photo Allowlist**: Every like and comment must target one of the six curated DAMOL exhibition plates (`wetland-dawn`, `morning-ferry`, `market-hands`, `elephant-crossing`, `paddy-mist`, `hornbill-flight`).
3. **One Like Per User Per Photo**: `/photoLikes/{likeId}` enforces deterministic document IDs (`likeId == data.photoId + '_' + data.userId`), making duplicate likes structurally impossible and updates permanently forbidden (`allow update: if false`).
4. **Verified Identity Binding**: All write operations (`create`, `update`, `delete`) require an authenticated Google user with `request.auth.token.email_verified == true` and strict ownership (`userId == request.auth.uid`), with curator moderation delete permission restricted strictly to the verified exhibition owner (`nickdevdsx@gmail.com`).
5. **Bounded List Reads & Server Timestamps**: `list` queries are bounded (`request.query.limit <= 200`), `createdAt`/`updatedAt` must equal `request.time`, and comment updates are restricted via `affectedKeys().hasOnly(['text', 'updatedAt'])`.

## Adversarial Test Matrix ("The Dirty Dozen")

| # | Attack Vector | Target Path | Expected Result |
|---|---------------|-------------|-----------------|
| 1 | Unauthenticated user creates a like | `/photoLikes/wetland-dawn_anon` | DENY |
| 2 | Unverified email user posts a comment | `/photoComments/c1` | DENY |
| 3 | User A creates a like claiming `userId: userB` | `/photoLikes/wetland-dawn_userB` | DENY |
| 4 | User A creates duplicate like with arbitrary ID | `/photoLikes/random-id-123` | DENY |
| 5 | User A updates an existing like document | `/photoLikes/wetland-dawn_userA` | DENY |
| 6 | User A deletes User B's like | `/photoLikes/wetland-dawn_userB` | DENY |
| 7 | User posts comment on non-existent `photoId` | `/photoComments/c2` | DENY |
| 8 | User injects extra `isAdmin: true` or `email` field | `/photoComments/c3` | DENY |
| 9 | User spoofs backdated `createdAt` timestamp | `/photoComments/c4` | DENY |
| 10 | User submits oversized comment (> 500 chars) or empty text | `/photoComments/c5` | DENY |
| 11 | User A edits User B's comment or mutates `photoId`/`userId`/`createdAt` | `/photoComments/c_userB` | DENY |
| 12 | User submits `javascript:` URL in `authorPhotoUrl` or unbounded `list` query (> 200) | `/photoComments` | DENY |
