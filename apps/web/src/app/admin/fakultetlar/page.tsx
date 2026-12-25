'use client';
import { Head, Rows } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

export default function Faculties() {
  const { data, error } = useData<{ id: number; name: T4; chairs: number; staff: number }[]>('/admin/faculties');
  return <><Head title="Fakultetlar" add={{ to: '/admin/fakultetlar/yangi', name: 'Yangi fakultet' }} /><Notice text={error} />
    {data && <Rows none="Hozirça fakultet yöq." items={data.map((f) => ({ key: f.id, to: `/admin/fakultetlar/${f.id}`, main: f.name.uz, cells: [`${f.chairs} ta kafedra`, `${f.staff} ta xodim`] }))} />}</>;
}
