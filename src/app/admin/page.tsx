'use client';

import React, { useState, useMemo } from 'react';
import { useUser, useDoc, useMemoFirebase, useCollection, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, getFirestore, Timestamp } from 'firebase/firestore';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, UserX, ShieldOff, ShieldCheck } from 'lucide-react';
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

type UserData = {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'staff' | 'admin' | 'technician';
  status: 'Active' | 'Suspended' | 'Revoked';
  lastSignInTime?: Timestamp;
};

type ActionType = 'suspend' | 'revoke' | 'activate';

export default function AdminDashboardPage() {
  const { user: authUser, isUserLoading } = useUser();
  const firestore = getFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  // Step 1: Get the current user's data to verify their role
  const currentUserDocRef = useMemoFirebase(
    () => (authUser ? doc(firestore, 'users', authUser.uid) : null),
    [firestore, authUser]
  );
  const { data: currentUserData, isLoading: isCurrentUserLoading } = useDoc(currentUserDocRef);

  const isAdmin = currentUserData?.role === 'admin';

  // Step 2: Fetch all users ONLY if the current user is an admin
  const usersCollectionRef = useMemoFirebase(
    () => (isAdmin ? collection(firestore, 'users') : null),
    [firestore, isAdmin]
  );
  const { data: users, isLoading: areUsersLoading } = useCollection<UserData>(usersCollectionRef);

  const handleActionClick = (user: UserData, action: ActionType) => {
    setSelectedUser(user);
    setActionType(action);
    setDialogOpen(true);
  };

  const handleConfirmAction = () => {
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

    setDialogOpen(false);
    setSelectedUser(null);
    setActionType(null);
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('');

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
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                      {user.lastSignInTime
                        ? formatDistanceToNow(user.lastSignInTime.toDate(), { addSuffix: true })
                        : 'Never'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           {user.status !== 'Active' && (
                            <DropdownMenuItem onClick={() => handleActionClick(user, 'activate')}>
                              <ShieldCheck className="mr-2 h-4 w-4" />
                              Activate
                            </DropdownMenuItem>
                          )}
                          {user.status === 'Active' && (
                            <DropdownMenuItem onClick={() => handleActionClick(user, 'suspend')}>
                              <ShieldOff className="mr-2 h-4 w-4" />
                              Suspend
                            </DropdownMenuItem>
                          )}
                          {user.status !== 'Revoked' && (
                             <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleActionClick(user, 'revoke')}
                            >
                              <UserX className="mr-2 h-4 w-4" />
                              Revoke
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
              onClick={handleConfirmAction}
              className={cn(actionType !== 'activate' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90')}
            >
              Confirm {actionType ? actionType.charAt(0).toUpperCase() + actionType.slice(1) : ''}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
