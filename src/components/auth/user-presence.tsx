'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOnline, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function UserPresence() {
  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth(); // Get auth instance

  useEffect(() => {
    // Only run this logic on the client-side
    if (typeof window === 'undefined') {
        return;
    }

    if (!user || !firestore) {
      return;
    }

    // This is the Realtime Database
    const db = getDatabase();
    const uid = user.uid;

    // This is the reference to the user's presence in the Realtime Database
    const userStatusDatabaseRef = ref(db, `/status/${uid}`);
    
    // This is the reference to the user's document in Firestore
    const userStatusFirestoreRef = doc(firestore, `/users/${uid}`);

    // Firestore state for being offline
    const isOfflineForFirestore = {
        isActive: false,
        lastSignInTime: serverTimestamp() // Use server timestamp for accuracy
    };
    
    // Firestore state for being online
    const isOnlineForFirestore = {
        isActive: true
    };

    const connectedRef = ref(db, '.info/connected');
    const unsubscribe = onValue(connectedRef, (snapshot) => {
      if (snapshot.val() === false) {
        return;
      }
      
      onDisconnect(userStatusDatabaseRef).set({ state: 'offline', last_changed: serverTimestamp() }).then(() => {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore);
        ref(db, `/status/${user.uid}`).set({
          state: 'online',
          last_changed: serverTimestamp(),
        });
      });
    });

    // When the component unmounts (e.g., user logs out),
    // we check if there's still a user before trying to update.
    // This prevents an error on logout.
    const handleBeforeUnload = () => {
        if (auth.currentUser) {
            updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
            goOffline(db);
        }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
        unsubscribe(); // Detach the listener
        window.removeEventListener('beforeunload', handleBeforeUnload);

        if (auth.currentUser) {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        }
        goOffline(db);
    }

  }, [user, firestore, auth]);

  return null;
}
