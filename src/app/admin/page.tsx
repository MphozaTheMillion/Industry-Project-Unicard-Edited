'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  UserX,
  UserCheck,
  Trash2,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useUser, useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, doc, serverTimestamp, Timestamp, getDoc, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteUserDialog } from '@/components/auth/delete-user-dialog';

interface UserData {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'staff' | 'admin' | 'technician';
  status: 'Active' | 'Suspended' | 'Revoked';
  lastSignInTime?: Timestamp;
  isActive?: boolean;
}

export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: currentUserData, isLoading: isCurrentUserDataLoading } = useDoc<{role: string}>(userDocRef);

  const isAdmin = currentUserData?.role === 'admin';

  // Only create the query if the user is logged in and is a confirmed admin
  const usersRef = useMemoFirebase(() => {
    // Wait until we have the current user's data and confirm they are an admin
    if (isCurrentUserDataLoading || !isAdmin) {
      return null;
    }
    return query(collection(firestore, 'users'), orderBy('isActive', 'desc'), orderBy('lastSignInTime', 'desc'));
  }, [firestore, isCurrentUserDataLoading, isAdmin]);

  const { data: users, isLoading: usersLoading } = useCollection<UserData>(usersRef);

  const handleUpdateStatus = (userId: string, status: 'Suspended' | 'Revoked' | 'Active') => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', userId);
    updateDocumentNonBlocking(userDocRef, { status });
  };
  
  const handleDeleteUser = (userToDelete: UserData) => {
    setSelectedUser(userToDelete);
    setIsDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!selectedUser || !firestore) return;

    const profileCollection = selectedUser.role === 'student' ? 'studentProfiles' : 'staffProfiles';
    
    // Check if a profile exists before attempting to delete it.
    try {
        const profileDocRef = doc(firestore, profileCollection, selectedUser.id);
        const profileSnap = await getDoc(profileDocRef);
        if (profileSnap.exists()) {
            deleteDocumentNonBlocking(profileDocRef);
        }
    } catch (e) {
        console.warn(`Could not find or delete profile for user ${selectedUser.id} in ${profileCollection}`);
    }
    
    // Always delete the main user document
    const userDocRef = doc(firestore, 'users', selectedUser.id);
    deleteDocumentNonBlocking(userDocRef);
    
    setIsDialogOpen(false);
    setSelectedUser(null);
  };

  const getStatusBadgeVariant = (status: UserData['status']) => {
    switch (status) {
      case 'Active':
        return 'default';
      case 'Suspended':
        return 'secondary';
      case 'Revoked':
        return 'destructive';
      default:
        return 'outline';
    }
  };
  
  const getStatusBadgeClass = (status: UserData['status']) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500';
      case 'Suspended':
        return 'bg-yellow-500';
      default:
        return '';
    }
  };

  const isLoading = usersLoading || isCurrentUserDataLoading;

  // This is the primary guard. It waits until the current user's data is loaded.
  // If, after loading, the user is NOT an admin, it shows an access denied message.
  // This prevents the `useCollection` from even attempting to run for non-admins.
  if (!isCurrentUserDataLoading && !isAdmin) {
    return (
      <div className="container mx-auto p-4 md:p-8">
        <h1 className="text-3xl font-bold font-headline">Access Denied</h1>
        <p className="text-muted-foreground">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor and manage the Unicard system.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users /> User Management
              </CardTitle>
              <CardDescription>
                Suspend, activate, or revoke Unicard validity for users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                    <TableHead className="text-right">Remove User</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-44" /></TableCell>
                        <TableCell className="text-right">
                           <Skeleton className="h-8 w-24" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    users?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell className='capitalize'>{user.role}</TableCell>
                        <TableCell>
                          {user.isActive ? (
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                <Badge
                                  variant={getStatusBadgeVariant(user.status)}
                                  className={getStatusBadgeClass(user.status)}
                                >
                                  Active
                                </Badge>
                            </div>
                          ) : (
                           <Badge
                              variant={getStatusBadgeVariant(user.status)}
                              className={getStatusBadgeClass(user.status)}
                            >
                              {user.status || 'Unknown'}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="space-x-2">
                          {user.role === 'admin' ? (
                            <>
                              <Button variant="outline" size="sm" disabled>
                                Suspend
                              </Button>
                              <Button variant="destructive" size="sm" disabled>
                                <UserX className="mr-1 h-4 w-4" /> Revoke
                              </Button>
                            </>
                          ) : (
                            <>
                              {user.status === 'Active' ? (
                                <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(user.id, 'Suspended')}>
                                  Suspend
                                </Button>
                              ) : (
                                <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(user.id, 'Active')}>
                                  <UserCheck className="mr-1 h-4 w-4" /> Activate
                                </Button>
                              )}
                              <Button variant="destructive" size="sm" onClick={() => handleUpdateStatus(user.id, 'Revoked')}>
                                <UserX className="mr-1 h-4 w-4" /> Revoke
                              </Button>
                            </>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                           {user.role === 'admin' ? (
                                <Button variant="destructive" size="sm" disabled>
                                    <Trash2 className="mr-1 h-4 w-4" /> Delete
                                </Button>
                           ) : (
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(user)}>
                                    <Trash2 className="mr-1 h-4 w-4" /> Delete
                                </Button>
                           )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
      </div>
      {selectedUser && (
        <DeleteUserDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          onConfirm={confirmDeleteUser}
          userName={selectedUser.fullName}
        />
      )}
    </div>
  );
}
