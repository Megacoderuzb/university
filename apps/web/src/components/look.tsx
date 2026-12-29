'use client';
import { createContext, useContext, type ReactNode } from 'react';
import { href, type Dict, type Locale } from '@/lib/i18n';
import type { Links } from '@/lib/live';
import type { Look } from '@/lib/look';

type Now = { look: Look; d: Dict; links: Links; shots: Record<string, string> };
const Ctx = createContext<Now | null>(null);
/** Brauzer komponentlariga ko'rinish, lug'at va admin panelda almashtirilgan havola va suratlarni beradi */
export const LookProvider = ({ look, d, links, shots, children }: Now & { children: ReactNode }) => <Ctx value={{ look, d, links, shots }}>{children}</Ctx>;
export const useLive = () => useContext(Ctx)!;
export const useLook = (): Look => useContext(Ctx)?.look ?? 'koshin';
/** Brauzer komponentlari uchun havola: o'quvchi qaysi ko'rinishda bo'lsa, o'shanda qoladi */
export const useHref = () => { const v = useLook(); return (l: Locale, path: string) => href(l, path, v); };
