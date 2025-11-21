'use client';

import React from 'react';
import {
  ShieldCheck,
  Server,
  Network,
  CloudCog,
  AlertTriangle,
  FileCheck2,
  HardDrive,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function TechnicianDashboardPage() {
  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Technician Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor system health, deployments, and security diagnostics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* System Health Monitoring */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server /> System Health Monitoring
            </CardTitle>
            <CardDescription>
              Live status of core digital services.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-green-500" />
                <span className="font-semibold">Firebase Auth Service</span>
              </div>
              <Badge className="bg-green-500 text-primary-foreground">Operational</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <HardDrive className="text-green-500" />
                <span className="font-semibold">Firestore Database</span>
              </div>
              <Badge className="bg-green-500 text-primary-foreground">Operational</Badge>
            </div>
             <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-yellow-500" />
                <span className="font-semibold">Image Validation AI</span>
              </div>
              <Badge variant="secondary" className="bg-yellow-500 text-secondary-foreground">Degraded Performance</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Security and Diagnostics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle /> Security & Diagnostics
            </CardTitle>
            <CardDescription>
              Perform checks for potential breaches or functional errors.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
                <p className="font-medium">Recent Failed Logins</p>
                <div className="p-3 border rounded-lg text-sm text-muted-foreground">
                    <p>No anomalous login activity detected in the last 24 hours.</p>
                </div>
            </div>
            <Button className="w-full">
              <ShieldCheck className="mr-2" /> Run Full Diagnostic Scan
            </Button>
          </CardContent>
        </Card>

        {/* Access Infrastructure Oversight */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network /> Access Infrastructure
            </CardTitle>
            <CardDescription>
              Manage and troubleshoot UniCard integration points.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between">
                <p className="font-semibold">Campus Turnstiles</p>
                 <Badge className="bg-green-500 text-primary-foreground">All Systems Online</Badge>
             </div>
             <div className="flex items-center justify-between">
                <p className="font-semibold">Library Check-in</p>
                 <Badge className="bg-green-500 text-primary-foreground">All Systems Online</Badge>
             </div>
             <div className="flex items-center justify-between">
                <p className="font-semibold">Cafeteria Payments</p>
                <Badge variant="destructive">Service Outage</Badge>
             </div>
            <Button variant="outline">View Network Map</Button>
          </CardContent>
        </Card>

        {/* Code and Deployment Verification */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CloudCog /> Code & Deployment
            </CardTitle>
            <CardDescription>
              Verify new updates and rollbacks for system integrity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                    <p className="font-semibold">Latest Deployment</p>
                    <p className="text-sm text-muted-foreground">Build #202408.15 - Stable</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-600">
                    <FileCheck2/>
                    <span>Verified</span>
                </div>
             </div>
            <div className="flex gap-2">
                <Button className="w-full">Deploy Latest Build</Button>
                <Button variant="destructive" className="w-full">Initiate Rollback</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
