import React, { useState, useEffect, useMemo } from 'react';
import { Sun, Plus, Edit, Trash2, Users, Lock, List, Table2 } from 'lucide-react';
import { formatSchedule } from '../utils/formatters';
import SummerClassModal from '../components/modals/SummerClassModal';
import SummerPlacementModal from '../components/modals/SummerPlacementModal';

const defaultPeriod = () => {
    const year = new Date().getFullYear();
    return { startDate: `${year}-06-01`, endDate: `${year}-08-31` };
};

// 방학반 스케줄을 사람이 읽는 문자열로.
const scheduleText = (c) => {
    const sch = c.schedule && Object.keys(c.schedule).length > 0 ? c.schedule : null;
    if (!sch) return formatSchedule(c.days, c.startTime, c.endTime);
    const days = Object.keys(sch);
    const first = sch[days[0]];
    const uniform = days.every((d) => sch[d].start === first.start && sch[d].end === first.end);
    return uniform ? formatSchedule(days, first.start, first.end) : `${days.join('/')} · ⋯`;
};

export default function Summer({
    summerClasses = [], summerConfig, teachers = [], students = [], t,
    onAdd, onUpdate, onDelete, onUpdateStudent, onSaveConfig,
}) {
    const [tab, setTab] = useState('classes'); // 'classes' | 'status'
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [placing, setPlacing] = useState(null);

    const [period, setPeriod] = useState(defaultPeriod);
    useEffect(() => {
        if (summerConfig) setPeriod({ ...defaultPeriod(), ...summerConfig });
    }, [summerConfig]);

    const gradeOptions = useMemo(() => {
        const set = new Set();
        students.forEach((s) => { if (s.grade) set.add(String(s.grade)); });
        summerClasses.forEach((c) => { if (c.grade) set.add(String(c.grade)); });
        return [...set].sort();
    }, [students, summerClasses]);

    const activeClasses = useMemo(
        () => summerClasses.filter((c) => c.status !== 'ended'),
        [summerClasses]
    );

    const classNameById = useMemo(() => {
        const map = {};
        summerClasses.forEach((c) => { map[c.id] = c; });
        return map;
    }, [summerClasses]);

    const countIn = (clsId) =>
        students.filter((s) => s.status === 'active' && Array.isArray(s.summerClassIds) && s.summerClassIds.includes(clsId)).length;

    // 현황표: 방학반에 하나라도 배치된 재원생.
    const placedStudents = useMemo(
        () => students.filter((s) => s.status === 'active' && Array.isArray(s.summerClassIds) && s.summerClassIds.some((id) => classNameById[id])),
        [students, classNameById]
    );

    const handleSubmit = (data) => {
        if (editing) onUpdate({ ...editing, ...data });
        else onAdd(data);
        setShowModal(false);
        setEditing(null);
    };

    const handleDeleteClick = (id) => {
        if (window.confirm(t.msgDeleteSummerClassConfirm)) onDelete(id);
    };

    const savePeriod = () => onSaveConfig({
        startDate: period.startDate,
        endDate: period.endDate,
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <Sun size={24} className="text-amber-500" /> {t.summerAdmin}
                    </h2>
                    <p className="text-sm text-slate-500 font-medium mt-1">{t.summerDesc}</p>
                </div>
                <button
                    onClick={() => { setEditing(null); setShowModal(true); }}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-amber-200 flex items-center gap-2 transition-all"
                >
                    <Plus size={18} /> {t.summerNewClass}
                </button>
            </div>

            {/* 방학 기간 설정 */}
            <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <Sun size={16} className="text-amber-500" /> {t.summerPeriodTitle}
                </h3>
                <div className="flex flex-col md:flex-row md:items-end gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">{t.labelStartDate}</label>
                        <input type="date" className="px-3 py-2.5 rounded-xl border border-slate-300 focus:border-amber-400 outline-none text-sm font-semibold text-slate-700"
                            value={period.startDate || ''} onChange={(e) => setPeriod({ ...period, startDate: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">{t.labelEndDate}</label>
                        <input type="date" className="px-3 py-2.5 rounded-xl border border-slate-300 focus:border-amber-400 outline-none text-sm font-semibold text-slate-700"
                            value={period.endDate || ''} onChange={(e) => setPeriod({ ...period, endDate: e.target.value })} />
                    </div>

                    <div className="flex-1" />
                    <button onClick={savePeriod} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm transition-all">
                        {t.summerSaveConfig}
                    </button>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-3 flex items-center gap-1.5">
                    <Lock size={12} /> {t.summerAdminOnlyNote}
                </p>
            </div>

            {/* 탭 */}
            <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
                <button onClick={() => setTab('classes')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${tab === 'classes' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    <List size={14} /> {t.tabSummerClasses}
                </button>
                <button onClick={() => setTab('status')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${tab === 'status' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    <Table2 size={14} /> {t.tabSummerStatus}
                </button>
            </div>

            {tab === 'classes' ? (
                activeClasses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {activeClasses.map((cls) => (
                            <div key={cls.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col group">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><Sun size={20} /></div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => { setEditing(cls); setShowModal(true); }} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><Edit size={15} /></button>
                                        <button onClick={() => handleDeleteClick(cls.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">{cls.name}</h3>
                                <div className="flex items-center gap-1.5 flex-wrap mt-1 mb-3">
                                    {cls.grade ? <span className="text-[11px] font-bold bg-amber-50 text-amber-600 px-2 py-0.5 rounded border border-amber-200">{cls.grade}</span> : null}
                                    {cls.teacherId && teachers.find((tt) => tt.id === cls.teacherId) ? (
                                        <span className="text-[11px] font-medium text-slate-400">{teachers.find((tt) => tt.id === cls.teacherId)?.name}</span>
                                    ) : null}
                                </div>
                                <div className="text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2 font-medium mb-4">{scheduleText(cls)}</div>
                                <button
                                    onClick={() => setPlacing(cls)}
                                    className="mt-auto flex items-center justify-center gap-2 text-sm font-bold text-slate-600 hover:text-amber-600 border border-slate-200 hover:border-amber-200 hover:bg-amber-50 rounded-xl py-2.5 transition-all"
                                >
                                    <Users size={16} /> {t.placeStudents} · {countIn(cls.id)}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">
                        <Sun size={48} className="mx-auto mb-4 opacity-10" />
                        <p className="font-medium">{t.summerNoClasses}</p>
                    </div>
                )
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <h3 className="text-sm font-bold text-slate-700 px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                        <Table2 size={16} className="text-amber-500" /> {t.summerStatusTitle}
                        <span className="text-xs font-normal text-slate-400">({placedStudents.length})</span>
                    </h3>
                    {placedStudents.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wide border-b border-slate-100">
                                        <th className="px-5 py-3">{t.colStudent}</th>
                                        <th className="px-5 py-3">{t.colGrade}</th>
                                        <th className="px-5 py-3">{t.colSummerClass}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {placedStudents.map((s) => (
                                        <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                                            <td className="px-5 py-3 font-bold text-slate-800">{s.name}</td>
                                            <td className="px-5 py-3 text-slate-500">{s.grade || '—'}</td>
                                            <td className="px-5 py-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {s.summerClassIds.filter((id) => classNameById[id]).map((id) => (
                                                        <span key={id} className="text-[11px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">
                                                            {classNameById[id].name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-16 text-center text-slate-400">
                            <Users size={40} className="mx-auto mb-3 opacity-10" />
                            <p className="font-medium">{t.summerNoStudents}</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <SummerClassModal
                    editing={editing}
                    teachers={teachers}
                    gradeOptions={gradeOptions}
                    t={t}
                    onClose={() => { setShowModal(false); setEditing(null); }}
                    onSubmit={handleSubmit}
                />
            )}

            {placing && (
                <SummerPlacementModal
                    cls={placing}
                    students={students}
                    t={t}
                    onClose={() => setPlacing(null)}
                    onUpdateStudent={onUpdateStudent}
                />
            )}
        </div>
    );
}
