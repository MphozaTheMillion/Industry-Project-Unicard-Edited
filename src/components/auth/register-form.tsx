import { CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StudentRegisterForm } from './student-register-form';
import { StaffRegisterForm } from './staff-register-form';
import { GraduationCap, Briefcase, UserCog, Wrench } from 'lucide-react';
import { AdminRegisterForm } from './admin-register-form';
import { TechnicianRegisterForm } from './technician-register-form';

export function RegisterForm() {
  return (
    <CardContent>
      <Tabs defaultValue="student" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="student">
            <GraduationCap className="mr-2 h-4 w-4"/> Student
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Briefcase className="mr-2 h-4 w-4"/> Staff
          </TabsTrigger>
          <TabsTrigger value="admin">
            <UserCog className="mr-2 h-4 w-4"/> Admin
          </TabsTrigger>
          <TabsTrigger value="technician">
            <Wrench className="mr-2 h-4 w-4"/> Technician
          </TabsTrigger>
        </TabsList>
        <TabsContent value="student">
            <StudentRegisterForm />
        </TabsContent>
        <TabsContent value="staff">
            <StaffRegisterForm />
        </TabsContent>
        <TabsContent value="admin">
            <AdminRegisterForm />
        </TabsContent>
        <TabsContent value="technician">
            <TechnicianRegisterForm />
        </TabsContent>
      </Tabs>
    </CardContent>
  );
}
