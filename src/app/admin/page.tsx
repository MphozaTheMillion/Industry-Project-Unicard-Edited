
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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis } from 'recharts';
import { useUser, useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { formatDistanceToNowStrict } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const auditLogs = [
  {
    action: 'Access Granted',
    user: 'student@tut4life.ac.za',
    time: '2 mins ago',
    status: 'Success',
  },
  {
    action: 'Access Denied',
    user: 'staff@outlook.com',
    time: '5 mins ago',
    status: 'Failed',
  },
  {
    action: 'Data Modification',
    user: 'admin@outlook.com',
    time: '10 mins ago',
    status: 'Success',
  },
];

interface UserData {
  id: string;
  fullName: string;
  email: string;
  role: string;
  campusName: string;
  status: 'Active' | 'Suspended' | 'Revoked';
  lastSignInTime?: Timestamp;
  isActive?: boolean;
}


const chartData = [
  { month: 'January', total: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'February', total: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'March', total: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'April', total: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'May', total: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'June', total: Math.floor(Math.random() * 5000) + 1000 },
];

const chartConfig = {
  total: {
    label: 'Total',
    color: 'hsl(var(--primary))',
  },
};

export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [now, setNow] = useState(new Date());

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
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
                    <TableHead>Campus</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell className="text-right space-x-2">
                           <Skeleton className="h-8 w-20 inline-block" />
                           <Skeleton className="h-8 w-20 inline-block" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    users?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell className='capitalize'>{user.role}</TableCell>
                        <TableCell>{user.campusName}</TableCell>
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
                        <TableCell className="text-right space-x-2">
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
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart /> Reporting
              </CardTitle>
              <CardDescription>
                Usage statistics and access attempts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <RechartsBarChart accessibilityLayer data={chartData}>
                   <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                   <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                </RechartsBarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity /> Audit Trails
              </CardTitle>
              <CardDescription>
                Live feed of system activity.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.map((log, index) => (
                  <div key={index} className="flex items-center">
                    <div className="flex-1">
                      <p className="font-medium">{log.action}</p>
                      <p className="text-sm text-muted-foreground">
                        {log.user}
                      </p>
                    </div>
                    <div className="text-right">
                       <Badge variant={log.status === 'Success' ? 'default' : 'destructive' } className={log.status === 'Success' ? 'bg-green-500' : ''}>{log.status}</Badge>
                      <p className="text-xs text-muted-foreground">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck /> Security & Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full">
                Enforce Security Policies
              </Button>
              <Button variant="outline" className="w-full">
                <Database className="mr-2 h-4 w-4" />
                Backup & Recovery
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
