'use client';
import { createContext, useContext, type ReactNode } from 'react';
import { href, type Locale } from '@/lib/i18n';
import type { Look } from '@/lib/look';

const Now = createContext<Look>('koshin');
export const LookProvider = ({ look, children }: { look: Look; children: ReactNode }) => <Now value={look}>{children}</Now>;
export const useLook = () => useContext(Now);
/** Brauzer komponentlari uchun havola: o'quvchi qaysi ko'rinishda bo'lsa, o'shanda qoladi */
export const useHref = () => { const v = useLook(); return (l: Locale, path: string) => href(l, path, v); };
