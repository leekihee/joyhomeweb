import React, { useState } from 'react';
import { X, Clock, Sun } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const INPUT = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm font-semibold text-slate-700 transition-all';
const LABEL = 'block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide';

// 방학반 개설/수정 모달. 정규 수업과 독립된 summerClasses 컬렉션에 저장된다.
// grade(학년) 는 자유 입력. 데이터가 실제로 필요한 필드만 최소로 담는다.
export default function SummerClassModal({ editing, teachers = [], gradeOptions = [], t, onClose, onSubmit }) {
    const [form, setForm] = useState(() => {
        if (editing) {
            let schedule = editing.schedule || {};
            if (Object.keys(schedule).length === 0 && Array.isArray(editing.days) && editing.days.length > 0) {
                schedule = editing.days.reduce((acc, d) => {
                    acc[d] = { start: editing.startTime, end: editing.endTime };
                    return acc;
                }, {});
            }
            return { ...editing, schedule };
        }
        return { name: '', grade: '', teacherId: '', schedule: {}, status: 'active' };
    });

    const toggleDay = (day) => setForm((prev) => {
        const schedule = { ...(prev.schedule || {}) };
        if (schedule[day]) delete schedule[day];
        else schedule[day] = { start: '09:00', end: '11:00' };
        return { ...prev, schedule };
    });

    const updateTime = (day, field, value) => setForm((prev) => ({
        ...prev,
        schedule: { ...prev.schedule, [day]: { ...prev.schedule[day], [field]: value } },
    }));

    const handleSave = () => {
        const name = (form.name || '').trim();
        if (!name) return;
        const days = Object.keys(form.schedule || {});
        const startTime = days.length ? form.schedule[days[0]].start : '';
        const endTime = days.length ? form.schedule[days[0]].end : '';
        onSubmit({
            ...form,
            name,
            grade: (form.grade || '').trim(),
            teacherId: form.teacherId || '',
            days,
            startTime,
            endTime,
            status: form.status || 'active',
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 border border-slate-200 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                    <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Sun size={22} className="text-amber-500" />
                        {editing ? t.summerEditClass : t.summerNewClass}
                    </h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className={LABEL}>{t.labelClassName}</label>
                        <input className={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="예: 여름 초3 집중반" />
                    </div>

                    <div>
                        <label className={LABEL}>{t.labelGrade}</label>
                        <input className={INPUT} list="summer-grade-options" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder={t.gradePlaceholder} />
                        <datalist id="summer-grade-options">
                            {gradeOptions.map((g) => <option key={g} value={g} />)}
                        </datalist>
                    </div>

                    <div>
                        <label className={LABEL}>{t.labelInstructor}</label>
                        <select className={INPUT} value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
                            <option value="">—</option>
                            {teachers.map((tea) => <option key={tea.id} value={tea.id}>{tea.name}</option>)}
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <label className={LABEL}>{t.labelSchedule}</label>
                        <div className="space-y-2">
                            {DAYS.map((day) => {
                                const active = form.schedule && form.schedule[day];
                                return (
                                    <div key={day} className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                                        <button
                                            type="button"
                                            onClick={() => toggleDay(day)}
                                            className={`w-12 h-10 rounded-lg text-xs font-bold transition-all border shrink-0 ${active ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-400 border-slate-200 hover:border-amber-300'}`}
                                        >
                                            {day}
                                        </button>
                                        {active ? (
                                            <div className="flex items-center gap-2 flex-1">
                                                <div className="relative flex-1">
                                                    <input type="time" className={INPUT + ' py-1.5 h-9'} value={form.schedule[day].start} onChange={(e) => updateTime(day, 'start', e.target.value)} />
                                                    <Clock size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                </div>
                                                <span className="text-slate-300 font-bold">-</span>
                                                <div className="relative flex-1">
                                                    <input type="time" className={INPUT + ' py-1.5 h-9'} value={form.schedule[day].end} onChange={(e) => updateTime(day, 'end', e.target.value)} />
                                                    <Clock size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-300 font-medium italic flex-1 ml-2">—</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">{t.btnCancel}</button>
                    <button onClick={handleSave} className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-200 transition-all">{t.btnSave}</button>
                </div>
            </div>
        </div>
    );
}
