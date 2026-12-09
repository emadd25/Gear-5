import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_OWNER_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { AdminUser } from '../types/gear5';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  adminProfile: AdminUser | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const verifyAdmin = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setIsAdmin(false);
      setAdminProfile(null);
      setIsCheckingAdmin(false);
      return;
    }

    if (!firebaseUser.emailVerified) {
      setIsAdmin(false);
      setAdminProfile(null);
      setAuthError('Your Google account email is not verified.');
      setIsCheckingAdmin(false);
      return;
    }

    setIsCheckingAdmin(true);
    setAuthError(null);

    try {
      const adminRef = doc(db, 'admins', firebaseUser.uid);
      const snap = await getDoc(adminRef);

      if (snap.exists()) {
        setAdminProfile({ id: snap.id, ...(snap.data() as Omit<AdminUser, 'id'>) });
        setIsAdmin(true);
      } else if (
        firebaseUser.email &&
        firebaseUser.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL.toLowerCase()
      ) {
        // Initial verified owner provisioning
        const initialProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email.toLowerCase(),
          name: firebaseUser.displayName || 'Agency Owner',
          role: 'owner' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(adminRef, initialProfile);
        setAdminProfile({
          id: firebaseUser.uid,
          uid: firebaseUser.uid,
          email: initialProfile.email,
          name: initialProfile.name,
          role: 'owner',
        });
        setIsAdmin(true);
      } else {
        setAdminProfile(null);
        setIsAdmin(false);
      }
    } catch (error) {
      setAdminProfile(null);
      setIsAdmin(false);
      if (
        firebaseUser.email &&
        firebaseUser.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL.toLowerCase()
      ) {
        handleFirestoreError(error, OperationType.GET, `admins/${firebaseUser.uid}`);
      }
    } finally {
      setIsCheckingAdmin(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      void verifyAdmin(firebaseUser);
    });
    return unsubscribe;
  }, [verifyAdmin]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to complete sign-in.';
      setAuthError(message);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setIsAdmin(false);
    setAdminProfile(null);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    await verifyAdmin(auth.currentUser);
  }, [verifyAdmin]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isCheckingAdmin,
        adminProfile,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
