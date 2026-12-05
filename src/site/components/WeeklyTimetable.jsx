import React, { useMemo } from 'react';
import { DAYS, getMinutes, resolveSchedule, computeHourRange, formatTime12 } from '../../utils/timetable';

// 공개용 읽기전용 주간 시간표.
// 관리자와 달리 반 이름 + 시간만 노출한다(수강료·강사·학생 정보 없음).
// items: [{ id, name, schedule 또는 days/startTime/endTime }]
const HOUR_HEIGHT = 56; // px

export default function WeeklyTimetable({ items = [], dayLabels = {}, accent = 'pink' }) {
    const [startHour, endHour] = useMemo(() => computeHourRange(items), [items]);
    const hours = useMemo(
        () => Array.from({ length: endHour - startHour + 1 }, (_, i) => i + startHour),
        [startHour, endHour]
    );

    // 실제 수업이 걸린 요일만 열로 노출(빈 요일 숨김 → 모바일 가독성 향상).
    const activeDays = useMemo(() => {
        const used = new Set();
        items.forEach((item) => {
            Object.keys(resolveSchedule(item)).forEach((day) => used.add(day));
        });
        return DAYS.filter((d) => used.has(d));
    }, [items]);

    const accentClasses = accent === 'purple'
        ? 'bg-purple-100 border-purple-500 text-purple-900 ring-purple-200'
        : 'bg-pink-100 border-pink-500 text-pink-900 ring-pink-200';

    if (activeDays.length === 0) return null;

    return (
        <div className="overflow-x-auto rounded-3xl border border-pink-100/70 bg-white shadow-sm">
            <div style={{ minWidth: `${64 + activeDays.length * 110}px` }} className="relative">
                {/* Header: 요일 */}
                <div className="sticky top-0 z-10 flex bg-pink-50/60 border-b border-pink-100">
                    <div className="w-16 flex-shrink-0 border-r border-pink-100" />
                    {activeDays.map((day) => (
                        <div
                            key={day}
                            className="flex-1 text-center py-3 font-extrabold text-slate-600 border-r border-pink-100/60 text-xs uppercase tracking-wider"
                        >
                            {dayLabels[day] || day}
                        </div>
                    ))}
                </div>

                {/* Body: 시간 격자 */}
                <div className="relative">
                    {hours.map((hour) => (
                        <div key={hour} className="flex border-b border-slate-100" style={{ height: `${HOUR_HEIGHT}px` }}>
                            <div className="w-16 flex-shrink-0 border-r border-pink-100/60 text-[11px] text-slate-400 text-right pr-2 pt-1 -mt-2 font-mono relative z-10 bg-white">
                                {hour.toString().padStart(2, '0')}:00
                            </div>
                            {activeDays.map((day) => (
                                <div key={day} className="flex-1 border-r border-slate-50" />
                            ))}
                        </div>
                    ))}

                    {/* 수업 블록 오버레이 */}
                    <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none pl-16 flex">
                        {activeDays.map((day) => {
                            const dayItems = items.filter((item) => resolveSchedule(item)[day]);
                            return (
                                <div key={day} className="flex-1 relative">
                                    {dayItems.map((item) => {
                                        const slot = resolveSchedule(item)[day];
                                        if (!slot?.start || !slot?.end) return null;
                                        const top = ((getMinutes(slot.start) - startHour * 60) / 60) * HOUR_HEIGHT;
                                        const height = ((getMinutes(slot.end) - getMinutes(slot.start)) / 60) * HOUR_HEIGHT;
                                        return (
                                            <div
                                                key={`${item.id}-${day}`}
                                                className={`absolute inset-x-1 rounded-xl border-l-4 p-2 text-xs overflow-hidden ring-1 shadow-sm flex flex-col ${accentClasses}`}
                                                style={{ top: `${top}px`, height: `${Math.max(height, 24)}px` }}
                                            >
                                                <div className="font-bold leading-tight line-clamp-2">{item.name}</div>
                                                <div className="opacity-70 text-[10px] mt-0.5 font-mono">
                                                    {formatTime12(slot.start)} – {formatTime12(slot.end)}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
