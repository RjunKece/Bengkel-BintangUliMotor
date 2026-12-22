import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();

  if (!session || session.role !== 'buyer') {
    redirect('/login');
  }

  // Uses root layout (Navbar + Footer), no sidebar
  return <>{children}</>;
}
