import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import '../globals.css';
import { AdminShell } from '@/components/admin/shell';

export const metadata: Metadata = { title: 'Boşqaruv | ÖzDJTU', robots: { index: false, follow: false }, icons: { icon: '/logo-128.webp' } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await connection();
  return <html lang="uz"><body className="admin bg-mist"><AdminShell>{children}</AdminShell></body></html>;
}
