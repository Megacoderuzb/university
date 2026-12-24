'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useMe } from '@/components/admin/shell';
export default function AdminHome() {
  const { me } = useMe(), r = useRouter();
  useEffect(() => r.replace(me.role === 'reception' ? '/admin/murojaatlar' : '/admin/yangiliklar'), [me.role, r]);
  return null;
}
