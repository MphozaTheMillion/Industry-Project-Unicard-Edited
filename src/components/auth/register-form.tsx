import { CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StudentRegisterForm } from './student-register-form';
import { StaffRegisterForm } from './staff-register-form';
import { GraduationCap, Briefcase } from 'lucide-react';

export function RegisterForm() {
  return (
    <CardContent>
      <Tabs defaultValue="student" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="student">
            <GraduationCap className="mr-2 h-4 w-4"/> Student
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Briefcase className="mr-2 h-4 w-4"/> Staff
          </TabsTrigger>
        </TabsList>
        <TabsContent value="student">
            <StudentRegisterForm />
        </TabsContent>
        <TabsContent value="staff">
            <StaffRegisterForm />
        </TabsContent>
      </Tabs>
    </CardContent>
  );
}
