'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOnline, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function UserPresence() {
  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth(); // Get auth instance

  useEffect(() => {
    // Only run this logic on the client-side
    if (typeof window === 'undefined' || !user || !firestore || !auth) {
        return;
    }

    // This is the Realtime Database - initialize inside useEffect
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
        // If not connected, set offline status in Firestore.
        // This is a fallback, but onDisconnect is more reliable for abrupt closures.
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        return;
      }
      
      // When connection is established, set up the onDisconnect hook.
      // This will execute when the client's connection to Realtime Database is lost.
      onDisconnect(userStatusDatabaseRef).set({ state: 'offline', last_changed: serverTimestamp() }).then(() => {
        // This part runs after the onDisconnect is set up. Now, set the user's status to online.
        updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore);
        ref(db, `/status/${user.uid}`).set({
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

    // Cleanup function for when the component unmounts or dependencies change.
    return () => {
        unsubscribe(); // Detach the onValue listener for connection state.
        window.removeEventListener('beforeunload', handleBeforeUnload);

        // Try to set user offline on cleanup.
        // This is important for SPA navigations where the component unmounts (e.g., logout).
        if (auth.currentUser) {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        }
        // Tell Realtime Database to go offline. This will trigger onDisconnect for other clients.
        goOffline(db);
    }

  }, [user, firestore, auth]);

  return null;
}
