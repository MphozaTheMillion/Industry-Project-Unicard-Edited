'use client';

import { CardContent } from '@/components/ui/card';
import { StudentRegisterForm } from './student-register-form';
import { StaffRegisterForm } from './staff-register-form';
import { AdminRegisterForm } from './admin-register-form';
import { TechnicianRegisterForm } from './technician-register-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { Form, FormControl, FormField, FormItem, FormLabel } from '../ui/form';
import { useForm } from 'react-hook-form';
import { ScrollArea } from '../ui/scroll-area';

type Role = 'student' | 'staff' | 'admin' | 'technician';

export function RegisterForm() {
  const [role, setRole] = useState<Role>('student');

  const form = useForm<{ role: Role }>({
    defaultValues: {
      role: 'student',
    },
  });

  const handleRoleChange = (value: Role) => {
    setRole(value);
    form.setValue('role', value);
  };
  
  return (
    <CardContent>
      <div className="space-y-4">
        <Form {...form}>
            <form>
                <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                    <FormItem className="space-y-3 px-1">
                    <FormLabel>I am a...</FormLabel>
                    <FormControl>
                        <RadioGroup
                        onValueChange={handleRoleChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4 mt-2"
                        >
                        <FormItem className="flex items-center space-x-2">
                            <FormControl>
                            <RadioGroupItem value="student" id="student" />
                            </FormControl>
                            <Label htmlFor="student">Student</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                             <FormControl>
                            <RadioGroupItem value="staff" id="staff" />
                            </FormControl>
                            <Label htmlFor="staff">Campus Staff</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                             <FormControl>
                            <RadioGroupItem value="admin" id="admin" />
                             </FormControl>
                            <Label htmlFor="admin">Administrator</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                             <FormControl>
                            <RadioGroupItem value="technician" id="technician" />
                            </FormControl>
                            <Label htmlFor="technician">Technician</Label>
                        </FormItem>
                        </RadioGroup>
                    </FormControl>
                    </FormItem>
                )}
                />
            </form>
        </Form>
        <ScrollArea className="h-[60vh] pr-4">
            {role === 'student' && <StudentRegisterForm />}
            {role === 'staff' && <StaffRegisterForm />}
            {role === 'admin' && <AdminRegisterForm />}
            {role === 'technician' && <TechnicianRegisterForm />}
        </ScrollArea>
      </div>
    </CardContent>
  );
}
