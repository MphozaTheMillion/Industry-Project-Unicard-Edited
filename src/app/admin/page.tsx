'use client';

import React, { useState, useMemo } from 'react';
import { useUser, useDoc, useMemoFirebase, useCollection, updateDocumentNonBlocking, useFirestore } from '@/firebase';
import { doc, collection, deleteDoc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserX, ShieldOff, ShieldCheck, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatDistanceToNow } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { DeleteUserDialog } from '@/components/auth/delete-user-dialog';

type UserData = {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'staff' | 'admin' | 'technician';
  status: 'Active' | 'Suspended' | 'Revoked';
  campusName: string;
  lastSignInTime?: { toDate: () => Date };
};

type ActionType = 'suspend' | 'revoke' | 'activate';

export default function AdminDashboardPage() {
  const { user: authUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const currentUserDocRef = useMemoFirebase(
    () => (authUser ? doc(firestore, 'users', authUser.uid) : null),
    [firestore, authUser]
  );
  const { data: currentUserData, isLoading: isCurrentUserLoading } = useDoc(currentUserDocRef);

  const isAdmin = currentUserData?.role === 'admin';

  const usersCollectionRef = useMemoFirebase(
    () => (isAdmin ? collection(firestore, 'users') : null),
    [firestore, isAdmin]
  );
  const { data: users, isLoading: areUsersLoading } = useCollection<UserData>(usersCollectionRef);

  const handleStatusActionClick = (user: UserData, action: ActionType) => {
    setSelectedUser(user);
    setActionType(action);
    setStatusDialogOpen(true);
  };

  const handleDeleteClick = (user: UserData) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const handleConfirmStatusAction = () => {
    if (!selectedUser || !actionType) return;

    const newStatus = {
      suspend: 'Suspended',
      revoke: 'Revoked',
      activate: 'Active',
    }[actionType];

    const userDocRef = doc(firestore, 'users', selectedUser.id);
    updateDocumentNonBlocking(userDocRef, { status: newStatus });

    toast({
      title: 'Success!',
      description: `${selectedUser.fullName}'s status has been updated to ${newStatus}.`,
    });

    setStatusDialogOpen(false);
    setSelectedUser(null);
    setActionType(null);
  };
  
  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    
    try {
        // Delete user document
        await deleteDoc(doc(firestore, 'users', selectedUser.id));

        // Delete profile document
        const profileCollection = selectedUser.role === 'student' ? 'studentProfiles' : 'staffProfiles';
        const profileDocRef = doc(firestore, profileCollection, selectedUser.id);
        const profileDoc = await getDoc(profileDocRef);
        if (profileDoc.exists()) {
            await deleteDoc(profileDocRef);
        }

        toast({
            title: 'User Deleted',
            description: `${selectedUser.fullName} has been removed from the system.`,
        });

    } catch (error) {
        console.error("Error deleting user:", error);
        toast({
            variant: "destructive",
            title: 'Deletion Failed',
            description: 'Could not remove the user. Please try again.',
        });
    }

    setDeleteDialogOpen(false);
    setSelectedUser(null);
  };

  const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

  const isLoading = isUserLoading || isCurrentUserLoading || (isAdmin && areUsersLoading);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-2">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-8 w-24 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>You do not have permission to view this page.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Administrator Dashboard</h1>
        <p className="text-muted-foreground">Manage users and system settings.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>View, suspend, or revoke user accounts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="text-center">Suspend/Activate</TableHead>
                <TableHead className="text-center">Revoke</TableHead>
                <TableHead className="text-center">Remove</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users && users.length > 0 ? (
                users.map(user => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.fullName}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{user.role}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.status === 'Active'
                            ? 'default'
                            : user.status === 'Suspended'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className={cn({
                          'bg-green-500 hover:bg-green-600': user.status === 'Active',
                          'bg-yellow-500 hover:bg-yellow-600 text-secondary-foreground': user.status === 'Suspended',
                        })}
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p className="font-medium">{user.campusName}</p>
                        <p className="text-muted-foreground">
                          Last login:{' '}
                          {user.lastSignInTime
                            ? formatDistanceToNow(user.lastSignInTime.toDate(), { addSuffix: true })
                            : 'Never'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {user.status !== 'Active' && user.status !== 'Revoked' ? (
                        <Button variant="outline" size="sm" onClick={() => handleStatusActionClick(user, 'activate')} disabled={user.id === authUser?.uid}>
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Activate
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => handleStatusActionClick(user, 'suspend')} disabled={user.id === authUser?.uid}>
                          <ShieldOff className="mr-2 h-4 w-4" />
                          Suspend
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                       <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleStatusActionClick(user, 'revoke')}
                        disabled={user.id === authUser?.uid || user.status === 'Revoked'}
                      >
                        <UserX className="mr-2 h-4 w-4" />
                        Revoke
                      </Button>
                    </TableCell>
                     <TableCell className="text-center">
                         <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteClick(user)}
                            disabled={user.id === authUser?.uid}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Remove
                          </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will {actionType} the account for{' '}
              <span className="font-bold">{selectedUser?.fullName}</span>. They{' '}
              {actionType === 'revoke' ? 'will permanently lose access.' : 'may be unable to use the service temporarily.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmStatusAction}
              className={cn(actionType !== 'activate' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90')}
            >
              Confirm {actionType ? actionType.charAt(0).toUpperCase() + actionType.slice(1) : ''}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DeleteUserDialog 
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        userName={selectedUser?.fullName || ''}
      />
    </div>
  );
}
