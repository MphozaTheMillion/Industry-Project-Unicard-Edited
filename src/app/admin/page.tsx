
'use client';

import React from 'react';
import {
  Activity,
  ShieldCheck,
  Users,
  BarChart,
  Database,
  UserX,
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

const users = [
  {
    name: 'Jane Doe',
    role: 'Student',
    status: 'Active',
    cardId: 'STU-12345',
  },
  {
    name: 'John Smith',
    role: 'Staff',
    status: 'Suspended',
    cardId: 'STA-67890',
  },
];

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
                Suspend or revoke Unicard validity for users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.cardId}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.status === 'Active' ? 'default' : 'destructive'
                          }
                          className={user.status === 'Active' ? 'bg-green-500' : ''}
                        >
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm">
                          Suspend
                        </Button>
                        <Button variant="destructive" size="sm">
                          <UserX className="mr-1 h-4 w-4" /> Revoke
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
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
