'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/components/lib/auth';
import { ProfileModal } from '@/components/Home';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // ✅ User না থাকলে login এ পাঠান
  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, [router]);

  if (!user) return null;

  const userInitials = (user?.fullName || 'QP')
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ProfileModal
      isOpen={true} // ✅ page হিসেবে খোলা হলে modal সবসময় open থাকবে
      onClose={() => router.back()} // ✅ Close করলে আগের page এ ফিরে যাবে
      user={user}
      userInitials={userInitials}
      onUpdated={(newUser) => setUser((prev: any) => ({ ...prev, ...newUser }))}
    />
  );
}