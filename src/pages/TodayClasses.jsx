import React, { useState, useEffect } from 'react';
import { Clock, Users, ArrowRight, RefreshCw, X, Star, Trash2, Lock, Check, Image as ImageIcon, ImageOff, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

const TodayClasses = ({ classes, students, attendance, teachers, t, onUpdate, onUpdateAttendance }) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedClass, setSelectedClass] = useState(null);
    const [modalState, setModalState] = useState({ isOpen: false, type: null, student: null });
    const [password, setPassword] = useState('');
    const [sortMethod, setSortMethod] = useState('attendance'); // 'attendance' | 'points' | 'name'
    const [showPhotos, setShowPhotos] = useState(true);

    const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
    const LOCK_PASSWORD = '1q2w'; // Hardcoded as per previous logic

    // Refresh display time every 5 seconds as requested (and clock every sec)
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Helper: Filter classes for the selected date
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const selectedDayName = dayNames[selectedDate.getDay()];
    const dateStr = selectedDate.toISOString().slice(0, 10);
    const isToday = dateStr === new Date().toISOString().slice(0, 10);

    const getTodayTime = (cls) => {
        if (cls.schedule && cls.schedule[selectedDayName]) {
            return cls.schedule[selectedDayName];
        }
        return { start: cls.startTime, end: cls.endTime };
    };

    const todaysClasses = classes
        .filter(c => c.status === 'active' && c.days && c.days.includes(selectedDayName))
        .sort((a, b) => {
            const timeA = getTodayTime(a).start;
            const timeB = getTodayTime(b).start;
            return timeA.localeCompare(timeB);
        });

    // Get Student Attendance Status
    const getStudentStatus = (studentId) => {
        const record = attendance.find(a => a.studentId === studentId && a.date === dateStr);
        return record ? (record.status === 'present' || record.status === 'late' ? 'present' : 'absent') : 'none';
    };

    // Helper to get last name for Vietnamese names
    const getLastName = (fullName) => {
        if (!fullName) return '';
        const parts = fullName.trim().split(/\s+/);
        return parts[parts.length - 1];
    };

    // Bonus Point Logic
    const getMonthKey = () => new Date().toISOString().slice(0, 7); // Returns "YYYY-MM"

    const getBonusPoints = (student) => {
        const key = getMonthKey();
        return (student.bonusPoints && student.bonusPoints[key]) || 0;
    };

    // Get students for the selected class
    const getStudentsInClass = (classId) => {
        const studentsInClass = students.filter(s => s.classIds && s.classIds.includes(classId));

        return [...studentsInClass].sort((a, b) => {
            if (sortMethod === 'attendance') {
                // Sort by attendance: Present first
                const statusA = getStudentStatus(a.id) === 'present' ? 1 : 0;
                const statusB = getStudentStatus(b.id) === 'present' ? 1 : 0;
                if (statusA !== statusB) return statusB - statusA; // 1 (Present) first
                // Secondary sort by name
                return getLastName(a.name).localeCompare(getLastName(b.name));
            }
            if (sortMethod === 'points') {
                const pointsA = getBonusPoints(a);
                const pointsB = getBonusPoints(b);
                if (pointsA !== pointsB) return pointsB - pointsA; // Higher points first
                // Secondary sort by name
                return getLastName(a.name).localeCompare(getLastName(b.name));
            }
            // Default: Name sort (by last word)
            const nameA = getLastName(a.name);
            const nameB = getLastName(b.name);
            return nameA.localeCompare(nameB);
        });
    };

    const getTeacherName = (cls) => {
        if (!cls) return 'Unknown';
        const teacher = teachers.find(t => t.id === cls.teacherId);
        return teacher ? teacher.name : (cls.instructor || 'Unknown Teacher');
    };

    const handleStudentDoubleClick = (student) => {
        setModalState({ isOpen: true, type: 'add', student });
        setPassword('');
    };

    const handleAttendanceClick = async (student, e) => {
        e.stopPropagation();

        // If Admin Unlocked, toggle immediately
        if (isAdminUnlocked) {
            const status = getStudentStatus(student.id);
            const isPresent = status === 'present';
            const newStatus = isPresent ? 'none' : 'present';
            await onUpdateAttendance(student.id, newStatus, dateStr);
        } else {
            // Otherwise ask for password
            setModalState({ isOpen: true, type: 'attendance', student });
            setPassword('');
        }
    };

    const handleMarkAllPresentClick = async () => {
        if (getStudentsInClass(selectedClass.id).length === 0) return;

        // If Admin Unlocked, execute immediately
        if (isAdminUnlocked) {
            await executeMarkAllPresent();
        } else {
            // Otherwise ask for password
            setModalState({ isOpen: true, type: 'mark_all_present', student: null });
            setPassword('');
        }
    };

    const executeMarkAllPresent = async () => {
        const studentsInClass = getStudentsInClass(selectedClass.id);

        const promises = studentsInClass.map(student => {
            const status = getStudentStatus(student.id);
            if (status !== 'present') {
                return onUpdateAttendance(student.id, 'present', dateStr);
            }
            return Promise.resolve();
        });

        await Promise.all(promises);
    };

    const handleResetClick = () => {
        setModalState({ isOpen: true, type: 'reset', student: null });
        setPassword('');
    };

    const toggleAdminLock = () => {
        if (isAdminUnlocked) {
            setIsAdminUnlocked(false);
        } else {
            setModalState({ isOpen: true, type: 'unlock_admin', student: null });
            setPassword('');
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (password !== LOCK_PASSWORD) {
            alert('Incorrect password!'); // User requested simple password check
            return;
        }

        const currentMonth = getMonthKey();

        if (modalState.type === 'unlock_admin') {
            setIsAdminUnlocked(true);
        } else if (modalState.type === 'mark_all_present') {
            await executeMarkAllPresent();
        } else if (modalState.type === 'add' && modalState.student) {
            const student = modalState.student;
            const currentPoints = getBonusPoints(student);
            const updatedPoints = {
                ...student.bonusPoints,
                [currentMonth]: currentPoints + 1
            };

            await onUpdate({
                ...student,
                bonusPoints: updatedPoints
            });
            // Show simple feedback?
        } else if (modalState.type === 'attendance' && modalState.student) {
            const student = modalState.student;
            const status = getStudentStatus(student.id);
            const isPresent = status === 'present';

            // Toggle: If present -> none (remove), if not present -> present
            const newStatus = isPresent ? 'none' : 'present';
            await onUpdateAttendance(student.id, newStatus, dateStr);

        } else if (modalState.type === 'reset') {
            const promises = students.map(student => {
                const points = getBonusPoints(student);
                if (points > 0) {
                    return onUpdate({
                        ...student,
                        bonusPoints: {
                            ...student.bonusPoints,
                            [currentMonth]: 0
                        }
                    });
                }
                return Promise.resolve();
            });
            await Promise.all(promises);
            alert('Monthly bonus points have been reset.');
        }

        setModalState({ isOpen: false, type: null, student: null });
        setPassword('');
    };

    const handlePrevDay = () => setSelectedDate(prev => {
        const d = new Date(prev);
        d.setDate(d.getDate() - 1);
        return d;
    });

    const handleNextDay = () => setSelectedDate(prev => {
        const d = new Date(prev);
        d.setDate(d.getDate() + 1);
        return d;
    });

    const handleGoToToday = () => setSelectedDate(new Date());

    const handleDateChange = (e) => {
        const [year, month, day] = e.target.value.split('-').map(Number);
        if (year && month && day) {
            setSelectedDate(new Date(year, month - 1, day));
        }
    };

    return (
        <div className="h-full flex flex-col space-y-6 relative">
            {/* Header with Date Navigation */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-300 gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                        <Clock size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                            {isToday ? t.todayClasses : `${t.classes} (${dateStr})`}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                            <Calendar size={14} className="text-slate-400" />
                            <p className="text-slate-500 text-sm font-semibold">
                                {selectedDate.toLocaleDateString()} ({selectedDayName})
                            </p>
                        </div>
                    </div>
                </div>

                {/* Date Controls */}
                <div className={`flex flex-wrap items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 transition-opacity ${selectedClass ? 'opacity-50' : 'opacity-100'}`}>
                    <button
                        onClick={handlePrevDay}
                        disabled={!!selectedClass}
                        className={`p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all flex items-center gap-1 text-xs font-bold ${selectedClass ? 'cursor-not-allowed' : ''}`}
                        title={t.prevDay}
                    >
                        <ChevronLeft size={16} /> {t.prevDay}
                    </button>

                    <button
                        onClick={handleGoToToday}
                        disabled={!!selectedClass}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${selectedClass ? 'cursor-not-allowed' : ''} ${isToday ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-purple-50 hover:text-purple-600 shadow-sm border border-slate-200'}`}
                    >
                        {t.goToToday}
                    </button>

                    <button
                        onClick={handleNextDay}
                        disabled={!!selectedClass}
                        className={`p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all flex items-center gap-1 text-xs font-bold ${selectedClass ? 'cursor-not-allowed' : ''}`}
                        title={t.nextDay}
                    >
                        {t.nextDay} <ChevronRight size={16} />
                    </button>

                    <div className="h-6 w-px bg-slate-200 mx-1"></div>

                    <input
                        type="date"
                        value={dateStr}
                        onChange={handleDateChange}
                        disabled={!!selectedClass}
                        className={`bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 outline-none ${selectedClass ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    />
                </div>

                <div className="flex items-center gap-3 ml-auto md:ml-0">
                    <button
                        onClick={handleResetClick}
                        className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors border border-red-100"
                        title="Reset Monthly Bonus Points"
                    >
                        <Trash2 size={14} /> Reset Points
                    </button>
                    <div className="text-right flex items-center gap-2 text-slate-400 text-xs font-bold bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                        <RefreshCw size={14} className="animate-spin-slow" /> {t.lastUpdate}: {currentTime.toLocaleTimeString()}
                    </div>
                </div>
            </div>

            {selectedClass ? (
                <div className="flex-1 bg-white rounded-2xl shadow-lg border border-slate-300 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                    {/* Header */}
                    <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                        <div className="flex flex-col">
                            <button onClick={() => setSelectedClass(null)} className="text-xs font-bold text-slate-400 hover:text-slate-600 mb-2 flex items-center gap-1 transition-colors self-start">
                                ← Back to List
                            </button>
                            <h3 className="text-3xl font-extrabold text-slate-800">{selectedClass.name}</h3>
                            <p className="text-slate-500 font-medium flex items-center gap-3 mt-1">
                                <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-sm font-bold border border-purple-200">
                                    {getTodayTime(selectedClass).start} - {getTodayTime(selectedClass).end}
                                </span>
                                <p className="text-slate-500 font-medium text-sm">{getTeacherName(selectedClass)}</p>
                            </p>
                        </div>

                        {/* Middle Action Area (Lock & Check All) */}
                        <div className="flex-1 flex justify-center px-4 gap-3">
                            <button
                                onClick={toggleAdminLock}
                                className={`
                                    flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border
                                    ${isAdminUnlocked
                                        ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200'
                                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}
                                `}
                            >
                                {isAdminUnlocked ? <><Check size={16} /> Admin Unlocked</> : <><Lock size={16} /> Admin Locked</>}
                            </button>

                            <button
                                onClick={handleMarkAllPresentClick}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                            >
                                <Users size={16} /> Mark All Present
                            </button>

                            <button
                                onClick={() => setShowPhotos(!showPhotos)}
                                className={`
                                    flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border
                                    ${showPhotos
                                        ? 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100'
                                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}
                                `}
                            >
                                {showPhotos ? <><ImageIcon size={16} /> Hide Photos</> : <><ImageOff size={16} /> Show Photos</>}
                            </button>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                                <button
                                    onClick={() => setSortMethod('attendance')}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sortMethod === 'attendance' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Attendance
                                </button>
                                <button
                                    onClick={() => setSortMethod('points')}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sortMethod === 'points' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Points
                                </button>
                                <button
                                    onClick={() => setSortMethod('name')}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sortMethod === 'name' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Name
                                </button>
                            </div>

                            <div className="flex flex-col items-end">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.labelPresentStudents || 'Present'}</span>
                                <span className="text-2xl font-extrabold text-slate-700">
                                    <span className="text-green-500">{getStudentsInClass(selectedClass.id).filter(s => getStudentStatus(s.id) === 'present').length}</span>
                                    <span className="text-slate-300 mx-1">/</span>
                                    {getStudentsInClass(selectedClass.id).length}
                                </span>
                            </div>
                            <button onClick={() => setSelectedClass(null)} className="p-2 bg-white hover:bg-slate-100 rounded-full dark:hover:bg-slate-200 transition-colors shadow-sm border border-slate-200">
                                <X size={24} className="text-slate-500" />
                            </button>
                        </div>
                    </div>


                    {/* Grid */}
                    <div className="flex-1 overflow-y-auto p-6 bg-slate-100">
                        {getStudentsInClass(selectedClass.id).length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                <Users size={48} className="mb-4 opacity-20" />
                                <p className="text-lg font-medium">No students enrolled in this class.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                                {getStudentsInClass(selectedClass.id).map(student => {
                                    const status = getStudentStatus(student.id);
                                    const isPresent = status === 'present';
                                    const bonusPoints = getBonusPoints(student);

                                    return (
                                        <div
                                            key={student.id}
                                            onDoubleClick={() => handleStudentDoubleClick(student)}
                                            className={`
                                                relative p-4 rounded-xl flex flex-col items-center justify-center gap-3 text-center
                                                transition-all duration-300 border-2 shadow-sm cursor-pointer select-none
                                                ${showPhotos ? 'aspect-[4/5]' : 'aspect-auto py-6'}
                                                ${isPresent
                                                    ? 'bg-green-50 border-green-500 shadow-green-100'
                                                    : 'bg-white border-slate-200 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 hover:border-purple-300'}
                                            `}
                                        >
                                            {/* Bonus Points Badge */}
                                            <div className="absolute top-0 right-0 flex items-center justify-center w-9 h-9 rounded-bl-2xl rounded-tr-xl bg-yellow-400 text-white font-bold shadow-sm z-10" title="Monthly Bonus Points">
                                                {bonusPoints}
                                            </div>

                                            {showPhotos && (
                                                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-md bg-slate-200 relative group-hover:scale-105 transition-transform duration-300">
                                                    {student.photo ? (
                                                        <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-400">
                                                            {student.name[0]}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <div className="w-full">
                                                <p className={`font-bold text-slate-800 leading-tight mb-1 whitespace-nowrap overflow-hidden ${student.name.length > 20 ? 'text-[10px]' :
                                                    student.name.length > 16 ? 'text-xs' :
                                                        student.name.length > 12 ? 'text-sm' : 'text-lg'
                                                    }`} title={student.name}>
                                                    {student.name}
                                                </p>

                                                <button
                                                    onClick={(e) => handleAttendanceClick(student, e)}
                                                    className={`
                                                        w-full py-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                                                        flex items-center justify-center gap-1
                                                        ${isPresent
                                                            ? 'bg-red-100 text-red-600 hover:bg-red-200 border border-red-200'
                                                            : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200'}
                                                    `}
                                                >
                                                    {isPresent ? (
                                                        <>Cancel <X size={12} /></>
                                                    ) : (
                                                        <>Check In <Check size={12} /></>
                                                    )}
                                                </button>
                                            </div>

                                            {isPresent && (
                                                <div className="absolute top-2 left-2 w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-sm shadow-green-300"></div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {todaysClasses.length > 0 ? todaysClasses.map(cls => {
                        const enrolledCount = getStudentsInClass(cls.id).length;
                        // Count present students
                        const presentCount = getStudentsInClass(cls.id).filter(s => getStudentStatus(s.id) === 'present').length;

                        return (
                            <button
                                key={cls.id}
                                onClick={() => setSelectedClass(cls)}
                                className="bg-white rounded-2xl shadow-sm border border-slate-300 p-6 flex flex-col gap-4 hover:shadow-xl hover:border-purple-300 hover:-translate-y-1 transition-all group text-left relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Clock size={100} className="text-purple-500" />
                                </div>

                                <div className="flex justify-between items-start z-10">
                                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-lg text-sm font-bold border border-purple-200 shadow-sm">
                                        {getTodayTime(cls).start}
                                    </span>
                                    <span className="text-slate-400 text-xs font-bold bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                        {getTodayTime(cls).end} Ends
                                    </span>
                                </div>

                                <div className="z-10">
                                    <h3 className="text-xl font-extrabold text-slate-800 group-hover:text-purple-600 transition-colors mb-1">{cls.name}</h3>
                                    <p className="text-slate-500 font-medium text-sm">{getTeacherName(cls)}</p>
                                </div>

                                <div className="mt-auto pt-4 border-t border-slate-200 flex justify-between items-center z-10 w-full">
                                    <div className="flex items-center gap-2">
                                        <Users size={16} className="text-slate-400" />
                                        <span className="text-sm font-bold text-slate-600">
                                            {presentCount} <span className="text-slate-400">/ {enrolledCount}</span>
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 text-purple-500 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0">
                                        {t.clickForDetails} <ArrowRight size={14} />
                                    </div>
                                </div>

                                {/* Progress Bar Background */}
                                <div className="absolute bottom-0 left-0 h-1 bg-slate-100 w-full">
                                    <div
                                        className="h-full bg-green-400 transition-all duration-1000"
                                        style={{ width: `${enrolledCount > 0 ? (presentCount / enrolledCount) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </button>
                        );
                    }) : (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200 border-dashed">
                            <Clock size={48} className="mb-4 opacity-20" />
                            <p className="font-medium text-lg">No classes scheduled for {isToday ? 'today' : selectedDate.toDateString()}.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Bonus Point/Reset Password Modal */}
            {modalState.isOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Lock size={20} className="text-purple-500" />
                                {modalState.type === 'add' && 'Add Bonus Point'}
                                {modalState.type === 'attendance' && 'Attendance'}
                                {modalState.type === 'mark_all_present' && 'Mark All Present'}
                                {modalState.type === 'reset' && 'Reset All Points'}
                            </h3>
                            <button onClick={() => setModalState({ ...modalState, isOpen: false })} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>

                        {modalState.type === 'add' && modalState.student && (
                            <p className="mb-4 text-slate-600">
                                Enter password to add <strong className="text-purple-600">+1 point</strong> to <br />
                                <strong className="text-slate-800">{modalState.student.name}</strong>.
                            </p>
                        )}

                        {modalState.type === 'attendance' && modalState.student && (
                            <p className="mb-4 text-slate-600">
                                Enter password to toggle attendance for <br />
                                <strong className="text-slate-800">{modalState.student.name}</strong>.
                            </p>
                        )}

                        {modalState.type === 'mark_all_present' && (
                            <p className="mb-4 text-slate-600">
                                Enter password to mark <strong className="text-green-600">ALL STUDENTS</strong> as present?
                            </p>
                        )}

                        {modalState.type === 'reset' && (
                            <p className="mb-4 text-slate-600">
                                Enter password to <strong className="text-red-600">RESET ALL</strong> bonus points for this month. This cannot be undone.
                            </p>
                        )}

                        <form onSubmit={handlePasswordSubmit}>
                            <input
                                type="password"
                                autoFocus
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter Password"
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all font-bold text-slate-800 mb-6"
                            />

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setModalState({ ...modalState, isOpen: false })}
                                    className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={`flex-1 py-3 font-bold text-white rounded-xl shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2
                                        ${modalState.type === 'reset' ? 'bg-red-500 hover:bg-red-600 shadow-red-200' : 'bg-purple-600 hover:bg-purple-700'}
                                    `}
                                >
                                    <Check size={18} /> Confirm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TodayClasses;
