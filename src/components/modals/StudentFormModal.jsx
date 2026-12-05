import React, { useState, useEffect } from 'react';
import { X, User, Upload, AlertCircle } from 'lucide-react';
import { validateStudent } from '../../utils/validation';

const StudentFormModal = ({ t, selectedStudent, classes = [], existingStudents = [], onClose, onSave }) => {
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: '',
        photo: null,
        birthDate: '',
        gender: 'male',
        school: '',
        grade: '',
        phone: '',
        parentName: '',
        parentPhone: '',
        parentRelation: 'Mother',
        address: '',
        note: '',
        status: 'active',
        joinDate: new Date().toISOString().slice(0, 10),
        pin: '',
        classIds: []
    });

    useEffect(() => {
        if (selectedStudent) {
            setFormData({ ...selectedStudent });
        }
    }, [selectedStudent]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // 사용자가 고치기 시작하면 해당 필드 오류는 즉시 걷는다.
        setErrors(prev => {
            if (!prev[field]) return prev;
            const { [field]: _removed, ...rest } = prev;
            return rest;
        });
    };

    const FieldError = ({ field }) => (
        errors[field]
            ? <p className="mt-1.5 text-xs font-bold text-red-500 flex items-center gap-1">
                <AlertCircle size={12} className="flex-shrink-0" /> {errors[field]}
            </p>
            : null
    );

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Compress Image Logic
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    // Max dimensions
                    const MAX_WIDTH = 400;
                    const MAX_HEIGHT = 400;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    // Compress to JPEG with 0.7 quality
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);

                    // Basic check to ensure it's not too huge even after compression (rare)
                    if (dataUrl.length > 800000) {
                        alert("Image is still too large. Please use a smaller image.");
                        return;
                    }

                    setFormData(prev => ({ ...prev, photo: dataUrl }));
                };
            };
        }
    };

    const toggleClass = (classId) => {
        setFormData(prev => {
            const currentIds = prev.classIds || [];
            if (currentIds.includes(classId)) {
                return { ...prev, classIds: currentIds.filter(id => id !== classId) };
            } else {
                return { ...prev, classIds: [...currentIds, classId] };
            }
        });
    };

    const handleGeneratePin = () => {
        // Simple 4-digit PIN generation
        const pin = Math.floor(1000 + Math.random() * 9000).toString();
        handleChange('pin', pin);
    };

    const handleSubmit = () => {
        // 저장 직전이 마지막 방어선. PIN 이 비거나 중복이면 키오스크 출결이 오작동한다.
        const { isValid, errors: found } = validateStudent(formData, existingStudents, !!selectedStudent);
        setErrors(found);
        if (!isValid) return;

        onSave(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] border border-slate-200">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                    <h3 className="text-xl font-bold text-slate-800">{t.modalStudentTitle}</h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* Photo & Basic Info */}
                    <div className="flex flex-col sm:flex-row gap-8">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-32 h-32 rounded-full bg-slate-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center relative group">
                                {formData.photo ? (
                                    <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={48} className="text-slate-300" />
                                )}
                                <label className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center cursor-pointer">
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                    <Upload className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                </label>
                            </div>
                            <span className="text-xs font-bold text-slate-400">{t.labelPhoto}</span>
                            {formData.pin && (
                                <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-mono font-bold text-slate-600 border border-slate-200">
                                    PIN: {formData.pin}
                                </div>
                            )}
                        </div>

                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="col-span-1 sm:col-span-2">
                                <label className="label-text">{t.labelName}</label>
                                <input type="text" className="input-field" value={formData.name} onChange={e => handleChange('name', e.target.value)} />
                                <FieldError field="name" />
                            </div>
                            <div>
                                <label className="label-text">{t.labelDob}</label>
                                <input type="date" className="input-field" value={formData.birthDate} onChange={e => handleChange('birthDate', e.target.value)} />
                            </div>
                            <div>
                                <label className="label-text">{t.labelGender}</label>
                                <select className="input-field" value={formData.gender} onChange={e => handleChange('gender', e.target.value)}>
                                    <option value="male">{t.genderMale}</option>
                                    <option value="female">{t.genderFemale}</option>
                                </select>
                            </div>
                            <div>
                                <label className="label-text">{t.labelSchool}</label>
                                <input type="text" className="input-field" placeholder="ex. SIS 5" value={formData.school} onChange={e => handleChange('school', e.target.value)} />
                            </div>
                            <div>
                                <label className="label-text">Grade</label>
                                <select className="input-field" value={formData.grade} onChange={e => handleChange('grade', e.target.value)}>
                                    <option value="">Select Grade</option>
                                    {[1, 2, 3, 4, 5, 6, 7].map(g => (
                                        <option key={g} value={`Grade ${g}`}>Grade {g}</option>
                                    ))}
                                    <option value="Kinder">Kinder</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="col-span-1 sm:col-span-2">
                                <label className="label-text">{t.labelPhone}</label>
                                <input type="text" className="input-field" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
                                <FieldError field="phone" />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                            <span className="w-1 h-4 bg-purple-400 rounded-full"></span> {t.parentInfo}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className="label-text">{t.labelParentName}</label>
                                <input type="text" className="input-field" value={formData.parentName} onChange={e => handleChange('parentName', e.target.value)} />
                            </div>
                            <div>
                                <label className="label-text">{t.labelParentRelation}</label>
                                <select className="input-field" value={formData.parentRelation} onChange={e => handleChange('parentRelation', e.target.value)}>
                                    <option value="Mother">Mother</option>
                                    <option value="Father">Father</option>
                                    <option value="Grandparent">Grandparent</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="col-span-1 sm:col-span-2">
                                <label className="label-text">Parent Phone</label>
                                <input type="text" className="input-field" value={formData.parentPhone} onChange={e => handleChange('parentPhone', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                            <span className="w-1 h-4 bg-green-400 rounded-full"></span> {t.academicInfo}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className="label-text">{t.labelJoinDate}</label>
                                <input type="date" className="input-field" value={formData.joinDate} onChange={e => handleChange('joinDate', e.target.value)} />
                            </div>
                            <div>
                                <label className="label-text">{t.labelStatus}</label>
                                <select className="input-field" value={formData.status} onChange={e => handleChange('status', e.target.value)}>
                                    <option value="active">{t.statusActive}</option>
                                    <option value="paused">{t.statusPaused}</option>
                                    <option value="out">{t.statusOut}</option>
                                </select>
                            </div>
                            <div className="col-span-1 sm:col-span-2">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="label-text">{t.labelPin}</label>
                                    <button onClick={handleGeneratePin} className="text-xs font-bold text-purple-500 hover:text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">
                                        {t.btnAutoPin}
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={4}
                                    className="input-field font-mono tracking-widest text-center font-bold"
                                    value={formData.pin}
                                    onChange={e => handleChange('pin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                                />
                                <FieldError field="pin" />
                            </div>
                            <div className="col-span-1 sm:col-span-2">
                                <label className="label-text">{t.labelNote}</label>
                                <textarea className="input-field h-24 resize-none" value={formData.note} onChange={e => handleChange('note', e.target.value)}></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                            <span className="w-1 h-4 bg-blue-400 rounded-full"></span> {t.assignedClasses || 'Assigned Classes'}
                        </h4>
                        {classes && classes.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {classes.map(cls => (
                                    <div
                                        key={cls.id}
                                        onClick={() => toggleClass(cls.id)}
                                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${(formData.classIds || []).includes(cls.id)
                                            ? 'bg-blue-50 border-blue-300 shadow-sm'
                                            : 'bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${(formData.classIds || []).includes(cls.id) ? 'bg-blue-500 border-blue-500' : 'bg-white border-slate-300'
                                            }`}>
                                            {(formData.classIds || []).includes(cls.id) && <span className="text-white text-xs font-bold">✓</span>}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-700">{cls.name}</p>
                                            <p className="text-xs text-slate-400">{cls.startTime} ({cls.days?.join(', ')})</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">No classes available.</p>
                        )}
                    </div>
                </div>

                <div className="p-6 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex gap-3 justify-end">
                    <button onClick={onClose} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-200 rounded-xl transition-colors">{t.btnCancel}</button>
                    <button onClick={handleSubmit} className="px-6 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 shadow-lg shadow-slate-200 transition-all">{t.btnSave}</button>
                </div>
            </div>
            <style>{`
                .label-text {
                    display: block;
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: #64748b;
                    margin-bottom: 0.5rem;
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
                    border-color: #c084fc;
                    box-shadow: 0 0 0 3px #f3e8ff;
                }
            `}</style>
        </div>
    );
};

export default StudentFormModal;
