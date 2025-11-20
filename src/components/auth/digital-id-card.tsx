'use client';

import React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StudentCardIcon } from '@/components/icons/student-card-icon';

interface ProfileData {
    id: string;
    userId: string;
    photoUrl: string;
    surname?: string;
    initials?: string;
    studentNumber?: string;
    courseCode?: string;
    campusName?: string;
    staffId?: string;
    department?: string;
    title?: string;
}

interface UserData {
    fullName: string;
    email: string;
    role: string;
}

interface DigitalIdCardProps {
    profile: ProfileData;
    user: UserData;
}

const getFirstNameInitial = (fullName: string) => {
    if (!fullName) return '';
    return fullName.charAt(0);
};


export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({ profile, user }) => {
    const isStudent = user.role === 'student';

    const displayName = `${getFirstNameInitial(user.fullName)}. ${profile.surname}`;

    return (
        <Card className="w-full max-w-md overflow-hidden shadow-2xl bg-gradient-to-br from-primary/5 via-background to-background border-primary/20">
            <CardHeader className="p-4 bg-primary/10 flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                    <StudentCardIcon className="w-8 h-8 text-primary" />
                    <CardTitle className="font-headline text-xl text-primary-foreground/90">
                        Unicard
                    </CardTitle>
                </div>
                {profile.photoUrl && (
                     <Image
                        src={profile.photoUrl}
                        alt="User Photo"
                        width={80}
                        height={80}
                        className="rounded-md border-2 border-white object-cover aspect-square"
                        data-ai-hint="person portrait"
                    />
                )}
            </CardHeader>
            <CardContent className="p-6 space-y-4">
                <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                    <p className="text-2xl font-bold font-headline">{displayName}</p>
                </div>

                <div className="border-t border-border pt-4 grid grid-cols-2 gap-4">
                     <div>
                        <p className="text-sm font-medium text-muted-foreground">Role</p>
                        <p className="font-semibold capitalize">{user.role}</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-muted-foreground">{isStudent ? 'Student Number' : 'Staff ID'}</p>
                        <p className="font-semibold">{isStudent ? profile.studentNumber : profile.staffId}</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-muted-foreground">{isStudent ? 'Course Code' : 'Department'}</p>
                        <p className="font-semibold">{isStudent ? profile.courseCode : profile.department}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Campus</p>
                        <p className="font-semibold">{profile.campusName}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
