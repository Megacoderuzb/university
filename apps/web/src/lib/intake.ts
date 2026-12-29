import { fresh, live, say, type Locale, type Seats } from './live';

/** Bakalavriat qabuli raqamlari: kvota, fanlar, kontrakt va grantlar. Hammasi admin paneldagi «Qabul» sahifasida turadi */
export type Subject = 'uz' | 'rulit' | 'history' | 'en' | 'de' | 'fr' | 'foreign' | 'math' | 'creative';
export type { Seats };
/** `with`: stipendiyali, `without`: stipendiyasiz, bir yilga, so'mda */
export type Fee = { with?: number | null; without: number };
export type Intake = { code: string; lang?: string; exam: [Subject, Subject]; day: Seats; evening?: Seats; angren?: Seats; fee?: Fee; grant?: [full: number, part: number]; at: number };

export const intakes = fresh(({ intake }): Intake[] => intake.rows.map((r, at) => ({
  code: r.code, lang: r.lang || undefined, exam: r.exam as [Subject, Subject], day: r.day, evening: r.evening ?? undefined, angren: r.angren ?? undefined, grant: r.grant ?? undefined, fee: intake.fees.day.find((f) => f.key === r.fee), at,
})));
export const seats = (s?: Seats) => (s ? s[0] + s[1] : 0);
export const total = (f: 'day' | 'evening' | 'angren') => intakes().reduce((n, x) => n + seats(x[f]), 0);
export const fees = (kind: 'day' | 'evening' | 'master', l: Locale) => live().intake.fees[kind].map((f) => ({ ...f, name: say(f.name, l) }));

export type Exam = ReturnType<typeof live>['intake']['exam'];
/** Eng yuqori ball: ikkita asosiy va uchta umumiy fan */
export const maxBall = (e: Exam) => Math.round((e.first.n * e.first.ball + e.second.n * e.second.ball + 3 * e.common.n * e.common.ball) * 10) / 10;
