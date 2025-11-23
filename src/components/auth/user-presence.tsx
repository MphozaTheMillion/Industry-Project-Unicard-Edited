'use client';

import { useEffect, useState, useRef } from 'react';
import { useUser } from '@/firebase';
import { doc, serverTimestamp, getFirestore } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOffline, onDisconnect } from 'firebase/database';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { getAuth } from 'firebase/auth';

export function UserPresence() {
  const { user, isUserLoading } = useUser();
  const [isMounted, setIsMounted] = useState(false);
  const previousUserRef = useRef(user);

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
      // Only update status if the current user is the one this effect was set up for.
      if (auth.currentUser && auth.currentUser.uid === uid) {
        updateDocumentNonBlocking(userStatusFirestoreRef, isOfflineForFirestore);
      }
    };
    
    // Store the current user in a ref to use in the cleanup function
    previousUserRef.current = user;

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      unsubscribeOnValue();
      window.removeEventListener('beforeunload', handleBefor.eUnload);
      
      const previousUser = previousUserRef.current;
      // When cleaning up, check if we are still the same user.
      // This prevents a newly logged-in user from trying to update the status of the previously logged-out user.
      if (auth.currentUser && previousUser && auth.currentUser.uid === previousUser.uid) {
        const userDocToUpdate = doc(firestore, 'users', previousUser.uid);
        updateDocumentNonBlocking(userDocToUpdate, isOfflineForFirestore);
      }
      goOffline(db);
    };
  }, [isMounted, user, isUserLoading]);

  return null;
}
