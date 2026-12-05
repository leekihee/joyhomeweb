import React, { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from './SectionHeading';
import WeeklyTimetable from './WeeklyTimetable';

// 홈페이지 공개 수업일정 섹션 (기능①).
// 관리자가 '홈페이지 공개' 체크한 정규 수업(publicSchedule/main.regular)을
// 월별 주간 시간표로 보여준다. 공개 수업이 없으면 아무것도 렌더하지 않는다.
// ※ 여름방학 시간표는 공개하지 않는다(관리자 전용) — 여기서 렌더하지 않음.
export default function ScheduleSection() {
    const { t } = useSiteI18n();
    const { schedule } = useSiteContent();
    const st = t.schedule;

    const regular = Array.isArray(schedule?.regular) ? schedule.regular : [];

    const currentMonth = new Date().toISOString().slice(0, 7);

    // 월별 그룹핑. yearMonth 가 없는 공개 수업은 현재 월 버킷에 넣어 누락을 막는다.
    const byMonth = useMemo(() => {
        const map = {};
        regular.forEach((c) => {
            const m = c.yearMonth || currentMonth;
            (map[m] = map[m] || []).push(c);
        });
        return map;
    }, [regular, currentMonth]);

    const months = useMemo(() => Object.keys(byMonth).sort(), [byMonth]);
    const defaultMonth = months.includes(currentMonth) ? currentMonth : months[months.length - 1];
    const [selectedMonth, setSelectedMonth] = useState(null);
    const activeMonth = selectedMonth && byMonth[selectedMonth] ? selectedMonth : defaultMonth;

    if (regular.length === 0) return null;

    const formatMonth = (ym) => {
        const [y, m] = (ym || '').split('-');
        return y && m ? `${y}. ${m}` : ym;
    };

    return (
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
            <SectionHeading eyebrow="Timetable" title={st.title} subtitle={st.subtitle} />

            {months.length > 1 && (
                <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                        <CalendarDays size={14} /> {st.monthLabel}
                    </span>
                    {months.map((m) => (
                        <button
                            key={m}
                            onClick={() => setSelectedMonth(m)}
                            className={`px-4 py-1.5 rounded-xl text-sm font-bold transition-all border ${activeMonth === m
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow-md shadow-pink-100'
                                : 'bg-white text-slate-500 border-pink-100 hover:border-pink-300 hover:text-pink-600'}`}
                        >
                            {formatMonth(m)}
                        </button>
                    ))}
                </div>
            )}

            <WeeklyTimetable items={byMonth[activeMonth] || []} dayLabels={st.days} accent="pink" />
        </section>
    );
}
