'use client';

import { useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOnline, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function UserPresence() {
  const { user } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    if (!user) {
      return;
    }

    const db = getDatabase();
    const uid = user.uid;

    const userStatusDatabaseRef = ref(db, `/status/${uid}`);
    const userStatusFirestoreRef = doc(firestore, `/users/${uid}`);

    const isOfflineForDatabase = {
      state: 'offline',
      last_changed: serverTimestamp(),
    };

    const isOnlineForDatabase = {
      state: 'online',
      last_changed: serverTimestamp(),
    };
    
    const isOfflineForFirestore = {
        isActive: false,
        lastSignInTime: serverTimestamp()
    }
    
    const isOnlineForFirestore = {
        isActive: true
    }

    const connectedRef = ref(db, '.info/connected');
    onValue(connectedRef, (snapshot) => {
      if (snapshot.val() === false) {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        return;
      }

      onDisconnect(userStatusDatabaseRef)
        .set(isOfflineForDatabase)
        .then(() => {
          goOnline(db);
          onDisconnect(userStatusFirestoreRef).update(isOfflineForFirestore);
          updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore)
        });
    });

  }, [user, firestore]);

  return null;
}
