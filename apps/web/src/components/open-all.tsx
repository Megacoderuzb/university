'use client';
import { useState } from 'react';
import type { Dict } from '@/lib/i18n';

/** Ro'yxatdagi barcha qatorlarni birdan ochadi yoki yopadi */
export function OpenAll({ d, list }: { d: Dict; list: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="btn-line no-print" onClick={() => {
      document.querySelectorAll<HTMLDetailsElement>(`#${list} details`).forEach((x) => { x.open = !open; });
      setOpen(!open);
    }}>{open ? d.closeAll : d.openAll}</button>
  );
}
