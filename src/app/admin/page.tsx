'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  ShieldCheck,
  Users,
  BarChart,
  Database,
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
import { useUser, useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc, serverTimestamp, Timestamp, getDoc } from 'firebase/firestore';
import { formatDistanceToNowStrict } from 'date-fns';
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
  const { user, isUserLoading } = useUser();
  const [now, setNow] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);


  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000 * 60); // Update every minute
    return () => clearInterval(timer);
  }, []);

  // Only create the query if the user is logged in (to satisfy isAdmin() rule)
  const usersRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users');
  }, [firestore, user]);

  // Pass the potentially null ref to the hook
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

    // Determine the profile collection based on the user's role
    const profileCollection = selectedUser.role === 'student' ? 'studentProfiles' : 'staffProfiles';
    const profileDocRef = doc(firestore, profileCollection, selectedUser.id);
    const userDocRef = doc(firestore, 'users', selectedUser.id);

    // Check if the profile exists before trying to delete it
    const profileSnap = await getDoc(profileDocRef);
    if (profileSnap.exists()) {
        deleteDocumentNonBlocking(profileDocRef);
    }
    
    // Delete the main user document
    deleteDocumentNonBlocking(userDocRef);
    
    // Note: This does not delete the user from Firebase Authentication, only Firestore.
    // A backend function would be required for full user deletion.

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

  const isLoading = isUserLoading || usersLoading;

  const formatLastLogin = (lastSignInTime?: Timestamp) => {
    if (!lastSignInTime) return 'Never';
    return formatDistanceToNowStrict(lastSignInTime.toDate(), { addSuffix: true });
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
                    <TableHead>Last Login</TableHead>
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
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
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
                           <Badge
                              variant={getStatusBadgeVariant(user.status)}
                              className={getStatusBadgeClass(user.status)}
                            >
                              {user.status || 'Unknown'}
                            </Badge>
                        </TableCell>
                         <TableCell>
                          {user.isActive ? (
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                <div>
                                  <p className="font-semibold">Active Now</p>
                                  <p className="text-xs text-muted-foreground">{formatLastLogin(user.lastSignInTime)}</p>
                                </div>
                            </div>
                          ) : (
                            formatLastLogin(user.lastSignInTime)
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
