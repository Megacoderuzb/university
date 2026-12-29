import { api, type Page } from './api';
import { simple } from './find';
import type { Locale } from './live';

/** Rektorat sahifasidagi rahbarni o'zbekcha lavozimining boshidan topadi: ismi, surati va lavozimi o'sha yerda bitta joyda turadi */
export async function leaders(l: Locale): Promise<(match: string) => Page['staff'][number] | undefined> {
  const [uz, own] = await Promise.all((['uz', l] as const).map((x) => api<Page>('/pages/rektorat', x).then((p) => p.staff ?? [], () => [])));
  return (match) => { const at = match ? uz!.findIndex((x) => simple(x.role).startsWith(simple(match))) : -1; return own![at]; };
}
