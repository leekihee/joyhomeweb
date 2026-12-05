import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';

const CounselingFormModal = ({ t, initialData, onClose, onSave }) => {
    const [formData, setFormData] = useState(initialData || {
        date: new Date().toISOString().slice(0, 10),
        counselor: 'Admin',
        target: 'parent',
        method: 'phone',
        type: 'academic',
        content: '',
        nextAction: ''
    });

    const handleSubmit = () => {
        if (!formData.content) return;
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <MessageSquare size={24} className="text-green-500" /> {t.modalCounselTitle}
                </h3>

                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="label-text">{t.labelCounselDate}</label>
                            <input type="date" className="input-field" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                        </div>
                        <div>
                            <label className="label-text">{t.labelCounselor}</label>
                            <input type="text" className="input-field" value={formData.counselor} onChange={e => setFormData({ ...formData, counselor: e.target.value })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="label-text">{t.labelTarget}</label>
                            <select className="input-field" value={formData.target} onChange={e => setFormData({ ...formData, target: e.target.value })}>
                                <option value="student">{t.targetStudent}</option>
                                <option value="parent">{t.targetParent}</option>
                                <option value="both">{t.targetBoth}</option>
                            </select>
                        </div>
                        <div>
                            <label className="label-text">{t.labelCounselMethod}</label>
                            <select className="input-field" value={formData.method} onChange={e => setFormData({ ...formData, method: e.target.value })}>
                                <option value="phone">{t.methodPhone}</option>
                                <option value="visit">{t.methodVisit}</option>
                                <option value="message">{t.methodMessage}</option>
                                <option value="online">{t.methodOnline}</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="label-text">{t.labelType}</label>
                        <select className="input-field" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                            <option value="academic">{t.typeAcademic}</option>
                            <option value="attitude">{t.typeAttitude}</option>
                            <option value="relationship">{t.typeRelationship}</option>
                            <option value="career">{t.typeCareer}</option>
                            <option value="attendance">{t.typeAttendance}</option>
                            <option value="payment">{t.typePayment}</option>
                        </select>
                    </div>

                    <div>
                        <label className="label-text">{t.labelContent}</label>
                        <textarea
                            className="input-field h-32 resize-none"
                            placeholder="Record details here..."
                            value={formData.content}
                            onChange={e => setFormData({ ...formData, content: e.target.value })}
                        ></textarea>
                    </div>

                    <div>
                        <label className="label-text">{t.labelNextAction}</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Next steps or action plan"
                            value={formData.nextAction}
                            onChange={e => setFormData({ ...formData, nextAction: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8 border-t border-slate-100 pt-5">
                    <button onClick={onClose} className="px-5 py-2.5 text-slate-500 hover:bg-slate-100 rounded-xl font-bold text-sm transition-colors">{t.btnCancel}</button>
                    <button onClick={handleSubmit} className="px-5 py-2.5 bg-green-500 text-white hover:bg-green-600 rounded-xl font-bold text-sm shadow-md shadow-green-100 transition-all">{t.btnSave}</button>
                </div>
            </div>
            <style>{`
            .label-text {
                display: block;
                font-size: 0.75rem;
                font-weight: 700;
                color: #64748b;
                margin-bottom: 0.5rem;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }
            .input-field {
                width: 100%;
                padding: 0.75rem 1rem;
                border-radius: 0.75rem;
                border: 1px solid #cbd5e1;
                outline: none;
                font-size: 0.875rem;
                color: #334155;
                font-weight: 500;
                transition: all 0.2s;
                background-color: #fff;
            }
            .input-field:focus {
                border-color: #4ade80;
                box-shadow: 0 0 0 3px #dcfce7;
            }
        `}</style>
        </div>
    );
};

export default CounselingFormModal;
