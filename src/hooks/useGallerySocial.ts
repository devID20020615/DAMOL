import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  consumeGoogleRedirectResult,
  db,
  handleFirestoreError,
  isEmbeddedFrame,
  signInWithGoogle,
  signInWithGoogleRedirect,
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

function getAuthErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    return String((error as { code?: string }).code);
  }
  return '';
}

function formatAuthErrorMessage(error: unknown): string {
  const code = getAuthErrorCode(error);
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const embedded = isEmbeddedFrame();

  switch (code) {
    case 'auth/popup-closed-by-user':
      return embedded
        ? 'Google sign-in could not finish inside this preview frame. Tap "Open in new tab" below to sign in directly in your browser.'
        : 'The Google sign-in window closed before finishing. Try again or use redirect sign-in below.';
    case 'auth/cancelled-popup-request':
      return 'A previous sign-in window was interrupted. Tap Sign in with Google once more.';
    case 'auth/popup-blocked':
      return embedded
        ? 'Your browser blocked the sign-in popup inside this preview frame. Tap "Open in new tab" below to sign in.'
        : 'Your browser blocked the Google sign-in popup. Allow popups for this site or tap "Use redirect sign-in" below.';
    case 'auth/unauthorized-domain':
      return `Google sign-in is not authorized on "${host}". Open the app on an authorized domain or add it in Firebase Authentication.`;
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Google Sign-In is not enabled yet in Firebase project "damol-96615". Enable Authentication → Sign-in method → Google in Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Google sign-in. Check your connection and try again.';
    case 'auth/web-storage-unsupported':
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/internal-error':
      return embedded
        ? 'This browser restricted embedded sign-in storage inside the preview frame. Tap "Open in new tab" below to sign in.'
        : 'Your browser restricted popup storage. Tap "Use redirect sign-in" below or allow third-party cookies for Firebase Auth.';
    default: {
      const detail = code ? ` (${code})` : '';
      return embedded
        ? `Could not complete Google sign-in inside the preview frame${detail}. Tap "Open in new tab" below to sign in.`
        : `Could not complete Google sign-in${detail}. Try "Use redirect sign-in" below or retry the popup.`;
    }
  }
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
  signInRedirect: () => Promise<void>;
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
  const signInInFlightRef = useRef(false);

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
      if (nextUser) {
        setAuthNotice(null);
      }
      setAuthReady(true);
    });

    void consumeGoogleRedirectResult()
      .then((redirectUser) => {
        if (redirectUser) {
          setUser(redirectUser);
          setAuthNotice(null);
        }
      })
      .catch((error) => {
        console.error('Google redirect sign-in error:', error);
        setAuthNotice(formatAuthErrorMessage(error));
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
        } catch {
          setLikesLoaded(true);
          setAuthNotice((prev) =>
            prev ||
            'Cloud Firestore is not ready on "damol-96615" yet. Create the Firestore database and publish your security rules in Firebase Console.'
          );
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
            authorName:
              typeof data.authorName === 'string' ? data.authorName : 'Gallery Visitor',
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
        } catch {
          setCommentsLoaded(true);
          setAuthNotice((prev) =>
            prev ||
            'Cloud Firestore is not ready on "damol-96615" yet. Create the Firestore database and publish your security rules in Firebase Console.'
          );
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
    if (signInInFlightRef.current) return null;
    signInInFlightRef.current = true;
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      const signedInUser = await signInWithGoogle();
      setUser(signedInUser);
      return signedInUser;
    } catch (error) {
      const code = getAuthErrorCode(error);
      if (
        !isEmbeddedFrame() &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment')
      ) {
        try {
          await signInWithGoogleRedirect();
          return null;
        } catch (redirectError) {
          console.error('Google redirect fallback error:', redirectError);
          setAuthNotice(formatAuthErrorMessage(redirectError));
          return null;
        }
      }
      console.error('Google popup sign-in error:', error);
      setAuthNotice(formatAuthErrorMessage(error));
      return null;
    } finally {
      signInInFlightRef.current = false;
      setAuthBusy(false);
    }
  }, []);

  const signInRedirect = useCallback(async (): Promise<void> => {
    if (signInInFlightRef.current) return;
    signInInFlightRef.current = true;
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithGoogleRedirect();
    } catch (error) {
      console.error('Google redirect start error:', error);
      setAuthNotice(formatAuthErrorMessage(error));
      signInInFlightRef.current = false;
      setAuthBusy(false);
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signOutUser();
    } catch (error) {
      console.error('Sign-out error:', error);
      setAuthNotice('Could not sign out right now. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const toggleLike = useCallback(
    async (photoId: string): Promise<void> => {
      let activeUser = user || auth.currentUser;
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
          setFatalError(
            wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError))
          );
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

      let activeUser = user || auth.currentUser;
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
          setFatalError(
            wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError))
          );
        }
        return false;
      }
    },
    [signIn, user]
  );

  const editComment = useCallback(
    async (commentId: string, rawText: string): Promise<boolean> => {
      const text = rawText.trim();
      if (!text || text.length > 500 || !(user || auth.currentUser)) return false;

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
          setFatalError(
            wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError))
          );
        }
        return false;
      }
    },
    [user]
  );

  const deleteComment = useCallback(
    async (commentId: string): Promise<void> => {
      if (!(user || auth.currentUser)) return;
      try {
        await deleteDoc(doc(db, 'photoComments', commentId));
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.DELETE, `photoComments/${commentId}`);
        } catch (wrappedError) {
          setFatalError(
            wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError))
          );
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
    signInRedirect,
    signOut,
    toggleLike,
    addComment,
    editComment,
    deleteComment,
  };
}
