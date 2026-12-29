'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { Dict } from '@/lib/i18n';
import type { Links } from '@/lib/live';

type Now = { d: Dict; links: Links; shots: Record<string, string> };
const Ctx = createContext<Now | null>(null);
/** Brauzer komponentlariga lug'at va admin panelda almashtirilgan havola va suratlarni beradi */
export const LiveProvider = ({ d, links, shots, children }: Now & { children: ReactNode }) => <Ctx value={{ d, links, shots }}>{children}</Ctx>;
export const useLive = () => useContext(Ctx)!;
