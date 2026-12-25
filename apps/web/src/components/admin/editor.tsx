'use client';
import { mergeAttributes, Node } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading2, Heading3, ImageIcon, Italic, Link2, List, ListOrdered, Quote, Redo2, SquarePlay, Undo2 } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { call } from '@/lib/admin';
import { askText } from './dialog';

const Image = Node.create({
  name: 'image', group: 'block', draggable: true,
  addAttributes: () => ({ src: { default: null }, alt: { default: '' } }),
  parseHTML: () => [{ tag: 'img[src]' }], renderHTML: ({ HTMLAttributes }) => ['img', mergeAttributes(HTMLAttributes)],
});
/** Muharrir tahrirlay olmaydigan bloklar (jadval, video) butun holda saqlanadi, aks holda saqlaganda yo'qolardi. */
const Raw = Node.create({
  name: 'raw', group: 'block', atom: true, draggable: true, priority: 1000,
  addAttributes: () => ({ html: { default: '', rendered: false, parseHTML: (e: HTMLElement) => e.outerHTML } }),
  parseHTML: () => [{ tag: 'table' }, { tag: 'iframe' }, { tag: 'figure' }],
  renderHTML: ({ node }) => { const t = document.createElement('template'); t.innerHTML = node.attrs.html; return (t.content.firstElementChild ?? document.createElement('p')) as HTMLElement; },
});

export async function upload(file: File) { const f = new FormData(); f.append('file', file); return call<{ url: string; mime: string; name: string }>('POST', '/admin/media', f); }

export function RichText({ value, onChange, onError, label }: { value: string; onChange: (h: string) => void; onError: (m: string) => void; label: string }) {
  const pick = useRef<HTMLInputElement>(null);
  const ed = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, codeBlock: false, code: false, link: { openOnClick: false } }), Image, Raw], content: value, immediatelyRender: false, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: 'prose min-h-72 max-w-none p-4 outline-none', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  });
  useEffect(() => { if (ed && value !== ed.getHTML() && !(ed.isEmpty && !value)) ed.commands.setContent(value, { emitUpdate: false }); }, [ed, value]);
  if (!ed) return <div className="min-h-72 rounded-md border border-line" />;
  const c = () => ed.chain().focus();
  const B = ({ on, name, run, children }: { on?: boolean; name: string; run: () => void; children: ReactNode }) => <button type="button" title={name} aria-label={name} aria-pressed={on} onClick={run} className={`grid size-10 place-items-center rounded ${on ? 'bg-pine text-white' : 'hover:bg-mist'}`}>{children}</button>;
  const link = async () => { const u = await askText('Havola', 'Qöyiş', 'Manzil (böş qoldirsangiz, havola olib taşlanadi)', ed.getAttributes('link').href ?? 'https://'); if (u === null) return; if (u && u !== 'https://') c().extendMarkRange('link').setLink({ href: u }).run(); else c().extendMarkRange('link').unsetLink().run(); };
  const video = async () => {
    const u = await askText('Video', 'Qöyiş', 'YouTube havolasi', 'https://'), id = u?.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1];
    if (id) c().insertContent({ type: 'raw', attrs: { html: `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allowfullscreen></iframe>` } }).run(); else if (u && u !== 'https://') onError('YouTube havolasi notöğri');
  };
  return (
    <div className="rounded-md border border-[#8fa39c] bg-paper">
      <div className="flex flex-wrap gap-0.5 border-b border-line p-1">
        <B name="Sarlavha" on={ed.isActive('heading', { level: 2 })} run={() => c().toggleHeading({ level: 2 }).run()}><Heading2 size={18} /></B>
        <B name="Kiçik sarlavha" on={ed.isActive('heading', { level: 3 })} run={() => c().toggleHeading({ level: 3 }).run()}><Heading3 size={18} /></B>
        <B name="Qalin" on={ed.isActive('bold')} run={() => c().toggleBold().run()}><Bold size={18} /></B>
        <B name="Kursiv" on={ed.isActive('italic')} run={() => c().toggleItalic().run()}><Italic size={18} /></B>
        <B name="Röyxat" on={ed.isActive('bulletList')} run={() => c().toggleBulletList().run()}><List size={18} /></B>
        <B name="Raqamli röyxat" on={ed.isActive('orderedList')} run={() => c().toggleOrderedList().run()}><ListOrdered size={18} /></B>
        <B name="Iqtibos" on={ed.isActive('blockquote')} run={() => c().toggleBlockquote().run()}><Quote size={18} /></B>
        <B name="Havola" on={ed.isActive('link')} run={link}><Link2 size={18} /></B>
        <B name="Rasm" run={() => pick.current?.click()}><ImageIcon size={18} /></B>
        <B name="YouTube video" run={video}><SquarePlay size={18} /></B>
        <B name="Bekor qiliş" run={() => c().undo().run()}><Undo2 size={18} /></B><B name="Qaytariş" run={() => c().redo().run()}><Redo2 size={18} /></B>
      </div>
      <input ref={pick} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { const m = await upload(f); c().insertContent({ type: 'image', attrs: { src: m.url, alt: '' } }).run(); } catch (x) { onError((x as Error).message); } }} />
      <EditorContent editor={ed} />
    </div>
  );
}
