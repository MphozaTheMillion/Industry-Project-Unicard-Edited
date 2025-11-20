'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { CardFooter } from '../ui/card';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { PhotoCapture } from './photo-capture';
import Image from 'next/image';

const formSchema = z.object({
  fullName: z.string().min(1, { message: 'Full name is required.' }),
  studentNumber: z.string().min(1, { message: 'Student number is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  courseCode: z.string().min(1, { message: 'Course code is required.' }),
  campusName: z.string().min(1, { message: 'Campus name is required.' }),
  photo: z.string().optional(),
});

export function StudentRegisterForm() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      studentNumber: '',
      email: '',
      password: '',
      courseCode: '',
      campusName: '',
      photo: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!values.photo) {
        toast({
            title: "Photo Required",
            description: "Please capture a photo for your ID card.",
            variant: "destructive"
        });
        return;
    }
    console.log(values);
    toast({
      title: "Registration Successful",
      description: "Redirecting to your dashboard...",
    });
    router.push('/dashboard');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <div className="space-y-4 px-1 max-h-[40vh] overflow-y-auto pr-3">
          <FormField
            control={form.control}
            name="photo"
            render={({ field }) => (
              <FormItem className="flex flex-col items-center gap-4">
                {field.value && (
                    <Image
                        src={field.value}
                        alt="Captured photo"
                        width={100}
                        height={100}
                        className="rounded-full border-4 border-accent"
                    />
                )}
                <PhotoCapture onImageCapture={(url) => field.onChange(url)} />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Jane Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="e.g. jane.doe@university.edu" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="studentNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student Number</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 12345678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="courseCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Code</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. BSc-CS" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="campusName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Campus Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Main Campus" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <CardFooter className="flex flex-col gap-4 px-0 pt-6">
          <Button type="submit" className="w-full">
            Register as Student
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
              Login here
            </Link>
          </p>
        </CardFooter>
      </form>
    </Form>
  );
}
