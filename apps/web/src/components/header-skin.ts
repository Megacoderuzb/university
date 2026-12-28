import type { Look } from '@/lib/look';

/** Yuqori menyuning uch ko'rinishi. Ishlashi bitta (header.tsx), bu yerda faqat har qismining shakli va rangi */
type Skin = Record<'strip' | 'stripOn' | 'bar' | 'inner' | 'logo' | 'name' | 'nav' | 'top' | 'chevron' | 'panel' | 'box' | 'aside' | 'asideTitle' | 'cols' | 'groupTitle' | 'item' | 'lang' | 'langOn' | 'langOff' | 'tool' | 'appeal' | 'burger'
  | 'sheet' | 'sheetNav' | 'sheetRow' | 'sheetButton' | 'foldBox' | 'foldTitle' | 'sheetNews' | 'sheetFoot' | 'sheetAppeal' | 'sheetBot', string>;

export const SKIN: Record<Look, Skin> = {
  koshin: {
    strip: 'bg-pine', stripOn: 'bg-mint text-ink',
    bar: 'border-b border-line bg-paper', inner: 'min-h-16 items-stretch gap-2 pl-[var(--gut)] @min-[80rem]:min-h-18', logo: 'size-11 @min-[80rem]:size-12', name: 'font-bold',
    nav: 'h-full', top: 'nav-top', chevron: '',
    panel: 'inset-x-0 top-full max-h-[calc(100dvh-5rem)] bg-paper', box: 'grid-cols-[minmax(15rem,25%)_1fr]',
    aside: 'on-dark bg-pine py-9 pr-6 pl-[var(--gut)] text-white', asideTitle: 'text-[clamp(1.75rem,2.5vw,2.75rem)] leading-[1.04]', cols: 'py-9 pr-[var(--gut)] pl-7',
    groupTitle: 'rule-b mx-3 mb-2 pb-2 text-lg', item: 'aria-[current]:bg-leaf',
    lang: 'min-h-11 min-w-9 @min-[88rem]:min-w-10', langOn: 'bg-pine text-white', langOff: 'hover:bg-mint', tool: '',
    appeal: 'bg-mint px-6 hover:bg-ink hover:text-white active:bg-ink active:text-white @min-[80rem]:ml-2', burger: 'w-16 bg-pine text-white hover:bg-ink active:bg-ink',
    sheet: 'bg-paper text-ink', sheetNav: 'rule-t', sheetRow: 'border-b border-line', sheetButton: 'min-h-15 px-4 text-[1.375rem] title aria-expanded:bg-pine aria-expanded:text-white',
    foldBox: 'bg-mist', foldTitle: 'text-[0.9375rem] font-bold text-link', sheetNews: 'min-h-15 border-b border-line px-4 text-[1.375rem] title aria-[current]:bg-leaf',
    sheetFoot: 'bg-mist', sheetAppeal: 'btn-mint min-h-15 text-lg', sheetBot: 'btn min-h-14 bg-pine text-white hover:bg-ink active:bg-ink',
  },
  // Surat ustida shaffof turadi, sahifa surilganda yoki menyu ochilganda to'q yashil fon oladi
  saroy: {
    strip: 'bg-pine-deep', stripOn: 'text-mint shadow-[inset_0_-2px_var(--color-mint)]',
    bar: 'on-dark -mb-[var(--bar)] text-white transition-colors duration-300 data-[moved]:bg-pine has-[[data-zone]_button[aria-expanded=true]]:bg-pine', inner: 'h-[var(--bar)] items-center gap-3 px-[var(--gut)]', logo: 'size-12 @min-[80rem]:size-13', name: 'font-medium',
    nav: '', top: 'flex h-11 items-center gap-1 rounded-full px-3.5 whitespace-nowrap transition-colors duration-150 hover:bg-white/14 aria-expanded:bg-white aria-expanded:text-ink aria-[current]:not-aria-expanded:text-mint', chevron: 'opacity-70',
    panel: 'off-dark inset-x-[var(--gut)] top-[calc(100%+0.25rem)] max-h-[calc(100dvh-6.5rem)] rounded-[1.25rem] bg-paper shadow-[0_2rem_4rem_-1.5rem_rgb(7_43_38/0.45)]', box: 'grid-cols-[minmax(15rem,24%)_1fr]',
    aside: 'on-dark flex min-h-80 flex-col justify-end bg-pine p-7 text-white', asideTitle: 'text-[clamp(1.75rem,2.4vw,2.5rem)] leading-[1.08]', cols: 'p-7',
    groupTitle: 'mx-3 mb-2 border-b border-line pb-2.5 text-sm text-link', item: 'rounded-lg aria-[current]:bg-leaf',
    lang: 'min-h-10 min-w-8 @min-[92rem]:min-w-9', langOn: 'text-mint underline decoration-2 underline-offset-6', langOff: 'text-white/85 hover:text-white', tool: '',
    appeal: 'ml-1.5 h-11 rounded-full border @max-[80rem]:mr-2.5 border-white/55 px-5 hover:border-mint hover:bg-mint hover:text-ink active:bg-mint', burger: 'size-11 rounded-full border border-white/55 hover:bg-white hover:text-ink active:bg-white',
    sheet: 'on-dark bg-pine text-white', sheetNav: 'border-t border-white/20', sheetRow: 'border-b border-white/15', sheetButton: 'min-h-16 px-5 text-2xl disp aria-expanded:text-mint',
    foldBox: 'off-dark bg-paper text-ink', foldTitle: 'text-sm font-semibold text-link', sheetNews: 'min-h-16 border-b border-white/15 px-5 text-2xl disp aria-[current]:text-mint',
    sheetFoot: 'gap-2 bg-pine-deep p-4', sheetAppeal: 'btn-mint text-lg', sheetBot: 'btn-ghost',
  },
  // Sahifa boshidagi yalpiz rang ustida turadi, surilganda oq fon oladi. Hamma tugma dumaloq
  ovoz: {
    strip: 'bg-pine', stripOn: 'bg-mint text-ink',
    bar: '-mb-[var(--bar)] rounded-b-[1.75rem] text-ink transition-colors duration-300 data-[moved]:bg-paper data-[moved]:shadow-[0_1rem_2.5rem_-1.5rem_rgb(7_43_38/0.4)]', inner: 'h-[var(--bar)] items-center gap-3 px-[var(--gut)]', logo: 'size-12 rounded-full bg-pine @min-[80rem]:size-13', name: 'font-extrabold',
    nav: '', top: 'flex h-11 items-center gap-1 rounded-full px-4 font-bold whitespace-nowrap transition-colors duration-150 hover:bg-paper/70 in-data-moved:hover:bg-leaf aria-expanded:bg-pine! aria-expanded:text-white aria-[current]:bg-pine aria-[current]:text-white', chevron: 'opacity-60 @max-[96rem]:hidden',
    panel: 'inset-x-[var(--gut)] top-[calc(100%+0.25rem)] max-h-[calc(100dvh-6.75rem)] rounded-[2.25rem] bg-paper p-3 shadow-[0_2rem_4rem_-1.5rem_rgb(7_43_38/0.45)]', box: 'grid-cols-[minmax(15rem,25%)_1fr]',
    aside: 'flex min-h-72 flex-col justify-end rounded-[1.75rem] bg-mint p-7', asideTitle: 'text-[clamp(1.5rem,2vw,2.125rem)] leading-[1.12]', cols: 'px-6 py-5',
    groupTitle: 'mx-3 mb-1.5 pb-1 text-lg title', item: 'rounded-full px-4! aria-[current]:bg-leaf',
    lang: 'size-10 rounded-full', langOn: 'bg-pine text-white', langOff: 'hover:bg-paper/70 in-data-moved:hover:bg-leaf', tool: 'hover:bg-paper/70 in-data-moved:hover:bg-leaf',
    appeal: 'ml-1 h-12 rounded-full bg-paper px-6 @max-[80rem]:mr-2 in-data-moved:bg-mint hover:bg-pine hover:text-white active:bg-pine active:text-white', burger: 'size-12 rounded-full bg-pine text-white hover:bg-pine-deep active:bg-pine-deep',
    sheet: 'bg-leaf text-ink', sheetNav: 'space-y-2 px-3', sheetRow: 'overflow-clip rounded-[1.75rem] bg-paper', sheetButton: 'min-h-16 px-5 text-lg disp aria-expanded:bg-pine aria-expanded:text-white',
    foldBox: '', foldTitle: 'text-[0.9375rem] font-extrabold text-link', sheetNews: 'min-h-16 rounded-[1.75rem] bg-paper px-5 text-lg disp aria-[current]:bg-pine aria-[current]:text-white',
    sheetFoot: 'gap-2 p-3', sheetAppeal: 'btn min-h-14 bg-pine text-lg text-white hover:bg-pine-deep active:bg-pine-deep', sheetBot: 'btn min-h-14 bg-mint hover:bg-paper active:bg-paper',
  },
};
