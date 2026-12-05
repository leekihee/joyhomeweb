import React, { useState } from 'react';
import { LayoutDashboard, Calculator, CheckCircle, ArrowRight, User, X } from 'lucide-react';
import StudentDetailModal from '../components/modals/StudentDetailModal';

const Attendance = ({ students, attendance, classes, payments, counseling, t, lang, minDate, onUpdate, onKioskCheck }) => {
    const [mode, setMode] = useState('admin');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [pin, setPin] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
    const [filterStatus, setFilterStatus] = useState('all');

    // 1. Filter
    const filteredStudents = students.filter(s => {
        if (filterStatus !== 'all' && s.status !== filterStatus) return false;
        return true;
    });

    // 2. Sort
    const sortedStudents = [...filteredStudents].sort((a, b) => {
        let aValue = a[sortConfig.key] || '';
        let bValue = b[sortConfig.key] || '';
        if (sortConfig.key === 'grade') {
            // numeric extraction could be added here if grade is a string
        }
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const handleSort = (key) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    // Helper for status badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 'active': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">{t.statusActive}</span>;
            case 'paused': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-700 uppercase tracking-wide">{t.statusPaused}</span>;
            case 'out': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 uppercase tracking-wide">{t.statusOut}</span>;
            default: return null;
        }
    };

    // Kiosk specific state
    const [successData, setSuccessData] = useState(null); // { student, type }
    const [errorMsg, setErrorMsg] = useState(null);

    const PIN_LENGTH = 4;

    const handleKioskInput = (num) => {
        if (pin.length < PIN_LENGTH) setPin(prev => prev + num);
    };

    const handleKioskClear = () => setPin('');

    // PIN 이 4자리로 완성되기 전에는 조회하지 않는다.
    // (PIN 이 빈 문자열인 학생이 있으면 아무 입력 없이 출결이 찍히던 문제 차단)
    const matchedStudent = pin.length === PIN_LENGTH
        ? students.find(s => s.pin === pin)
        : null;

    const handleKioskSubmit = (type) => {
        const student = matchedStudent;
        if (student) {
            // 1. DB Update
            onKioskCheck(student, type);

            // 2. Show Success Screen
            setSuccessData({ student, type });
            setErrorMsg(null);

            // 3. Auto Reset after 3 seconds
            setTimeout(() => {
                setSuccessData(null);
                setPin('');
            }, 3000);
        } else {
            setErrorMsg('Invalid PIN. Please try again.');
            setTimeout(() => setErrorMsg(null), 2000);
        }
    };

    const getStatus = (studentId) => {
        const record = attendance.find(a => a.studentId === studentId && a.date === selectedDate);
        return record ? record.status : 'none';
    };

    if (mode === 'kiosk') {
        return (
            <div className="fixed inset-0 bg-slate-50 z-50 flex flex-col h-screen overflow-hidden">
                {/* Kiosk Header */}
                <div className="flex justify-between items-center p-6 md:p-8">
                    <h2 className="text-xl font-bold text-slate-400 flex items-center gap-2">
                        <LayoutDashboard size={20} /> {t.modeKiosk}
                    </h2>
                    <button onClick={() => setMode('admin')} className="text-sm text-slate-400 hover:text-slate-600 underline">
                        {t.btnCancel}
                    </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full px-4 relative">

                    {/* Main Kiosk UI */}
                    {!successData && (
                        <>
                            {/* Dynamic Header: Student Info or Empty Space */}
                            <div className="mb-8 text-center h-56 flex flex-col items-center justify-end">
                                {matchedStudent ? (
                                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center">
                                        <div className="w-48 h-48 rounded-full border-4 border-purple-200 shadow-xl overflow-hidden mb-4 p-1 bg-white">
                                            {matchedStudent.photo ? (
                                                <img
                                                    src={matchedStudent.photo}
                                                    alt="Student"
                                                    className="w-full h-full object-cover rounded-full"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                                                    <User size={60} />
                                                </div>
                                            )}
                                        </div>
                                        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                                            {matchedStudent.name}
                                        </h2>
                                        <p className="text-purple-500 font-bold text-sm bg-purple-50 px-3 py-1 rounded-full mt-2">
                                            {matchedStudent.school || 'Joyhome Student'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="text-slate-300/50 flex flex-col items-center justify-center h-full">
                                        <User size={60} className="mb-2 opacity-50" />
                                        <p className="font-bold text-sm">Enter PIN to identify</p>
                                    </div>
                                )}
                            </div>

                            <div className="w-full bg-white p-6 rounded-3xl shadow-xl border border-slate-200 animate-in zoom-in-95 duration-300 relative z-10">
                                <div className="h-20 bg-slate-50 rounded-2xl mb-6 flex items-center justify-center text-4xl font-mono tracking-[0.5em] text-slate-700 font-bold border border-slate-100 shadow-inner">
                                    {pin.split('').map(() => '•').join('')}
                                </div>

                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                                        <button key={num} onClick={() => handleKioskInput(num)} className="h-16 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-200 hover:bg-purple-50 text-2xl font-bold text-slate-600 transition-all active:scale-95">
                                            {num}
                                        </button>
                                    ))}
                                    <button onClick={handleKioskClear} className="h-16 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-100 text-red-500 font-bold transition-all active:scale-95">C</button>
                                    <button onClick={() => handleKioskInput(0)} className="h-16 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-200 hover:bg-purple-50 text-2xl font-bold text-slate-600 transition-all active:scale-95">0</button>
                                    <button className="h-16 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-400 transition-colors pointer-events-none"><ArrowRight /></button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button onClick={() => handleKioskSubmit('in')} disabled={pin.length !== PIN_LENGTH} className="h-16 rounded-2xl bg-green-500 text-white font-bold text-xl hover:bg-green-600 shadow-lg shadow-green-200 transition-all active:scale-95 flex flex-col items-center justify-center leading-none gap-1 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none">
                                        <span>{t.btnIn}</span>
                                        <span className="text-[10px] opacity-80 font-normal">Check-In</span>
                                    </button>
                                    <button onClick={() => handleKioskSubmit('out')} disabled={pin.length !== PIN_LENGTH} className="h-16 rounded-2xl bg-slate-600 text-white font-bold text-xl hover:bg-slate-700 shadow-lg shadow-slate-300 transition-all active:scale-95 flex flex-col items-center justify-center leading-none gap-1 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none">
                                        <span>{t.btnOut}</span>
                                        <span className="text-[10px] opacity-80 font-normal">Check-Out</span>
                                    </button>
                                </div>
                            </div>

                            {errorMsg && (
                                <div className="mt-6 px-6 py-3 rounded-xl font-bold shadow-lg animate-bounce bg-red-100 text-red-700 border border-red-200 flex items-center gap-2">
                                    <X size={20} /> {errorMsg}
                                </div>
                            )}

                            {/* Logo Moved to Bottom */}
                            <div className="mt-8 mb-4 opacity-50 grayscale hover:grayscale-0 transition-all text-center">
                                <h1 className="text-2xl font-extrabold text-green-500 mb-1 tracking-tight">JOYHOME</h1>
                            </div>
                        </>
                    )}

                    {/* Success Overlay (Matched Student) */}
                    {successData && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10 animate-in fade-in zoom-in duration-300 rounded-3xl">
                            <div className="w-48 h-48 rounded-full border-8 border-green-100 shadow-2xl overflow-hidden mb-8 relative">
                                {successData.student.photo ? (
                                    <img src={successData.student.photo} alt={successData.student.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                                        <User size={80} />
                                    </div>
                                )}
                                <div className="absolute bottom-4 right-4 bg-green-500 p-2 rounded-full text-white border-4 border-white shadow-lg">
                                    <CheckCircle size={32} />
                                </div>
                            </div>

                            <h2 className="text-4xl font-extrabold text-slate-800 mb-2">{successData.student.name}</h2>
                            <p className="text-xl text-slate-500 font-medium mb-8 bg-slate-100 px-4 py-1 rounded-full">{successData.student.school || 'Joyhome Academy'}</p>

                            <div className={`px-8 py-4 rounded-2xl text-2xl font-bold text-white shadow-xl ${successData.type === 'in' ? 'bg-green-500 shadow-green-200' : 'bg-slate-600 shadow-slate-300'}`}>
                                {successData.type === 'in' ? t.msgWelcome : t.msgGoodbye}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.attendance}</h2>
                <button onClick={() => setMode('kiosk')} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-purple-200 flex items-center gap-2 transition-all w-full md:w-auto justify-center">
                    <Calculator size={18} /> {t.modeKiosk}
                </button>
            </div>

            {/* Controls: Date, Filter, Sort */}
            <div className="flex flex-col xl:flex-row gap-4 justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <input
                            type="date"
                            // 구독 범위 밖(minDate 이전)은 출결 기록이 화면에 없어
                            // 수정 시 중복 문서가 생긴다. 아예 못 고르게 막는다.
                            min={minDate}
                            className="bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl px-3 py-2 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 transition-all shadow-sm"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest hidden sm:inline-block">Daily Check</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center w-full xl:w-auto">
                    {/* Status Tabs */}
                    <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
                        {['all', 'active', 'paused', 'out'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${filterStatus === status ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {status === 'all' ? 'All' : t[`status${status.charAt(0).toUpperCase() + status.slice(1)}`]}
                            </button>
                        ))}
                    </div>

                    {/* Sort */}
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 w-full sm:w-auto justify-center">
                        <span className="text-xs font-bold text-slate-400 uppercase">Sort:</span>
                        {['name', 'grade', 'school'].map(key => (
                            <button
                                key={key}
                                onClick={() => handleSort(key)}
                                className={`text-xs font-bold px-2 py-1 rounded transition-colors capitalize ${sortConfig.key === key ? 'text-purple-600 bg-purple-50' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {key} {sortConfig.key === key && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Student List Grid - 2 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                {sortedStudents.map(s => {
                    const status = getStatus(s.id);
                    return (
                        <div key={s.id}
                            onClick={() => setSelectedStudent(s)}
                            className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3 cursor-pointer relative group">
                            {/* Card Header: Info + Status Badge */}
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 flex-shrink-0">
                                        {s.photo ? <img src={s.photo} alt={s.name} className="w-full h-full object-cover" /> : <User className="text-slate-300" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-slate-800">{s.name}</p>
                                            {getStatusBadge(s.status)}
                                        </div>
                                        <p className="text-xs text-slate-400 font-mono mt-0.5">PIN: <span className="text-slate-500 font-bold">{s.pin}</span></p>
                                    </div>
                                </div>
                            </div>

                            {/* Buttons Row */}
                            <div className="flex gap-2">
                                {[
                                    { id: 'present', label: t.btnIn, color: 'green' },
                                    { id: 'late', label: 'Late', color: 'yellow' },
                                    { id: 'absent', label: 'Absent', color: 'red' }
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onUpdate(s.id, status === item.id ? 'none' : item.id, selectedDate);
                                        }}
                                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize border transition-all ${status === item.id
                                            ? `bg-${item.color}-50 text-${item.color}-600 border-${item.color}-200 ring-2 ring-${item.color}-100 shadow-sm`
                                            : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-white hover:border-slate-300'
                                            }`}
                                    >
                                        {status === item.id && <CheckCircle size={12} className="inline mr-1 -mt-0.5" />}
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
                {sortedStudents.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200 border-dashed">
                        {t.noResults}
                    </div>
                )}
            </div>


            {/* Detail Modal */}
            {
                selectedStudent && (
                    <StudentDetailModal
                        student={selectedStudent}
                        classes={classes || []}
                        attendance={attendance || []}
                        payments={payments || []}
                        counseling={counseling || []}
                        t={t}
                        lang={lang}
                        onClose={() => setSelectedStudent(null)}
                    />
                )
            }
        </div >
    );
};

export default Attendance;