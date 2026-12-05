import React, { useState } from 'react';
import {
    User, Users, Clock, LogOut, Calendar, BarChart3, CheckSquare, Plus, CheckCircle, Trash2, AlertTriangle, Sun
} from 'lucide-react';
import { formatSchedule } from '../utils/formatters';
import WeeklyTimetable from '../site/components/WeeklyTimetable';

const Dashboard = ({ students, attendance, payments, classes, teachers, summerClasses = [], summerConfig, todos, onAddTodo, onToggleTodo, onDeleteTodo, t }) => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const today = new Date().toISOString().slice(0, 10);

    // 방학 기간(오늘이 summerConfig 범위 내)이면 대시보드에 방학 시간표를 표시한다. (관리자 전용)
    const isSummer = !!(summerConfig?.startDate && summerConfig?.endDate && today >= summerConfig.startDate && today <= summerConfig.endDate);
    const activeSummerClasses = (summerClasses || []).filter((c) => c.status !== 'ended');

    // Helper: Localize Time string (e.g., "오후 11:40" -> "PM 11:40" or just keep if unknown)
    const formatTime = (timeStr) => {
        if (!timeStr) return '-';
        // If Vietnamese, replace Korean AM/PM
        if (t.dashboard === 'Bảng điều khiển') { // Check lang via translation content
            return timeStr.replace('오전', 'SA').replace('오후', 'CH');
        }
        return timeStr;
    };

    const stats = {
        new: students.filter(s => s.joinDate && s.joinDate.startsWith(currentMonth)).length,
        active: students.filter(s => s.status === 'active').length,
        paused: students.filter(s => s.status === 'paused').length,
        out: students.filter(s => s.status === 'out').length,
    };

    const todayDayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayDay = todayDayMap[new Date().getDay()];
    const todayClasses = classes.filter(c => c.status === 'active' && c.days && c.days.includes(todayDay));

    const unpaidTrend = [
        { month: '12월', amount: 1500000 },
        { month: '1월', amount: 1200000 },
        { month: '2월', amount: 800000 },
        { month: '3월', amount: 2000000 },
        { month: '4월', amount: 500000 },
        { month: '5월', amount: payments.filter(p => p.status === 'unpaid').reduce((sum, p) => sum + p.amount, 0) },
    ];
    const maxUnpaid = Math.max(...unpaidTrend.map(d => d.amount));

    const [newTodoText, setNewTodoText] = useState('');
    const [newTodoClassId, setNewTodoClassId] = useState('');

    const handleAddTodo = () => {
        if (!newTodoText) return;
        onAddTodo({ text: newTodoText, classId: newTodoClassId });
        setNewTodoText('');
        setNewTodoClassId('');
    };

    // 🚩 원본 activeStudents를 정렬하지 않고 복사본을 만듭니다.
    const allActiveStudents = students.filter(s => s.status === 'active');

    // 1. 오늘 수업이 있는 학생만 필터링
    const todayClassStudents = allActiveStudents.filter(s =>
        todayClasses.some(cls => s.classIds && s.classIds.includes(cls.id))
    );

    // 1. 금일 출석률 계산 기준 변경 (오늘 수업 학생 수 기준)
    const presentStudentsCount = attendance.filter(r => r.date === today && r.status === 'present').filter(a => todayClassStudents.some(s => s.id === a.studentId)).length;

    const attendanceRate = todayClassStudents.length > 0
        ? Math.round((presentStudentsCount / todayClassStudents.length) * 100)
        : 0;

    // 헬퍼 함수: 수업에 등록된 학생 목록 가져오기
    const getEnrolledStudents = (classId) => {
        return students.filter(s => s.status === 'active' && s.classIds && s.classIds.includes(classId));
    };

    // 헬퍼 함수: 학생의 오늘 출결 상태 가져오기
    const getStudentAttendanceStatus = (studentId) => {
        const record = attendance.find(a => a.studentId === studentId && a.date === today);
        if (record) return record.status;
        return 'none';
    };

    // 헬퍼 함수: 출결 상태에 따른 텍스트와 스타일 반환
    const getAttendanceStatusText = (status) => {
        switch (status) {
            case 'present': return { text: t.statusPresent, color: 'text-green-700', bg: 'bg-green-100' };
            case 'late': return { text: t.statusLate, color: 'text-yellow-700', bg: 'bg-yellow-100' };
            case 'absent': return { text: t.statusAbsent, color: 'text-red-700', bg: 'bg-red-100' };
            default: return { text: t.statusNone, color: 'text-slate-400', bg: 'bg-slate-100' };
        }
    };

    // 헬퍼 함수: 나이 계산 (간단한 연도 기반)
    const calculateAge = (birthDate) => {
        if (!birthDate) return 'N/A';
        const birthYear = new Date(birthDate).getFullYear();
        const currentYear = new Date().getFullYear();
        return currentYear - birthYear + 1; // 한국식 나이 (만 나이가 아니므로 1을 더함)
    };


    const getParticipationStatus = (student) => {
        const enrolledClasses = classes.filter(c => student.classIds && student.classIds.includes(c.id));
        if (enrolledClasses.length === 0) return { isLow: false };

        const studentRecords = attendance.filter(a => a.studentId === student.id && a.date.startsWith(currentMonth));
        const presentCount = studentRecords.filter(a => a.status === 'present').length;
        const totalRecords = studentRecords.length;

        if (totalRecords === 0) return { isLow: false };

        const rate = (presentCount / totalRecords) * 100;
        const threshold = Math.max(...enrolledClasses.map(c => c.minParticipation || 80));

        return { isLow: rate < threshold, rate: Math.round(rate) };
    };

    // 🚩 금일 출석 원생 수 계산 (우측 표에 사용)
    const todayPresentCount = attendance.filter(r => r.date === today && r.status === 'present').length;
    // 🚩 총 원생 수 (재원생 기준)
    const totalActiveStudents = allActiveStudents.length;

    // 🚩 2. 출석 현황 정렬 로직
    const getAttendanceSortOrder = (status) => {
        switch (status) {
            case 'present': return 1;
            case 'late': return 2;
            case 'absent': return 3;
            case 'none': return 4;
            default: return 5;
        }
    };

    const sortedActiveStudents = [...allActiveStudents].sort((a, b) => {
        const statusA = getStudentAttendanceStatus(a.id);
        const statusB = getStudentAttendanceStatus(b.id);

        const orderA = getAttendanceSortOrder(statusA);
        const orderB = getAttendanceSortOrder(statusB);

        if (orderA !== orderB) {
            return orderA - orderB;
        }
        // 출결 상태가 같으면 이름순 정렬
        return a.name.localeCompare(b.name);
    });
    // ------------------------------------

    return (
        <div className="space-y-6 h-full flex flex-col">
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.dashboard}</h2>

            <div className="flex-1 overflow-y-auto no-scrollbar pb-10 pr-2 space-y-6">

                    {/* 통계 카드를 4열 그리드로 변경 */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { title: t.statNew, value: `+${stats.new}`, color: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', icon: User },
                            { title: t.statActive, value: stats.active, color: 'bg-green-50', text: 'text-green-600', border: 'border-green-100', icon: Users },
                            { title: t.statPaused, value: stats.paused, color: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-100', icon: Clock },
                            { title: t.statOut, value: stats.out, color: 'bg-red-50', text: 'text-red-600', border: 'border-red-100', icon: LogOut },
                        ].map((stat, idx) => (
                            <div key={idx} className={`bg-white p-5 rounded-2xl shadow-sm border ${stat.border} flex items-center justify-between transition-transform hover:scale-[1.02]`}>
                                <div>
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{stat.title}</p>
                                    <p className={`text-2xl font-extrabold mt-1 ${stat.text}`}>{stat.value}</p>
                                </div>
                                <div className={`p-3 rounded-xl ${stat.color}`}>
                                    <stat.icon size={24} className={stat.text} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 방학 기간이면 방학 시간표 표시 (관리자 전용) */}
                    {isSummer && activeSummerClasses.length > 0 && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-amber-200">
                            <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 flex-wrap">
                                <Sun size={18} className="text-amber-500" /> {t.summerTimetable}
                                <span className="text-xs font-normal text-slate-400 font-mono">{summerConfig.startDate} ~ {summerConfig.endDate}</span>
                            </h3>
                            <WeeklyTimetable items={activeSummerClasses} dayLabels={{}} accent="purple" />
                        </div>
                    )}

                    {/* 금일 출석 현황 — 시간표 아래 3열 그리드 표시 */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-300 overflow-hidden">
                        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <CheckCircle size={18} className="text-green-500" /> {t.todaysAttendanceStatus}
                            </h3>
                            <span className="text-xs font-bold bg-white border border-slate-200 px-2 py-1 rounded text-slate-500 shadow-sm">
                                {t.labelTotalStudents}: {totalActiveStudents} / {t.labelPresentStudents}: {todayPresentCount}
                            </span>
                        </div>
                        <div className="p-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {sortedActiveStudents.map(student => {
                                    const record = attendance.find(a => a.studentId === student.id && a.date === today);
                                    let statusColor = 'bg-slate-100 text-slate-400';
                                    let statusText = t.statusNone;

                                    if (record) {
                                        if (record.status === 'present') { statusColor = 'bg-green-100 text-green-700 shadow-sm'; statusText = t.statusPresent; }
                                        else if (record.status === 'late') { statusColor = 'bg-yellow-100 text-yellow-700 shadow-sm'; statusText = t.statusLate; }
                                        else if (record.status === 'absent') { statusColor = 'bg-red-100 text-red-700 shadow-sm'; statusText = t.statusAbsent; }
                                    }

                                    const partInfo = getParticipationStatus(student);
                                    const rowBgColor = partInfo.isLow ? 'bg-orange-50 border-orange-100' : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50';

                                    return (
                                        <div key={student.id} className={`flex items-center justify-between p-3 rounded-xl transition-colors border ${rowBgColor}`}>
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span className="text-xs font-mono font-bold text-slate-500 w-12 text-center bg-slate-100 py-1 rounded border border-slate-200 flex-shrink-0">
                                                    {formatTime(record?.time)}
                                                </span>
                                                <div className="min-w-0">
                                                    <span className="font-bold text-slate-700 text-sm block truncate">{student.name}</span>
                                                    {partInfo.isLow && <span className="text-[10px] text-orange-500 flex items-center gap-1 font-bold mt-0.5"><AlertTriangle size={10} /> {t.lowParticipationAlert}</span>}
                                                </div>
                                            </div>
                                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg flex-shrink-0 ${statusColor}`}>
                                                {statusText}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                            {allActiveStudents.length === 0 && <p className="text-center text-slate-400 py-10">{t.noResults}</p>}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-300">
                        <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <Calendar size={18} className="text-pink-500" /> {t.todaysSchedule}
                        </h3>
                        <div className="flex items-center gap-2 text-sm bg-slate-50 px-3 py-1 rounded-lg mb-4 w-fit border border-slate-200">
                            <span className="text-slate-500 font-medium">{t.attendanceRate}:</span>
                            <span className="font-bold text-green-600">{attendanceRate}%</span>
                        </div>
                        <div className="space-y-4">
                            {todayClasses.length > 0 ? todayClasses.map(cls => {
                                const enrolledStudents = getEnrolledStudents(cls.id);
                                return (
                                    <div key={cls.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors hover:border-slate-300">
                                        <div className="flex items-start">
                                            <div className="w-1.5 h-10 bg-indigo-500 rounded-full mr-4 flex-shrink-0 shadow-sm"></div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-800 text-lg">{cls.name}</h4>
                                                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                                                    {t.labelInstructor}: {teachers?.find(t => t.id === cls.teacherId)?.name || cls.instructor || 'Unknown'} • {
                                                        (cls.schedule && cls.schedule[todayDay])
                                                            ? `${cls.schedule[todayDay].start} - ${cls.schedule[todayDay].end}`
                                                            : formatSchedule(cls.days, cls.startTime, cls.endTime)
                                                    }
                                                </p>
                                                <p className="text-xs text-slate-500 mt-2 font-bold">{t.students} ({enrolledStudents.length})</p>
                                            </div>
                                        </div>

                                        {/* 수업별 원생 목록 및 출결 현황 */}
                                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 pt-3 pl-0 sm:pl-5">
                                            {enrolledStudents.length > 0 ? enrolledStudents.map(student => {
                                                const status = getStudentAttendanceStatus(student.id);
                                                const statusInfo = getAttendanceStatusText(status);
                                                const record = attendance.find(a => a.studentId === student.id && a.date === today);

                                                // 배경색 결정
                                                let studentBgColor = 'bg-white';
                                                let borderColor = 'border-slate-200';
                                                if (status === 'present') { studentBgColor = 'bg-green-50'; borderColor = 'border-green-200'; }
                                                else if (status === 'late') { studentBgColor = 'bg-yellow-50'; borderColor = 'border-yellow-200'; }

                                                return (
                                                    <div
                                                        key={student.id}
                                                        className={`flex items-center text-sm p-3 rounded-lg border transition-colors ${borderColor} ${studentBgColor}`}
                                                    >
                                                        <div className="flex items-center gap-3 flex-shrink-0">
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 border border-slate-200">
                                                                {student.name[0]}
                                                            </div>
                                                        </div>

                                                        {/* 가로 한 줄 표시를 위한 Flex 레이아웃 및 항목 분리 */}
                                                        <div className="flex items-center justify-between w-full min-w-0 text-xs">
                                                            {/* 이름 / 나이 (W-2/5) */}
                                                            <div className="font-bold text-slate-700 truncate w-2/5 pr-1">
                                                                {student.name} <span className="font-normal text-slate-500">({calculateAge(student.birthDate)}세)</span>
                                                            </div>

                                                            {/* 학교 / 학년 (W-1/5) */}
                                                            <div className="text-slate-400 truncate w-1/5 pr-1">
                                                                {student.grade}
                                                            </div>

                                                            {/* 시간 (W-1/5) */}
                                                            <div className="font-mono text-slate-500 w-1/5 text-center">
                                                                {formatTime(record?.time)}
                                                            </div>

                                                            {/* 상태 (W-1/5) */}
                                                            <div className="w-1/5 text-right flex-shrink-0">
                                                                {status !== 'none' && (
                                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${statusInfo.color} ${statusInfo.bg}`}>
                                                                        {statusInfo.text}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            }) : <p className="text-slate-400 text-xs text-center col-span-full py-2">{t.noResults}</p>}
                                        </div>
                                    </div>
                                );
                            }) : <p className="text-slate-400 text-sm text-center py-4">{t.noResults}</p>}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-300">
                        <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                            <BarChart3 size={18} className="text-purple-500" /> {t.unpaidTrend}
                        </h3>
                        <div className="flex items-end justify-between h-40 gap-2">
                            {unpaidTrend.map((d, i) => (
                                <div key={i} className="flex flex-col items-center flex-1">
                                    <div
                                        className="w-full bg-purple-100 rounded-t-lg relative group transition-all hover:bg-purple-300"
                                        style={{ height: `${maxUnpaid > 0 ? (d.amount / maxUnpaid) * 100 : 0}%` }}
                                    >
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-white px-2 py-1 rounded shadow-sm border border-slate-100">
                                            {(d.amount / 10000).toFixed(0)}만
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 mt-2 font-medium">{d.month}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-300">
                        <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <CheckSquare size={18} className="text-green-500" /> {t.todoTitle}
                        </h3>
                        <div className="flex gap-2 mb-4">
                            <select className="p-2 border border-slate-200 rounded-xl outline-none text-sm w-1/3 text-slate-600 focus:border-green-400" value={newTodoClassId} onChange={(e) => setNewTodoClassId(e.target.value)}>
                                <option value="">All Classes</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <input
                                type="text"
                                className="flex-1 p-2 border border-slate-200 rounded-xl outline-none text-sm focus:border-green-400 placeholder:text-slate-300"
                                placeholder={t.todoPlaceholder}
                                value={newTodoText}
                                onChange={(e) => setNewTodoText(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
                            />
                            <button onClick={handleAddTodo} className="bg-green-500 text-white px-4 rounded-xl hover:bg-green-600 transition-colors shadow-sm">
                                <Plus size={20} />
                            </button>
                        </div>
                        <div className="space-y-2">
                            {todos.map(todo => {
                                const cls = classes.find(c => c.id === todo.classId);
                                return (
                                    <div key={todo.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors group border border-transparent hover:border-slate-100">
                                        <button onClick={() => onToggleTodo(todo.id)} className={`text-slate-300 hover:text-green-500 transition-colors ${todo.done ? 'text-green-500' : ''}`}>
                                            {todo.done ? <CheckCircle size={20} /> : <div className="w-5 h-5 border-2 border-slate-300 rounded-full" />}
                                        </button>
                                        <div className="flex-1">
                                            <p className={`text-sm ${todo.done ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}`}>{todo.text}</p>
                                            {cls && <span className="text-[10px] bg-indigo-50 text-indigo-500 px-2 py-0.5 rounded mt-1 inline-block font-bold">{cls.name}</span>}
                                        </div>
                                        <button onClick={() => onDeleteTodo(todo.id)} className="text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
            </div>
        </div>
    );
};

export default Dashboard;