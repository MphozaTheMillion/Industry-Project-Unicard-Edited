import { DigitalIdCard } from '@/components/dashboard/digital-id-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DashboardPage() {
    const user = {
        name: 'Jane Doe',
        id: '12345678',
        course: 'B.Sc. Computer Science',
        campus: 'Main Campus',
        photoUrl: PlaceHolderImages.find(p => p.id === 'user-avatar-1')?.imageUrl || '',
        photoHint: PlaceHolderImages.find(p => p.id === 'user-avatar-1')?.imageHint || '',
    };
  
    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold font-headline mb-6">My Digital ID Card</h1>
            <div className="flex justify-center">
                <DigitalIdCard user={user} />
            </div>
        </div>
    );
}
