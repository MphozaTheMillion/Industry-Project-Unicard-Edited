'use client';

import { CardContent } from '@/components/ui/card';
import { StudentRegisterForm } from './student-register-form';
import { StaffRegisterForm } from './staff-register-form';
import { AdminRegisterForm } from './admin-register-form';
import { TechnicianRegisterForm } from './technician-register-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { FormLabel } from '../ui/form';

type Role = 'student' | 'staff' | 'admin' | 'technician';

export function RegisterForm() {
  const [role, setRole] = useState<Role>('student');

  return (
    <CardContent>
      <div className="space-y-4">
        <div className='px-1'>
            <FormLabel>I am a...</FormLabel>
            <RadioGroup
                value={role}
                onValueChange={(value: Role) => setRole(value)}
                className="grid grid-cols-2 gap-4 mt-2"
            >
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="student" id="student" />
                    <Label htmlFor="student">Student</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="staff" id="staff" />
                    <Label htmlFor="staff">Campus Staff</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="admin" id="admin" />
                    <Label htmlFor="admin">Administrator</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="technician" id="technician" />
                    <Label htmlFor="technician">Technician</Label>
                </div>
            </RadioGroup>
        </div>

        {role === 'student' && <StudentRegisterForm />}
        {role === 'staff' && <StaffRegisterForm />}
        {role === 'admin' && <AdminRegisterForm />}
        {role === 'technician' && <TechnicianRegisterForm />}
      </div>
    </CardContent>
  );
}
