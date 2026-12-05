import React, { useState } from 'react';
import { BookOpen, Trash2, Edit, User, Calendar, Clock, DollarSign, Users, AlertCircle, X, Plus, List, CalendarDays, Copy, Layers, FileUp, FileDown, Globe } from 'lucide-react';
import { formatSchedule } from '../utils/formatters';
import ClassStudentListModal from '../components/modals/ClassStudentListModal';
import TuitionModal from '../components/modals/TuitionModal';
import NewTermModal from '../components/modals/NewTermModal';

const Classes = ({ classes, teachers, students, attendance, t, lang, onAdd, onUpdate, onDelete, onUpdateStudent }) => {
    const [activeTab, setActiveTab] = useState('active'); // 'active' | 'ended'
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'timetable'
    const [showModal, setShowModal] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [viewingClass, setViewingClass] = useState(null);
    const [tuitionClass, setTuitionClass] = useState(null);
    const [showNewTerm, setShowNewTerm] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        yearMonth: new Date().toISOString().slice(0, 7), // YYYY-MM
        type: 'period', // 'period' | 'session'
        teacherId: '',
        days: [],
        startTime: '',
        endTime: '',
        feePerSession: 0,
        minParticipation: 80,
        status: 'active',
        isPublic: false // 홈페이지 공개 여부 (공개 시 이름+시간만 노출)
    });

    const getEnrolledCount = (classId) => {
        return students.filter(s => s.status === 'active' && s.classIds && s.classIds.includes(classId)).length;
    };

    const handleAddClick = () => {
        setEditingClass(null);
        setFormData({
            name: '',
            yearMonth: new Date().toISOString().slice(0, 7),
            type: 'period',
            teacherId: teachers[0]?.id || '',
            days: [],
            startTime: '09:00',
            endTime: '11:00',
            schedule: {}, // { Mon: { start: '09:00', end: '11:00' } }
            feePerSession: 0,
            minParticipation: 80,
            status: 'active',
            isPublic: false
        });
        setShowModal(true);
    };

    const handleEditClick = (cls) => {
        setEditingClass(cls);

        // Backward compatibility: Create schedule from legacy flat structure if missing
        let schedule = cls.schedule || {};
        if (Object.keys(schedule).length === 0 && cls.days && cls.days.length > 0) {
            cls.days.forEach(day => {
                schedule[day] = { start: cls.startTime, end: cls.endTime };
            });
        }

        setFormData({
            ...cls,
            yearMonth: cls.yearMonth || new Date().toISOString().slice(0, 7),
            schedule: schedule
        });
        setShowModal(true);
    };

    const handleDeleteClick = (id) => {
        if (window.confirm(t.msgDeleteClassConfirm)) {
            onDelete(id);
        }
    };

    const handleEndClassClick = (cls) => {
        if (window.confirm(t.msgEndClassConfirm)) {
            onUpdate({ ...cls, status: 'ended' });
        }
    };

    const handleCopyClass = async (cls) => {
        const currentMonth = new Date().toISOString().slice(0, 7);
        if (!window.confirm(`Copy "${cls.name}" to current month (${currentMonth})?\n\nThis will create a new class and enroll all currently active students from the old class.`)) return;

        try {
            // 1. Create New Class
            // Exclude ID to let DB generate new one. Set status active. Set new Month.
            const { id, ...rest } = cls;
            const newClassData = {
                ...rest,
                yearMonth: currentMonth,
                status: 'active',
                name: cls.name // Keep name same
            };

            const newDoc = await onAdd(newClassData);

            // Check if we got an object (demo) or ref (firestore)
            const newClassId = newDoc.id;

            if (!newClassId) {
                alert("Error creating class: ID not found.");
                return;
            }

            // 2. Enroll Students
            const enrolledStudents = students.filter(s => s.status === 'active' && s.classIds && s.classIds.includes(cls.id));
            let enrolledCount = 0;

            for (const student of enrolledStudents) {
                const updatedClassIds = [...(student.classIds || []), newClassId];
                // Avoid duplicates just in case
                const uniqueClassIds = [...new Set(updatedClassIds)];

                await onUpdateStudent({
                    ...student,
                    classIds: uniqueClassIds
                });
                enrolledCount++;
            }

            alert(`Class copied successfully!\n${enrolledCount} students enrolled automatically.`);
            setActiveTab('active');
        } catch (error) {
            console.error("Copy failed", error);
            alert("Failed to copy class. Please try again.");
        }
    };

    const handleSubmit = () => {
        // Flatten schedule for legacy fields compatibility
        const days = Object.keys(formData.schedule || {});

        // Find earliest start and latest end for representational purposes if needed, 
        // or just take the first one found.
        let startTime = '';
        let endTime = '';

        if (days.length > 0) {
            const firstDay = days[0];
            startTime = formData.schedule[firstDay].start;
            endTime = formData.schedule[firstDay].end;
        }

        const dataToSave = {
            ...formData,
            days,
            startTime,
            endTime,
            isPublic: !!formData.isPublic // legacy 수업엔 필드가 없으므로 boolean 으로 정규화 (undefined 저장 방지)
        };

        if (editingClass) {
            onUpdate(dataToSave);
        } else {
            onAdd(dataToSave);
        }
        setShowModal(false);
    };

    const handleExportCSV = () => {
        const headers = ['Name', 'Month', 'Teacher', 'Type', 'Status', 'Fee', 'Min %', 'Schedule Details'];
        const rows = classes.map(c => {
            const teacherName = teachers.find(t => t.id === c.teacherId)?.name || '';

            // Format schedule as readable string: "Mon: 09:00-11:00, Wed: 10:00-12:00"
            let scheduleStr = '';
            if (c.schedule && Object.keys(c.schedule).length > 0) {
                scheduleStr = Object.entries(c.schedule)
                    .map(([day, time]) => `${day}: ${time.start}-${time.end}`)
                    .join(', ');
            } else if (c.days && c.days.length > 0) {
                // Legacy fallback
                scheduleStr = c.days.map(d => `${d}: ${c.startTime}-${c.endTime}`).join(', ');
            }

            return [
                c.name,
                c.yearMonth,
                teacherName,
                c.type,
                c.status,
                c.feePerSession,
                c.minParticipation,
                scheduleStr
            ];
        });

        const csvContent = [
            '\uFEFF' + headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `classes_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        let headers = [];
        let dataRows = [];

        try {
            if (file.name.match(/\.(xlsx|xls)$/)) {
                // 엑셀 파서는 실제로 엑셀을 올릴 때만 내려받는다 (초기 번들에서 제외).
                const XLSX = await import('xlsx');
                const data = await file.arrayBuffer();
                const workbook = XLSX.read(data);
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                if (rows.length < 2) return;
                headers = rows[0].map(h => String(h).trim().toLowerCase());
                dataRows = rows.slice(1);
            } else {
                // CSV Parsing
                const readFile = (f, enc) => new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = e => resolve(e.target.result);
                    reader.onerror = reject;
                    reader.readAsText(f, enc);
                });

                let text = await readFile(file, 'UTF-8');
                // Simple BOM check/removal if needed, though usually handled by readAsText

                const lines = text.split('\n');
                if (lines.length < 2) return;

                // Flexible CSV parser
                const parseCSVLine = (line) => {
                    const values = [];
                    let current = '';
                    let inQuote = false;
                    for (let i = 0; i < line.length; i++) {
                        const char = line[i];
                        if (char === '"') inQuote = !inQuote;
                        else if (char === ',' && !inQuote) {
                            values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
                            current = '';
                        } else current += char;
                    }
                    values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
                    return values;
                };

                headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
                dataRows = lines.slice(1).map(line => line.trim() ? parseCSVLine(line) : null).filter(r => r);
            }

            // Map headers
            const getInd = (keys) => headers.findIndex(h => keys.some(k => h.includes(k)));

            const idx = {
                name: getInd(['name']),
                yearMonth: getInd(['month', 'year']),
                teacher: getInd(['teacher', 'instructor']),
                type: getInd(['type']),
                status: getInd(['status']),
                fee: getInd(['fee', 'price', 'cost']),
                min: getInd(['min', 'participation']),
                schedule: getInd(['schedule', 'days'])
            };

            let successCount = 0;

            for (const values of dataRows) {
                const getValue = (key) => {
                    const i = idx[key];
                    return i !== -1 && values[i] !== undefined ? values[i] : '';
                };

                const name = getValue('name');
                if (!name) continue;

                // Lookup Teacher
                const teacherName = getValue('teacher');
                const teacherObj = teachers.find(t => t.name.toLowerCase() === String(teacherName).toLowerCase());
                const teacherId = teacherObj ? teacherObj.id : '';

                // Parse Schedule
                const scheduleRaw = getValue('schedule');
                const schedule = {};
                // Expected format: "Mon: 09:00-11:00, Wed: 10:00-12:00"
                if (scheduleRaw) {
                    const parts = String(scheduleRaw).split(',');
                    parts.forEach(part => {
                        // Regex to capture "Day: Start-End"
                        // Handles "Mon:09:00-11:00" or "Mon: 09:00 - 11:00"
                        const match = part.match(/([A-Za-z]{3})\s*:\s*(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
                        if (match) {
                            const [_, day, start, end] = match;
                            // Basic validation for day
                            const validDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                            const cleanDay = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
                            if (validDays.includes(cleanDay)) {
                                schedule[cleanDay] = { start, end };
                            }
                        }
                    });
                }

                // Fallback for days/times if schedule is empty? 
                // Using the first entry of schedule for global start/end
                const days = Object.keys(schedule);
                let startTime = '09:00';
                let endTime = '11:00';
                if (days.length > 0) {
                    startTime = schedule[days[0]].start;
                    endTime = schedule[days[0]].end;
                }

                const newClass = {
                    name: name,
                    yearMonth: getValue('yearMonth') || new Date().toISOString().slice(0, 7),
                    teacherId: teacherId,
                    type: (getValue('type') || 'period').toLowerCase(),
                    status: (getValue('status') || 'active').toLowerCase(),
                    feePerSession: Number(getValue('fee')) || 0,
                    minParticipation: Number(getValue('min')) || 80,
                    days: days,
                    startTime: startTime,
                    endTime: endTime,
                    schedule: schedule
                };

                await onAdd(newClass);
                successCount++;
            }

            alert(`Successfully imported ${successCount} classes.`);

        } catch (err) {
            console.error("Import Error", err);
            alert("Failed to import classes. Please check the file format.");
        }
    };

    const toggleDaySchedule = (day) => {
        setFormData(prev => {
            const newSchedule = { ...(prev.schedule || {}) };
            if (newSchedule[day]) {
                delete newSchedule[day];
            } else {
                // Default new day to existing general time or default
                newSchedule[day] = {
                    start: prev.startTime || '09:00',
                    end: prev.endTime || '11:00'
                };
            }
            return { ...prev, schedule: newSchedule };
        });
    };

    const updateDayTime = (day, field, value) => {
        setFormData(prev => ({
            ...prev,
            schedule: {
                ...prev.schedule,
                [day]: {
                    ...prev.schedule[day],
                    [field]: value
                }
            }
        }));
    };

    // Filter Logic
    const activeClasses = classes.filter(c => c.status !== 'ended');
    const endedClasses = classes.filter(c => c.status === 'ended');

    // Group Ended Classes by Month
    const groupedEndedClasses = endedClasses.reduce((acc, cls) => {
        const month = cls.yearMonth || 'Unknown Date';
        if (!acc[month]) acc[month] = [];
        acc[month].push(cls);
        return acc;
    }, {});

    // Sort months descending
    const sortedMonths = Object.keys(groupedEndedClasses).sort().reverse();

    // Timetable Helpers
    // Timetable Helpers
    const START_HOUR = 6;
    const END_HOUR = 22;
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => i + START_HOUR);

    const getMinutes = (time) => {
        if (!time) return 0;
        const [h, m] = time.split(':').map(Number);
        return h * 60 + m;
    };

    const renderClassCard = (cls, isEnded = false) => {
        const teacherName = teachers.find(t => t.id === cls.teacherId)?.name || 'Unknown';
        const enrolledCount = getEnrolledCount(cls.id);

        let scheduleText = '';
        if (cls.schedule && Object.keys(cls.schedule).length > 0) {
            // Check if all times are the same
            const days = Object.keys(cls.schedule);
            const first = cls.schedule[days[0]];
            const allSame = days.every(d => cls.schedule[d].start === first.start && cls.schedule[d].end === first.end);

            if (allSame) {
                scheduleText = formatSchedule(days, first.start, first.end);
            } else {
                scheduleText = 'Varied Schedule'; // Or loop to show detail if space permits
            }
        } else {
            // Legacy fallback
            scheduleText = formatSchedule(cls.days, cls.startTime, cls.endTime);
        }

        return (
            <div key={cls.id} className={`bg-white rounded-2xl shadow-sm border ${isEnded ? 'border-slate-200 bg-slate-50' : 'border-slate-300'} p-6 hover:shadow-md transition-all flex flex-col h-full group`}>
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-xl ${isEnded ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600'}`}>
                        <BookOpen size={24} />
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Copy Button for Ended Classes */}
                        {isEnded && (
                            <button
                                onClick={() => handleCopyClass(cls)}
                                className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Copy and Renew Class"
                            >
                                <Copy size={16} />
                            </button>
                        )}

                        {!isEnded && (
                            <button onClick={() => handleEditClick(cls)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"><Edit size={16} /></button>
                        )}
                        <button onClick={() => handleDeleteClick(cls.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                </div>

                <div className="mb-1">
                    <h3 className="text-xl font-bold text-slate-800">{cls.name}</h3>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {cls.yearMonth && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                                {cls.yearMonth}
                            </span>
                        )}
                        {cls.isPublic && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-600 px-1.5 py-0.5 rounded border border-green-200">
                                <Globe size={10} /> {t.badgePublic}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 font-medium mt-1">
                    <User size={14} className="text-slate-400" /> {teacherName}
                </div>

                <div className="space-y-3 mb-6 flex-1">
                    <div className="flex flex-col gap-1 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-slate-400" />
                            <span className="font-medium">{scheduleText}</span>
                        </div>
                        {/* If varied, maybe show a mini list? */}
                        {scheduleText === 'Varied Schedule' && cls.schedule && (
                            <div className="pl-6 text-xs text-slate-500 space-y-0.5 mt-1">
                                {Object.entries(cls.schedule)
                                    .sort(([dayA], [dayB]) => {
                                        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                                        return days.indexOf(dayA) - days.indexOf(dayB);
                                    })
                                    .map(([d, t]) => {
                                        // Format time to 12h AM/PM
                                        const formatTime = (timeStr) => {
                                            if (!timeStr) return '';
                                            let [h, m] = timeStr.split(':');
                                            h = parseInt(h);
                                            const ampm = h >= 12 ? 'PM' : 'AM';
                                            h = h % 12;
                                            h = h ? h : 12;
                                            return `${h}:${m} ${ampm}`;
                                        };
                                        return (
                                            <div key={d} className="flex justify-between">
                                                <span className="font-bold w-8">{d}</span>
                                                <span>{formatTime(t.start)} - {formatTime(t.end)}</span>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                    <div className="flex justify-between items-center text-sm text-slate-600 px-1">
                        <div className="flex items-center gap-2">
                            <span>{parseInt(cls.feePerSession).toLocaleString()} VND/{cls.type === 'period' ? 'month' : 'session'}</span>
                        </div>
                        <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded border border-purple-100 uppercase font-bold text-[10px]">
                            {cls.type === 'period' ? 'MONTHLY FLAT' : cls.type.toUpperCase()}
                        </span>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3 mt-auto">
                    <button
                        onClick={() => setViewingClass(cls)}
                        className="text-sm font-bold text-slate-500 hover:text-purple-600 flex items-center gap-2 transition-colors"
                    >
                        <Users size={16} /> {enrolledCount}
                    </button>

                    <button
                        onClick={() => setTuitionClass(cls)}
                        className="text-sm font-bold text-slate-500 hover:text-green-600 flex items-center gap-2 transition-colors"
                    >
                        <DollarSign size={16} /> {t.tuitionFee || 'Tuition'}
                    </button>

                    <div className="flex-1"></div>

                    {!isEnded && (
                        <button
                            onClick={() => handleEndClassClick(cls)}
                            className="text-xs font-bold text-red-400 hover:text-red-600 border border-red-100 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all"
                        >
                            {t.btnEndClass}
                        </button>
                    )}
                    {isEnded && <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">Ended</span>}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.classes}</h2>

                    {/* View Toggles */}
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <List size={14} /> List
                        </button>
                        <button
                            onClick={() => setViewMode('timetable')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'timetable' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <CalendarDays size={14} /> Timetable
                        </button>
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button
                            onClick={() => setActiveTab('active')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'active' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {t.tabActiveClasses}
                        </button>
                        <button
                            onClick={() => setActiveTab('ended')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'ended' ? 'bg-white text-slate-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {t.tabEndedClasses}
                        </button>
                    </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <label className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg cursor-pointer transition-colors bg-white shadow-sm border border-slate-200" title={t.btnImport}>
                        <FileUp size={20} />
                        <input type="file" className="hidden" accept=".csv, .xlsx, .xls" onChange={handleImport} />
                    </label>
                    <button onClick={handleExportCSV} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors bg-white shadow-sm border border-slate-200" title={t.btnExport}>
                        <FileDown size={20} />
                    </button>
                    <button onClick={() => setShowNewTerm(true)} className="bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 transition-all">
                        <Layers size={18} /> {t.btnNewTerm || 'New term'}
                    </button>
                    <button onClick={handleAddClick} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-300 flex items-center gap-2 transition-all">
                        <Plus size={18} /> {t.newClassBtn}
                    </button>
                </div>
            </div>

            {
                viewMode === 'list' ? (
                    <div className="flex-1 overflow-y-auto pr-2">
                        {activeTab === 'active' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activeClasses.map(cls => renderClassCard(cls, false))}
                                {activeClasses.length === 0 && (
                                    <div className="col-span-full py-20 text-center text-slate-400">
                                        No active classes found.
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'ended' && (
                            <div className="space-y-8">
                                {sortedMonths.map(month => (
                                    <div key={month} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg inline-flex border border-slate-200 shadow-sm">
                                            <Layers size={18} className="text-purple-500" />
                                            {month}
                                            <span className="text-xs font-normal text-slate-400 ml-1">({groupedEndedClasses[month].length} classes)</span>
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {groupedEndedClasses[month].map(cls => renderClassCard(cls, true))}
                                        </div>
                                    </div>
                                ))}
                                {sortedMonths.length === 0 && (
                                    <div className="py-20 text-center text-slate-400">
                                        No ended classes found.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex-1 overflow-auto bg-white rounded-2xl border border-slate-200 relative shadow-inner h-full animate-in fade-in zoom-in-95 duration-300">
                        <div className="min-w-[800px] relative">
                            {/* Header: Days */}
                            <div className="sticky top-0 z-30 flex bg-slate-50 border-b border-slate-200 shadow-sm">
                                <div className="w-16 flex-shrink-0 border-r border-slate-200 bg-slate-50"></div>
                                {DAYS.map(day => (<div key={day} className="flex-1 text-center py-3 font-bold text-slate-600 border-r border-slate-100 text-xs uppercase tracking-wider">{day}</div>))}
                            </div>

                            {/* Body: Time Slots */}
                            <div className="relative">
                                {HOURS.map(hour => (
                                    <div key={hour} className="flex border-b border-slate-100 h-[60px]" style={{ height: '60px' }}>
                                        <div className="w-16 flex-shrink-0 border-r border-slate-200 text-xs text-slate-400 text-right pr-2 pt-1 -mt-2 bg-white relative z-10 font-mono">
                                            {hour.toString().padStart(2, '0')}:00
                                        </div>
                                        {DAYS.map(day => <div key={day} className="flex-1 border-r border-slate-50 relative bg-white/50"></div>)}
                                    </div>
                                ))}

                                {/* Event Blocks Overlay */}
                                <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none pl-16 flex">
                                    {DAYS.map(day => {
                                        // Filter classes that have this day
                                        const dayClasses = activeClasses.filter(c => {
                                            if (c.schedule && c.schedule[day]) return true;
                                            if (!c.schedule && c.days && c.days.includes(day)) return true;
                                            return false;
                                        });

                                        return (
                                            <div key={day} className="flex-1 relative h-full border-r border-transparent">
                                                {dayClasses.map(cls => {
                                                    // Determine Start/End for this class on this day
                                                    const timeStart = (cls.schedule && cls.schedule[day]) ? cls.schedule[day].start : cls.startTime;
                                                    const timeEnd = (cls.schedule && cls.schedule[day]) ? cls.schedule[day].end : cls.endTime;

                                                    if (!timeStart || !timeEnd) return null;

                                                    const start = getMinutes(timeStart) - (START_HOUR * 60);
                                                    const end = getMinutes(timeEnd) - (START_HOUR * 60);
                                                    const height = end - start;

                                                    return (
                                                        <div
                                                            key={cls.id}
                                                            onClick={() => handleEditClick(cls)}
                                                            className={`absolute inset-x-1 rounded-lg border-l-4 p-2 text-xs hover:shadow-lg hover:z-20 cursor-pointer transition-all overflow-hidden pointer-events-auto group flex flex-col ${cls.status === 'ended' ? 'bg-slate-100 border-slate-400 text-slate-500 opacity-60' : 'bg-purple-100 border-purple-500 text-purple-900 shadow-sm ring-1 ring-purple-200'}`}
                                                            style={{ top: `${start}px`, height: `${height}px` }}
                                                        >
                                                            <div className="font-bold truncate group-hover:whitespace-normal leading-tight">{cls.name}</div>
                                                            <div className="opacity-70 text-[10px] my-0.5 font-mono">{timeStart} - {timeEnd}</div>

                                                            <div className="mt-auto flex flex-col gap-0.5 pt-1 border-t border-purple-200/50">
                                                                {teachers.find(t => t.id === cls.teacherId) && (
                                                                    <div className="opacity-80 text-[10px] truncate flex items-center gap-1 font-medium">
                                                                        <User size={10} /> {teachers.find(t => t.id === cls.teacherId)?.name.split(' ')[0]}
                                                                    </div>
                                                                )}
                                                                <div className="opacity-80 text-[10px] truncate flex items-center gap-1 font-medium">
                                                                    <Users size={10} /> {getEnrolledCount(cls.id)} Students
                                                                </div>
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
                )
            }

            {showNewTerm && (
                <NewTermModal
                    classes={classes} students={students} teachers={teachers} lang={lang}
                    onAdd={onAdd} onUpdateClass={onUpdate} onUpdateStudent={onUpdateStudent}
                    onClose={() => setShowNewTerm(false)}
                />
            )}

            {/* Create/Edit Modal */}
            {
                showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 border border-slate-200 max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                                <h3 className="text-2xl font-bold text-slate-800">{editingClass ? t.editClassBtn : t.newClassBtn}</h3>
                                <button onClick={() => setShowModal(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="label-text">{t.labelClassName}</label>
                                    <input className="input-field" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Advanced Grammar" />
                                </div>

                                <div>
                                    <label className="label-text">Month (YYYY-MM)</label>
                                    <input type="month" className="input-field" value={formData.yearMonth} onChange={e => setFormData({ ...formData, yearMonth: e.target.value })} />
                                </div>

                                <div>
                                    <label className="label-text">{t.labelInstructor}</label>
                                    <select className="input-field" value={formData.teacherId} onChange={e => setFormData({ ...formData, teacherId: e.target.value })}>
                                        <option value="">Select Teacher</option>
                                        {teachers.map(tea => <option key={tea.id} value={tea.id}>{tea.name}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="label-text">{t.classType}</label>
                                    <select className="input-field" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                        <option value="period">Monthly Flat</option>
                                        <option value="session">{t.typeSession}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="label-text">
                                        {formData.type === 'period' ? 'Fee (Per Month)' : 'Fee (Per Session)'}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="input-field pr-12"
                                            value={formData.feePerSession ? formData.feePerSession.toLocaleString('de-DE') : ''}
                                            onChange={e => {
                                                const rawValue = e.target.value.replace(/\./g, '');
                                                if (!isNaN(rawValue)) {
                                                    setFormData({ ...formData, feePerSession: Number(rawValue) });
                                                }
                                            }}
                                            placeholder="0"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">VND</span>
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="label-text">{t.labelDays || 'Schedule'}</label>
                                    <div className="space-y-2">
                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                                            const isActive = formData.schedule && formData.schedule[day];
                                            return (
                                                <div key={day} className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100 transition-colors hover:border-purple-200">
                                                    <button
                                                        onClick={() => toggleDaySchedule(day)}
                                                        className={`w-12 h-10 rounded-lg text-xs font-bold transition-all border shrink-0 ${isActive
                                                            ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                                                            : 'bg-white text-slate-400 border-slate-200 hover:border-purple-300 hover:text-purple-500'
                                                            }`}
                                                    >
                                                        {day}
                                                    </button>

                                                    {isActive ? (
                                                        <div className="flex items-center gap-2 flex-1 animate-in fade-in slide-in-from-left-2 duration-200">
                                                            <div className="relative flex-1">
                                                                <input
                                                                    type="time"
                                                                    className="input-field py-1.5 px-2 text-xs h-9"
                                                                    value={formData.schedule[day].start}
                                                                    onChange={e => updateDayTime(day, 'start', e.target.value)}
                                                                />
                                                                <Clock size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                            </div>
                                                            <span className="text-slate-300 font-bold">-</span>
                                                            <div className="relative flex-1">
                                                                <input
                                                                    type="time"
                                                                    className="input-field py-1.5 px-2 text-xs h-9"
                                                                    value={formData.schedule[day].end}
                                                                    onChange={e => updateDayTime(day, 'end', e.target.value)}
                                                                />
                                                                <Clock size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-xs text-slate-300 font-medium italic flex-1 ml-2">No class scheduled</div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="label-text">{t.labelMinParticipation}</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="range"
                                            min="0" max="100"
                                            className="flex-1 accent-purple-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                                            value={formData.minParticipation}
                                            onChange={e => setFormData({ ...formData, minParticipation: Number(e.target.value) })}
                                        />
                                        <span className="text-sm font-bold text-purple-600 w-12 text-right">{formData.minParticipation}%</span>
                                    </div>
                                </div>

                                {/* 홈페이지 공개 토글: 켜면 이 수업이 공개 사이트 시간표에 이름+시간만 표시된다 */}
                                <div className="col-span-1 md:col-span-2">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, isPublic: !formData.isPublic })}
                                        className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${formData.isPublic
                                            ? 'bg-green-50 border-green-300'
                                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                                    >
                                        <span className="flex items-center gap-2 text-left">
                                            <Globe size={18} className={formData.isPublic ? 'text-green-600' : 'text-slate-400'} />
                                            <span className="flex flex-col">
                                                <span className={`text-sm font-bold ${formData.isPublic ? 'text-green-700' : 'text-slate-600'}`}>{t.labelPublishSchedule}</span>
                                                <span className="text-[11px] text-slate-400 font-medium">{t.hintPublishSchedule}</span>
                                            </span>
                                        </span>
                                        <span className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${formData.isPublic ? 'bg-green-500' : 'bg-slate-300'}`}>
                                            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${formData.isPublic ? 'translate-x-5' : ''}`} />
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                                <button onClick={() => setShowModal(false)} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">{t.btnCancel}</button>
                                <button onClick={handleSubmit} className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-200 transition-all">{t.btnSave}</button>
                            </div>
                        </div>
                    </div>
                )
            }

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
                font-weight: 600;
                transition: all 0.2s;
                background-color: #fff;
            }
            .input-field:focus {
                border-color: #c084fc;
                box-shadow: 0 0 0 3px #f3e8ff;
            }
        `}</style>

            {
                viewingClass && (
                    <ClassStudentListModal
                        cls={viewingClass}
                        students={students}
                        t={t}
                        onClose={() => setViewingClass(null)}
                    />
                )
            }

            {/* Tuition Modal */}
            <TuitionModal
                isOpen={!!tuitionClass}
                onClose={() => setTuitionClass(null)}
                cls={tuitionClass}
                students={students}
                attendance={attendance}
                t={t}
            />
        </div >
    );
};

export default Classes;
