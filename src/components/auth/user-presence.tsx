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

    // Realtime Database state for being offline
    const isOfflineForDatabase = {
      state: 'offline',
      last_changed: serverTimestamp(),
    };
    
    // Realtime Database state for being online
    const isOnlineForDatabase = {
      state: 'online',
      last_changed: serverTimestamp(),
    };


    const connectedRef = ref(db, '.info/connected');
    const unsubscribe = onValue(connectedRef, (snapshot) => {
      if (snapshot.val() === false) {
        // If the user is not connected to the Realtime Database, they are offline.
        // This is handled by onDisconnect, so we can often leave this empty or
        // use it for more immediate, client-side UI changes.
        // The onDisconnect handler is more reliable for database writes.
        return;
      }
      
      // When the user's client disconnects from the Realtime Database (e.g., closes browser tab)
      // set their status to offline in BOTH databases.
      onDisconnect(userStatusDatabaseRef).set(isOfflineForDatabase).then(() => {
        // Also set the Firestore document to offline on disconnect
        const userDocOnDisconnect = doc(firestore, `/users/${uid}`);
        onDisconnect(userDocOnDisconnect).update(isOfflineForFirestore);
        
        // Now that the disconnect handlers are set up, set the user's status to online.
        updateDocumentNonBlocking(userStatusFirestoreRef, isOnlineForFirestore);
        goOnline(db);
        ref(db, `/status/${user.uid}`).set(isOnlineForDatabase);
      });
    });

    return () => {
        unsubscribe(); // Detach the listener

        // When the component unmounts (e.g., user logs out),
        // we check if there's still a user before trying to update.
        // This prevents an error on logout.
        if (auth.currentUser) {
          updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
        }
        goOffline(db);
    }

  }, [user, firestore, auth]);

  return null;
}
