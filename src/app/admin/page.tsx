'use client';

import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import {
  Card,
  CardContent,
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
import {
  useUser,
  useCollection,
  useFirestore,
  useMemoFirebase,
  deleteDocumentNonBlocking,
  useDoc,
} from '@/firebase';
import {
  collection,
  doc,
  Timestamp,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteUserDialog } from '@/components/auth/delete-user-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow as formatDistance, isValid } from 'date-fns';

interface UserData {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'staff' | 'admin' | 'technician';
  campusName: string;
  lastSignInTime?: Timestamp;
}

interface StudentProfile {
  studentNumber?: string;
  courseCode?: string;
}

interface StaffProfile {
  staffId?: string;
}

type ProfileData = StudentProfile | StaffProfile;

type CombinedUser = UserData & {
  profile: ProfileData | null;
};

// Helper to format time distance
function formatDistanceToNow(date: Date | undefined): string {
  if (!date || !isValid(date)) {
    return 'never';
  }
  return formatDistance(date, { addSuffix: true });
}

function getInitials(name: string | undefined) {
    if (!name) return '';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
}


export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [combinedUsers, setCombinedUsers] = useState<CombinedUser[]>([]);
  
  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: currentUserData, isLoading: isCurrentUserDataLoading } =
    useDoc<{ role: string }>(userDocRef);

  const isAdmin = currentUserData?.role === 'admin';

  const usersRef = useMemoFirebase(() => {
    if (isCurrentUserDataLoading || !isAdmin) {
      return null;
    }
    return collection(firestore, 'users');
  }, [firestore, isCurrentUserDataLoading, isAdmin]);

  const { data: users, isLoading: usersLoading } = useCollection<UserData>(usersRef);

  useEffect(() => {
    if (users && firestore) {
      const fetchProfiles = async () => {
        const studentIds = users.filter(u => u.role === 'student').map(u => u.id);
        const staffIds = users.filter(u => ['staff', 'admin', 'technician'].includes(u.role)).map(u => u.id);
        
        const profiles: Record<string, ProfileData> = {};

        if (studentIds.length > 0) {
            const studentProfilesQuery = query(collection(firestore, 'studentProfiles'), where('userId', 'in', studentIds));
            const studentSnaps = await getDocs(studentProfilesQuery);
            studentSnaps.forEach(snap => {
                profiles[snap.data().userId] = snap.data();
            });
        }

        if (staffIds.length > 0) {
            const staffProfilesQuery = query(collection(firestore, 'staffProfiles'), where('userId', 'in', staffIds));
            const staffSnaps = await getDocs(staffProfilesQuery);
            staffSnaps.forEach(snap => {
                profiles[snap.data().userId] = snap.data();
            });
        }
        
        const combined = users
            .map(u => ({
                ...u,
                profile: profiles[u.id] || null
            }))
            .sort((a, b) => {
                const timeA = a.lastSignInTime?.toDate()?.getTime() || 0;
                const timeB = b.lastSignInTime?.toDate()?.getTime() || 0;
                return timeB - timeA;
            });
            
        setCombinedUsers(combined);
      };

      fetchProfiles();
    }
  }, [users, firestore]);

  const handleDeleteUser = (userToDelete: UserData) => {
    setSelectedUser(userToDelete);
    setIsDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!selectedUser || !firestore) return;

    const profileCollection =
      selectedUser.role === 'student'
        ? 'studentProfiles'
        : 'staffProfiles';
    
    // There might not be a separate profile doc if registration failed midway
    const profileDocRef = doc(firestore, profileCollection, selectedUser.id);
    deleteDocumentNonBlocking(profileDocRef);
    
    const userDocRef = doc(firestore, 'users', selectedUser.id);
    deleteDocumentNonBlocking(userDocRef);

    setIsDialogOpen(false);
    setSelectedUser(null);
  };

  const getRoleBadgeVariant = (role: UserData['role']) => {
    switch (role) {
      case 'admin':
        return 'bg-green-500';
      case 'student':
        return 'bg-green-500';
      case 'technician':
        return 'bg-green-500';
      case 'staff':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const isLoading = usersLoading || isCurrentUserDataLoading || (users && combinedUsers.length !== users.length);
  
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
        <h1 className="text-3xl font-bold font-headline">Administrator Dashboard</h1>
        <p className="text-muted-foreground">
          View and manage all registered users.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[25%]">User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Campus</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : (
                combinedUsers?.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarFallback>{getInitials(u.fullName)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div>{u.fullName}</div>
                                <div className="text-xs text-muted-foreground">{getInitials(u.fullName)}</div>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getRoleBadgeVariant(u.role)} text-white`}>{u.role}</Badge>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.campusName}</TableCell>
                    <TableCell>
                      {u.role === 'student'
                        ? `Student No: ${(u.profile as StudentProfile)?.studentNumber || 'N/A'} / Course: ${(u.profile as StudentProfile)?.courseCode || 'N/A'}`
                        : `Work Code: ${(u.profile as StaffProfile)?.staffId || 'N/A'}`}
                    </TableCell>
                    <TableCell>
                      {formatDistanceToNow(u.lastSignInTime?.toDate())}
                    </TableCell>
                    <TableCell className="text-right">
                       {user?.uid !== u.id && (
                        <Button variant="destructive" size="icon" onClick={() => handleDeleteUser(u)}>
                            <Trash2 className="h-4 w-4" />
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
