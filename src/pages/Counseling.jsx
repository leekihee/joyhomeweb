import React, { useState, useEffect } from 'react';
import { Plus, ArrowRight, Search } from 'lucide-react';
import CounselingFormModal from '../components/modals/CounselingFormModal';

const Counseling = ({ counseling, students, t, onAdd }) => {
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.school && s.school.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    useEffect(() => {
        if (!selectedStudentId && filteredStudents.length > 0) {
            setSelectedStudentId(filteredStudents[0].id);
        }
    }, [filteredStudents, selectedStudentId]);

    const selectedStudent = students.find(s => s.id === selectedStudentId);
    const logs = counseling.filter(c => c.studentId === selectedStudentId).sort((a, b) => new Date(b.date) - new Date(a.date));

    const handleAddClick = () => {
        setShowModal(true);
    };

    const handleSaveLog = (newLog) => {
        onAdd({
            studentId: selectedStudentId,
            ...newLog
        });
        setShowModal(false);
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3 bg-white rounded-2xl shadow-sm border border-slate-300 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">{t.students} <span className="text-slate-400 text-xs font-normal">({filteredStudents.length})</span></h3>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder={t.searchPlaceholder || "Search..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-pink-300 transition-all"
                        />
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filteredStudents.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setSelectedStudentId(s.id)}
                            className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-all ${selectedStudentId === s.id
                                ? 'bg-pink-50 border border-pink-200 shadow-sm'
                                : 'hover:bg-slate-50 border border-transparent'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border ${selectedStudentId === s.id ? 'bg-pink-100 text-pink-600 border-pink-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                {s.photo ? (
                                    <img src={s.photo} alt={s.name} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    s.name[0]
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className={`text-sm font-bold ${selectedStudentId === s.id ? 'text-pink-600' : 'text-slate-700'}`}>{s.name}</p>
                                <p className="text-xs text-slate-400 truncate">{s.grade} • {s.school}</p>
                            </div>
                        </button>
                    ))}
                    {filteredStudents.length === 0 && <p className="text-center text-slate-400 py-8 text-sm">No students found.</p>}
                </div>
            </div>

            <div className="md:w-2/3 flex flex-col h-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        {selectedStudent ? `${selectedStudent.name} - ${t.timelineTitle}` : t.timelineTitle}
                    </h2>
                    <button
                        onClick={handleAddClick}
                        disabled={!selectedStudent}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-green-100 flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Plus size={18} /> {t.newCounselBtn}
                    </button>
                </div>

                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-300 p-6 overflow-y-auto relative">
                    {selectedStudent ? (
                        <div className="relative pl-4">
                            {/* Vertical Line */}
                            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-100"></div>

                            <div className="space-y-8">
                                {logs.map(log => (
                                    <div key={log.id} className="relative pl-10">
                                        {/* Dot */}
                                        <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-white border-4 border-pink-300 shadow-sm z-10 transform -translate-x-1/2"></div>

                                        <div className="mb-2 flex items-center gap-2 flex-wrap">
                                            <span className="text-xs font-bold text-slate-400 font-mono tracking-tight">{log.date}</span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-50 text-purple-600 border border-purple-100 tracking-wide">
                                                {t[`type${log.type.charAt(0).toUpperCase() + log.type.slice(1)}`] || log.type}
                                            </span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-50 text-slate-500 border border-slate-200 tracking-wide">
                                                {t[`method${log.method.charAt(0).toUpperCase() + log.method.slice(1)}`] || log.method}
                                            </span>
                                        </div>

                                        <div className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-purple-200 hover:shadow-md transition-all group">
                                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{log.content}</p>

                                            {log.nextAction && (
                                                <div className="mt-4 pt-3 border-t border-slate-50">
                                                    <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
                                                        <ArrowRight size={14} className="text-red-400" /> {t.labelNextAction}: <span className="font-normal text-slate-600 bg-red-50 px-2 py-0.5 rounded">{log.nextAction}</span>
                                                    </p>
                                                </div>
                                            )}

                                            <div className="mt-3 flex justify-end">
                                                <p className="text-xs text-slate-300 group-hover:text-slate-400 font-medium transition-colors">Counselor: {log.counselor}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {logs.length === 0 && (
                                    <div className="text-center py-20">
                                        <p className="text-slate-300 font-medium">No counseling records yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-400">
                            Select a student to view records.
                        </div>
                    )}
                </div>
            </div>

            {showModal && (
                <CounselingFormModal
                    t={t}
                    onClose={() => setShowModal(false)}
                    onSave={handleSaveLog}
                />
            )}
        </div>
    );
};

export default Counseling;
