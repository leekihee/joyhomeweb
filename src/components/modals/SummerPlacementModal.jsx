import React, { useState, useMemo } from 'react';
import { X, Search, Check, Users, Sun } from 'lucide-react';

// 방학반 학생 배치 모달.
// 같은 학생 명부를 그대로 쓰되, student.summerClassIds 로 방학반 소속만 별도 관리한다.
// (정규 classIds 는 건드리지 않음)
export default function SummerPlacementModal({ cls, students, t, onClose, onUpdateStudent }) {
    const [query, setQuery] = useState('');

    const activeStudents = useMemo(
        () => students.filter((s) => s.status === 'active'),
        [students]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return activeStudents;
        return activeStudents.filter((s) =>
            (s.name || '').toLowerCase().includes(q) ||
            String(s.grade || '').toLowerCase().includes(q) ||
            (s.school || '').toLowerCase().includes(q)
        );
    }, [activeStudents, query]);

    const isIn = (s) => Array.isArray(s.summerClassIds) && s.summerClassIds.includes(cls.id);

    const toggle = (s) => {
        const current = Array.isArray(s.summerClassIds) ? s.summerClassIds : [];
        const next = isIn(s)
            ? current.filter((id) => id !== cls.id)
            : [...new Set([...current, cls.id])];
        onUpdateStudent({ ...s, summerClassIds: next });
    };

    const assignedCount = activeStudents.filter(isIn).length;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-6 flex flex-col max-h-[90vh] border border-slate-200">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <Sun size={22} className="text-amber-500" /> {t.summerPlacementTitle}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1 font-medium">
                            {cls.name}
                            {cls.grade ? <span className="ml-2 text-amber-600">· {cls.grade}</span> : null}
                            <span className="text-slate-300 mx-2">|</span>
                            {t.summerEnrolledCount}: {assignedCount}
                        </p>
                    </div>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                <div className="relative mb-4">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm font-semibold text-slate-700"
                        placeholder={t.summerSearchStudent}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-1">
                    {filtered.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {filtered.map((s) => {
                                const selected = isIn(s);
                                return (
                                    <button
                                        key={s.id}
                                        onClick={() => toggle(s)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${selected ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200 hover:border-amber-200'}`}
                                    >
                                        <span className={`w-6 h-6 rounded-md flex items-center justify-center border flex-shrink-0 ${selected ? 'bg-amber-500 border-amber-500 text-white' : 'bg-white border-slate-300 text-transparent'}`}>
                                            <Check size={14} />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block font-bold text-slate-800 truncate">{s.name}</span>
                                            <span className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                                {s.grade ? <span className="bg-slate-100 px-1.5 py-0.5 rounded">{s.grade}</span> : null}
                                                <span className="truncate">{s.school}</span>
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                            <Users size={48} className="mx-auto mb-4 opacity-10" />
                            <p className="font-medium">{t.noResults}</p>
                        </div>
                    )}
                </div>

                <div className="p-3 border-t border-slate-100 mt-3 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors">
                        {t.btnClose}
                    </button>
                </div>
            </div>
        </div>
    );
}
