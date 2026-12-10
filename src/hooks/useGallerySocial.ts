import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  CURATOR_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
} from '../firebase';

export interface PhotoLikeRecord {
  id: string;
  photoId: string;
  userId: string;
  createdAtMs: number;
}

export interface PhotoCommentRecord {
  id: string;
  photoId: string;
  userId: string;
  authorName: string;
  authorPhotoUrl?: string;
  text: string;
  createdAtMs: number;
  updatedAtMs?: number;
}

function timestampToMs(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export interface GallerySocialState {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  dataLoading: boolean;
  likesByPhotoId: Record<string, PhotoLikeRecord[]>;
  commentsByPhotoId: Record<string, PhotoCommentRecord[]>;
  pendingLikePhotoIds: Record<string, boolean>;
  isCuratorAdmin: boolean;
  hasUserLiked: (photoId: string) => boolean;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  toggleLike: (photoId: string) => Promise<void>;
  addComment: (photoId: string, text: string) => Promise<boolean>;
  editComment: (commentId: string, text: string) => Promise<boolean>;
  deleteComment: (commentId: string) => Promise<void>;
}

export function useGallerySocial(): GallerySocialState {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [likes, setLikes] = useState<PhotoLikeRecord[]>([]);
  const [comments, setComments] = useState<PhotoCommentRecord[]>([]);
  const [likesLoaded, setLikesLoaded] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [pendingLikePhotoIds, setPendingLikePhotoIds] = useState<Record<string, boolean>>({});
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const likesQuery = query(collection(db, 'photoLikes'), limit(200));
    const unsubscribeLikes = onSnapshot(
      likesQuery,
      (snapshot) => {
        const nextLikes: PhotoLikeRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            photoId: typeof data.photoId === 'string' ? data.photoId : '',
            userId: typeof data.userId === 'string' ? data.userId : '',
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setLikes(nextLikes);
        setLikesLoaded(true);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'photoLikes');
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      }
    );

    const commentsQuery = query(
      collection(db, 'photoComments'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const unsubscribeComments = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const nextComments: PhotoCommentRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            photoId: typeof data.photoId === 'string' ? data.photoId : '',
            userId: typeof data.userId === 'string' ? data.userId : '',
            authorName: typeof data.authorName === 'string' ? data.authorName : 'Gallery Visitor',
            authorPhotoUrl:
              typeof data.authorPhotoUrl === 'string' && data.authorPhotoUrl.startsWith('https://')
                ? data.authorPhotoUrl
                : undefined,
            text: typeof data.text === 'string' ? data.text : '',
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: data.updatedAt ? timestampToMs(data.updatedAt) : undefined,
          };
        });
        setComments(nextComments);
        setCommentsLoaded(true);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'photoComments');
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      }
    );

    return () => {
      unsubscribeLikes();
      unsubscribeComments();
    };
  }, []);

  const likesByPhotoId = useMemo(() => {
    const grouped: Record<string, PhotoLikeRecord[]> = {};
    for (const like of likes) {
      if (!like.photoId) continue;
      if (!grouped[like.photoId]) grouped[like.photoId] = [];
      grouped[like.photoId].push(like);
    }
    return grouped;
  }, [likes]);

  const commentsByPhotoId = useMemo(() => {
    const grouped: Record<string, PhotoCommentRecord[]> = {};
    for (const comment of comments) {
      if (!comment.photoId) continue;
      if (!grouped[comment.photoId]) grouped[comment.photoId] = [];
      grouped[comment.photoId].push(comment);
    }
    return grouped;
  }, [comments]);

  const isCuratorAdmin = Boolean(
    user && user.emailVerified && user.email === CURATOR_ADMIN_EMAIL
  );

  const hasUserLiked = useCallback(
    (photoId: string): boolean => {
      if (!user) return false;
      const list = likesByPhotoId[photoId];
      if (!list) return false;
      return list.some((entry) => entry.userId === user.uid);
    },
    [likesByPhotoId, user]
  );

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      const signedInUser = await signInWithGoogle();
      return signedInUser;
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('Sign-in was cancelled. Sign in with Google whenever you want to like or comment.');
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('Your browser blocked the sign-in window. Allow popups for this page and try again.');
      } else {
        setAuthNotice('Could not complete Google sign-in right now. Please try again.');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signOutUser();
    } catch {
      setAuthNotice('Could not sign out right now. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const toggleLike = useCallback(
    async (photoId: string): Promise<void> => {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signIn();
        if (!activeUser) return;
      }

      if (!activeUser.emailVerified) {
        setAuthNotice('Please use a verified Google account to like photographs.');
        return;
      }

      const likeId = `${photoId}_${activeUser.uid}`;
      const alreadyLiked = (likesByPhotoId[photoId] || []).some(
        (entry) => entry.userId === activeUser.uid
      );

      setPendingLikePhotoIds((prev) => ({ ...prev, [photoId]: true }));
      try {
        const likeRef = doc(db, 'photoLikes', likeId);
        if (alreadyLiked) {
          await deleteDoc(likeRef);
        } else {
          await setDoc(likeRef, {
            photoId,
            userId: activeUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        try {
          handleFirestoreError(
            error,
            alreadyLiked ? OperationType.DELETE : OperationType.CREATE,
            `photoLikes/${likeId}`
          );
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      } finally {
        setPendingLikePhotoIds((prev) => ({ ...prev, [photoId]: false }));
      }
    },
    [likesByPhotoId, signIn, user]
  );

  const addComment = useCallback(
    async (photoId: string, rawText: string): Promise<boolean> => {
      const text = rawText.trim();
      if (!text || text.length > 500) return false;

      let activeUser = user;
      if (!activeUser) {
        activeUser = await signIn();
        if (!activeUser) return false;
      }

      if (!activeUser.emailVerified) {
        setAuthNotice('Please use a verified Google account to post comments.');
        return false;
      }

      const authorName = (activeUser.displayName?.trim() || 'Gallery Visitor').slice(0, 80);
      const payload: {
        photoId: string;
        userId: string;
        authorName: string;
        authorPhotoUrl?: string;
        text: string;
        createdAt: ReturnType<typeof serverTimestamp>;
      } = {
        photoId,
        userId: activeUser.uid,
        authorName,
        text,
        createdAt: serverTimestamp(),
      };

      if (
        activeUser.photoURL &&
        activeUser.photoURL.startsWith('https://') &&
        activeUser.photoURL.length <= 500
      ) {
        payload.authorPhotoUrl = activeUser.photoURL;
      }

      try {
        await addDoc(collection(db, 'photoComments'), payload);
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, 'photoComments');
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
        return false;
      }
    },
    [signIn, user]
  );

  const editComment = useCallback(
    async (commentId: string, rawText: string): Promise<boolean> => {
      const text = rawText.trim();
      if (!text || text.length > 500 || !user) return false;

      try {
        await updateDoc(doc(db, 'photoComments', commentId), {
          text,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.UPDATE, `photoComments/${commentId}`);
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
        return false;
      }
    },
    [user]
  );

  const deleteComment = useCallback(
    async (commentId: string): Promise<void> => {
      if (!user) return;
      try {
        await deleteDoc(doc(db, 'photoComments', commentId));
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.DELETE, `photoComments/${commentId}`);
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      }
    },
    [user]
  );

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  return {
    user,
    authReady,
    authBusy,
    authNotice,
    clearAuthNotice,
    dataLoading: !(likesLoaded && commentsLoaded),
    likesByPhotoId,
    commentsByPhotoId,
    pendingLikePhotoIds,
    isCuratorAdmin,
    hasUserLiked,
    signIn,
    signOut,
    toggleLike,
    addComment,
    editComment,
    deleteComment,
  };
}
