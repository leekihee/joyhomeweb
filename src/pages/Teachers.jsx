import React, { useState } from 'react';
import { Plus, Trash2, GraduationCap, X, Edit, Phone, Mail } from 'lucide-react';

const Teachers = ({ teachers, classes, t, onAdd, onUpdate, onDelete }) => {
    const [showModal, setShowModal] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState(null);
    const [newTeacher, setNewTeacher] = useState({ name: '', subject: '', phone: '', email: '' });

    const handleEdit = (teacher) => {
        setEditingTeacher(teacher);
        setNewTeacher(teacher);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this teacher?')) onDelete(id);
    };

    const handleAddClick = () => {
        setNewTeacher({ name: '', subject: '', phone: '', email: '' });
        setEditingTeacher(null);
        setShowModal(true);
    };

    const handleSubmit = () => {
        if (editingTeacher) {
            onUpdate(newTeacher);
        } else {
            onAdd(newTeacher);
        }
        setShowModal(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.teachers} <span className="text-slate-400 text-lg font-medium ml-2">{teachers.length}</span></h2>
                <button onClick={handleAddClick} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-300 flex items-center gap-2 transition-all">
                    <Plus size={18} /> {t.newTeacherBtn}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teachers.map(teacher => {
                    const assignedClasses = classes.filter(c => c.teacherId === teacher.id);
                    return (
                        <div key={teacher.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-300 hover:shadow-md transition-shadow group flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                                    <GraduationCap size={24} />
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(teacher)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"><Edit size={16} /></button>
                                    <button onClick={() => handleDelete(teacher.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h3 className="text-lg font-bold text-slate-800">{teacher.name}</h3>
                                <p className="text-sm font-medium text-purple-500">{teacher.subject}</p>
                            </div>

                            <div className="space-y-2 mb-6 flex-1">
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Phone size={14} className="text-slate-400" /> {teacher.phone}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Mail size={14} className="text-slate-400" /> {teacher.email}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">{t.assignedClasses}</p>
                                <div className="flex flex-wrap gap-2">
                                    {assignedClasses.length > 0 ? assignedClasses.map(c => (
                                        <span key={c.id} className="px-2 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600 border border-slate-200">
                                            {c.name}
                                        </span>
                                    )) : <span className="text-xs text-slate-400 italic">No classes assigned</span>}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-800">{editingTeacher ? 'Edit Teacher' : t.newTeacherBtn}</h3>
                            <button onClick={() => setShowModal(false)}><X className="text-slate-400" /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">{t.labelTeacherName}</label>
                                <input className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-purple-400 transition-colors" value={newTeacher.name} onChange={e => setNewTeacher({ ...newTeacher, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">{t.labelSubject}</label>
                                <input className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-purple-400 transition-colors" value={newTeacher.subject} onChange={e => setNewTeacher({ ...newTeacher, subject: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">{t.labelPhone}</label>
                                <input className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-purple-400 transition-colors" value={newTeacher.phone} onChange={e => setNewTeacher({ ...newTeacher, phone: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Email</label>
                                <input className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-purple-400 transition-colors" value={newTeacher.email} onChange={e => setNewTeacher({ ...newTeacher, email: e.target.value })} />
                            </div>
                            <button onClick={handleSubmit} className="w-full bg-slate-800 text-white font-bold py-3.5 rounded-xl shadow-lg mt-4 hover:bg-slate-900 transition-colors">{t.btnSave}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Teachers;
