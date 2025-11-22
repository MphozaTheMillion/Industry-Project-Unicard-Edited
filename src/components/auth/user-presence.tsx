'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function UserPresence() {
  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || !user || !firestore || !auth) {
      return;
    }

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
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        return;
      }

      onDisconnect(userStatusDatabaseRef)
        .set({ state: 'offline', last_changed: serverTimestamp() })
        .then(() => {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore);
          ref(db, `/status/${uid}`).set({
            state: 'online',
            last_changed: serverTimestamp(),
          });
        });
    });

    const handleBeforeUnload = () => {
      if (auth.currentUser) {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        goOffline(db);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      unsubscribeOnValue();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (auth.currentUser) {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
      }
      goOffline(db);
    };
  }, [isMounted, user, firestore, auth]);

  return null;
}
