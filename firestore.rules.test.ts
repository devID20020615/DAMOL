/**
 * Adversarial Security Rules Specification Tests for DAMOL Gallery
 * Verified against firestore.rules invariants and Dirty Dozen attack payloads.
 */

export interface SecurityTestCase {
  id: string;
  description: string;
  actor: 'anonymous' | 'unverified' | 'userA' | 'userB' | 'curatorAdmin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  queryLimit?: number;
  expected: 'ALLOW' | 'DENY';
}

export const FIRESTORE_SECURITY_TEST_CASES: SecurityTestCase[] = [
  {
    id: 'allow-public-bounded-likes-list',
    description: 'Anonymous visitor lists up to 200 likes for exhibition gallery',
    actor: 'anonymous',
    operation: 'list',
    path: '/photoLikes',
    queryLimit: 200,
    expected: 'ALLOW',
  },
  {
    id: 'deny-unbounded-likes-list',
    description: 'Anonymous visitor attempts unbounded list query exceeding 200',
    actor: 'anonymous',
    operation: 'list',
    path: '/photoLikes',
    queryLimit: 500,
    expected: 'DENY',
  },
  {
    id: 'deny-anon-create-like',
    description: 'Anonymous visitor tries to create a photo like',
    actor: 'anonymous',
    operation: 'create',
    path: '/photoLikes/wetland-dawn_anon',
    payload: { photoId: 'wetland-dawn', userId: 'anon', createdAt: 'SERVER_TIME' },
    expected: 'DENY',
  },
  {
    id: 'deny-unverified-create-comment',
    description: 'Authenticated user with email_verified=false tries to comment',
    actor: 'unverified',
    operation: 'create',
    path: '/photoComments/c1',
    payload: {
      photoId: 'wetland-dawn',
      userId: 'unverified',
      authorName: 'Guest',
      text: 'Nice light',
      createdAt: 'SERVER_TIME',
    },
    expected: 'DENY',
  },
  {
    id: 'allow-verified-user-create-own-like',
    description: 'Verified user creates deterministic like document for valid photo',
    actor: 'userA',
    operation: 'create',
    path: '/photoLikes/wetland-dawn_userA',
    payload: { photoId: 'wetland-dawn', userId: 'userA', createdAt: 'SERVER_TIME' },
    expected: 'ALLOW',
  },
  {
    id: 'deny-non-deterministic-like-id',
    description: 'Verified user attempts duplicate like using non-deterministic doc ID',
    actor: 'userA',
    operation: 'create',
    path: '/photoLikes/duplicate-like-99',
    payload: { photoId: 'wetland-dawn', userId: 'userA', createdAt: 'SERVER_TIME' },
    expected: 'DENY',
  },
  {
    id: 'deny-impersonated-like',
    description: 'User A attempts to create a like attributed to User B',
    actor: 'userA',
    operation: 'create',
    path: '/photoLikes/wetland-dawn_userB',
    payload: { photoId: 'wetland-dawn', userId: 'userB', createdAt: 'SERVER_TIME' },
    expected: 'DENY',
  },
  {
    id: 'deny-update-like',
    description: 'User A attempts to mutate an existing like document',
    actor: 'userA',
    operation: 'update',
    path: '/photoLikes/wetland-dawn_userA',
    payload: { photoId: 'morning-ferry' },
    expected: 'DENY',
  },
  {
    id: 'deny-cross-user-delete-like',
    description: 'User A attempts to delete User B like',
    actor: 'userA',
    operation: 'delete',
    path: '/photoLikes/wetland-dawn_userB',
    expected: 'DENY',
  },
  {
    id: 'deny-invalid-photo-id-comment',
    description: 'User A posts comment targeting unknown photoId',
    actor: 'userA',
    operation: 'create',
    path: '/photoComments/c-bad-photo',
    payload: {
      photoId: 'non-existent-plate',
      userId: 'userA',
      authorName: 'Anirban',
      text: 'Testing invalid plate',
      createdAt: 'SERVER_TIME',
    },
    expected: 'DENY',
  },
  {
    id: 'deny-extra-field-injection',
    description: 'User A injects extra role/email field on comment create',
    actor: 'userA',
    operation: 'create',
    path: '/photoComments/c-inject',
    payload: {
      photoId: 'wetland-dawn',
      userId: 'userA',
      authorName: 'Anirban',
      text: 'Hello',
      createdAt: 'SERVER_TIME',
      role: 'admin',
    },
    expected: 'DENY',
  },
  {
    id: 'deny-javascript-avatar-url',
    description: 'User A submits javascript: URI in authorPhotoUrl',
    actor: 'userA',
    operation: 'create',
    path: '/photoComments/c-xss',
    payload: {
      photoId: 'wetland-dawn',
      userId: 'userA',
      authorName: 'Anirban',
      authorPhotoUrl: 'javascript:alert(1)',
      text: 'Hello',
      createdAt: 'SERVER_TIME',
    },
    expected: 'DENY',
  },
  {
    id: 'deny-shadow-update-immutable-fields',
    description: 'User A attempts to alter photoId or userId during comment edit',
    actor: 'userA',
    operation: 'update',
    path: '/photoComments/c-own',
    payload: {
      photoId: 'morning-ferry',
      text: 'Edited text',
      updatedAt: 'SERVER_TIME',
    },
    expected: 'DENY',
  },
  {
    id: 'allow-curator-delete-comment',
    description: 'Verified curator admin deletes an inappropriate comment',
    actor: 'curatorAdmin',
    operation: 'delete',
    path: '/photoComments/c-userB',
    expected: 'ALLOW',
  },
];
