import React from 'react';
import { Users, X } from 'lucide-react';

const ClassStudentListModal = ({ cls, students, t, onClose }) => {
    // 해당 수업에 등록된 학생 필터링
    const enrolledStudents = students.filter(s => s.status === 'active' && s.classIds && s.classIds.includes(cls.id));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl p-6 flex flex-col max-h-[90vh] border border-slate-200">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <Users size={24} className="text-purple-600" /> {t.classStudentsTitle}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1 font-medium">{cls.name} <span className="text-slate-300">|</span> {enrolledStudents.length} Students</p>
                    </div>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {enrolledStudents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {enrolledStudents.map(s => (
                                <div key={s.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-purple-200 transition-all group">
                                    <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden border border-slate-200 group-hover:border-purple-300 flex items-center justify-center text-slate-400">
                                        {s.photo ? (
                                            <img src={s.photo} alt={s.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <Users size={20} />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 text-lg group-hover:text-purple-700 transition-colors">{s.name}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{s.grade}</span>
                                            <span>{s.school}</span>
                                        </div>
                                        <span className="text-xs text-slate-400 mt-0.5 capitalize">{s.gender === 'male' ? t.genderMale : t.genderFemale}</span>

                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                            <Users size={48} className="mx-auto mb-4 opacity-10" />
                            <p className="font-medium">{t.noEnrolledStudents}</p>
                        </div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-100 mt-4 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors">
                        {t.btnClose}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ClassStudentListModal;
