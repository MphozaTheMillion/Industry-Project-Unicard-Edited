'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { User } from 'firebase/auth';

export function UserPresence() {
  const { user, isUserLoading } = useUser();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || isUserLoading || !user) {
      return;
    }

    const firestore = getFirestore();
    const auth = getAuth();
    const db = getDatabase();
    
    const uid = user.uid;
    const userStatusDatabaseRef = ref(db, `/status/${uid}`);
    const userStatusFirestoreRef = doc(firestore, `/users/${uid}`);

    const isOfflineForFirestore = {
      isActive: false,
      lastSignInTime: serverTimestamp(),
    };

    const isOnlineForFirestore = {
      isActive: true,
    };

    const connectedRef = ref(db, '.info/connected');

    const unsubscribeOnValue = onValue(connectedRef, (snapshot) => {
      if (snapshot.val() === false) {
        return;
      }

      onDisconnect(userStatusDatabaseRef)
        .set({ state: 'offline' })
        .then(() => {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore);
          ref(db, `/status/${uid}`).set({
            state: 'online',
          });
        });
    });

    const handleBeforeUnload = () => {
      if (auth.currentUser && auth.currentUser.uid === uid) {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      unsubscribeOnValue();
      window.removeEventListener('beforeunload', handleBeforeUnload);

      if (auth.currentUser && auth.currentUser.uid === uid) {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
      }
      goOffline(db);
    };
  }, [isMounted, user, isUserLoading]);

  return null;
}
