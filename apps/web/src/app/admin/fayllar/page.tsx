'use client';
import { FileText } from 'lucide-react';
import { useState } from 'react';
import { sure } from '@/components/admin/dialog';
import { upload } from '@/components/admin/editor';
import { Drop, errorText, Head, Search } from '@/components/admin/form';
import { Notice, Steps, useMe, when } from '@/components/admin/shell';
import { call, useData } from '@/lib/admin';

type R = { items: { id: string; url: string; name: string; mime: string; size: number; createdAt: string }[]; total: number; size: number };
const size = (n: number) => (n > 1_048_576 ? `${(n / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export default function Media() {
  const { me } = useMe(), [q, setQ] = useState(''), [type, setType] = useState('all'), [page, setPage] = useState(1), [msg, setMsg] = useState({ ok: false, text: '' });
  const { data, error, reload } = useData<R>(`/admin/media?page=${page}&type=${type}&q=${encodeURIComponent(q)}`);
  const add = async (files: File[]) => {
    const bad: string[] = [];
    for (const [i, f] of files.entries()) { setMsg({ ok: true, text: `Yuklanmoqda: ${i + 1} / ${files.length}` }); try { await upload(f); } catch (e) { bad.push(`${f.name}: ${errorText(e)}`); } }
    setMsg(bad.length ? { ok: false, text: bad.join('. ') } : { ok: true, text: `${files.length} ta fayl yuklandi.` }); reload();
  };
  const act = async (f: () => Promise<unknown>, ok: string) => { try { await f(); setMsg({ ok: true, text: ok }); reload(); } catch (e) { setMsg({ ok: false, text: errorText(e) }); } };
  return (
    <div className="space-y-5">
      <Head title="Fayllar" />
      <div className="rounded-lg bg-paper p-5"><Drop label="Fayl tanlaş yoki şu yerga taşlaş" hint="Rasm, PDF, DOCX, XLSX, PPTX, 25 MB gaça. Bir neçtasini birdan yuklaş mumkin." accept="image/*,.pdf,.docx,.xlsx,.pptx" multiple onFiles={(f) => void add(f)} /></div>
      <Notice text={error} /><Notice ok={msg.ok} text={msg.text} />
      <div className="flex flex-wrap gap-3"><div className="min-w-0 flex-[1_1_16rem]"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} /></div><select aria-label="Fayl turi" className="field w-auto" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}><option value="all">Hammasi</option><option value="image">Rasmlar</option><option value="doc">Hujjatlar</option></select></div>
      {data && (data.items.length ? <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-4">{data.items.map((m) => <li key={m.id} className="flex flex-col overflow-hidden rounded-lg bg-paper">
        <a href={m.url} target="_blank" rel="noopener noreferrer" className="grid aspect-[4/3] place-items-center bg-tint">{m.mime.startsWith('image/') ? <img src={m.url.replace(/\.webp$/, '-640.webp')} alt="" loading="lazy" className="size-full object-cover" /> : <FileText size={44} className="text-link" aria-hidden />}</a>
        <div className="flex flex-1 flex-col p-4"><p className="font-medium break-words">{m.name}</p><p className="mt-1 text-sm text-muted">{size(m.size)}, {when(m.createdAt)}</p>
          <div className="mt-auto flex flex-wrap gap-x-4 pt-2 text-sm"><button type="button" className="tlink min-h-11" onClick={() => act(() => navigator.clipboard.writeText(m.url), 'Havola nusxalandi.')}>Havolani nusxalaş</button>{me.role === 'admin' && <button type="button" className="min-h-11 text-[#a3231f] hover:underline" onClick={async () => { if (await sure(`“${m.name}” öçirilsinmi?`, 'Öçiriş', 'Bu fayl qöyilgan sahifalarda oçilmay qoladi.')) await act(() => call('DELETE', `/admin/media/${m.id}`), 'Fayl öçirildi.'); }}>Öçiriş</button>}</div></div></li>)}</ul> : <p className="text-muted">Fayl topilmadi.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </div>
  );
}
