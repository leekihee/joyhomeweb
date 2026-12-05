import React, { useState, useRef } from 'react';
import { CalendarCheck, CreditCard, MessageCircle, X, Calendar, Printer } from 'lucide-react';

const StudentDetailModal = ({ student, classes, attendance, payments, counseling, t, lang, onClose }) => {
    const [activeTab, setActiveTab] = useState('attendance'); // 'attendance', 'payments', 'counseling'
    const printRef = useRef();

    const studentClasses = classes.filter(c => student.classIds && student.classIds.includes(c.id));
    const studentAttendance = attendance.filter(a => a.studentId === student.id);
    const studentCounseling = counseling.filter(c => c.studentId === student.id).sort((a, b) => new Date(b.date) - new Date(a.date));

    // 🚩 수납 로직 (기존 유지)
    const studentPayments = payments.filter(p => p.studentId === student.id);
    const groupedPayments = studentPayments.reduce((acc, p) => {
        const month = p.month;
        if (!acc[month]) {
            acc[month] = { totalBilled: 0, totalPaid: 0, records: [] };
        }
        if (['unpaid', 'paid'].includes(p.status)) acc[month].totalBilled += p.amount;
        if (p.status === 'paid') acc[month].totalPaid += p.amount;
        acc[month].records.push(p);
        return acc;
    }, {});

    const overallUnpaid = Object.keys(groupedPayments).reduce((sum, month) => {
        const data = groupedPayments[month];
        return sum + (data.totalBilled - data.totalPaid);
    }, 0);

    const sortedMonths = Object.keys(groupedPayments).sort().reverse();

    // Helper: Localized Weekday
    const getWeekday = (date, language) => {
        const dayIndex = date.getDay(); // 0=Sun, 1=Mon...
        if (language === 'vi') {
            const map = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
            return map[dayIndex];
        }
        // distinct short en
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    };

    // Attendance Calendar Logic (Recent 6 Months - specific days only)
    const getCalendarData = () => {
        const months = [];
        const today = new Date();
        const validWeekDays = new Set();
        studentClasses.forEach(c => {
            if (c.days) c.days.forEach(d => validWeekDays.add(d));
        });

        // 6 Months Back
        for (let i = 0; i < 6; i++) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const year = d.getFullYear();
            const month = d.getMonth();
            const monthName = d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : (lang === 'vi' ? 'vi-VN' : 'en-US'), { month: 'long', year: 'numeric' });
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            const validDays = [];

            for (let day = 1; day <= daysInMonth; day++) {
                const dateObj = new Date(year, month, day);
                const dateStr = [
                    year,
                    String(month + 1).padStart(2, '0'),
                    String(day).padStart(2, '0')
                ].join('-');

                const weekDayShort = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

                if (validWeekDays.has(weekDayShort)) {
                    let status = 'none';
                    const record = studentAttendance.find(a => a.date === dateStr);

                    if (record) {
                        status = record.status; // present, late, absent
                    } else {
                        // Compare dates properly
                        const checkDate = new Date(year, month, day);
                        const nowDate = new Date();
                        nowDate.setHours(0, 0, 0, 0);

                        if (checkDate < nowDate) {
                            status = 'absent'; // Past class day with no record -> Absent (Red)
                        } else {
                            status = 'future'; // Future class day -> Gray
                        }
                    }
                    validDays.push({ day, date: dateStr, status, dateObj });
                }
            }
            if (validDays.length > 0) {
                months.push({ name: monthName, days: validDays });
            }
        }
        return months;
    };

    const calendarMonths = getCalendarData();

    const getDayColor = (status) => {
        switch (status) {
            case 'present': return 'bg-green-500 text-white shadow-green-200';
            case 'late': return 'bg-yellow-400 text-white shadow-yellow-200';
            case 'absent': return 'bg-red-500 text-white shadow-red-200';
            case 'future': return 'bg-slate-200 text-slate-400';
            default: return 'text-slate-300';
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <style>
                {`
                    @media print {
                        @page { size: landscape; margin: 10mm; }
                        body * { visibility: hidden; }
                        .student-detail-modal, .student-detail-modal * { visibility: visible; }
                        .student-detail-modal {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100% !important;
                            height: auto !important;
                            max-height: none !important;
                            overflow: visible !important;
                            background: white;
                            border: none !important;
                            box-shadow: none !important;
                        }
                        .overflow-y-auto {
                            overflow: visible !important;
                            height: auto !important;
                            max-height: none !important;
                        }
                        .no-print { display: none !important; }
                        
                        /* 2-Column Grid for Print */
                        .attendance-grid {
                            display: grid !important;
                            grid-template-columns: repeat(2, 1fr) !important;
                            gap: 15px !important;
                            width: 100% !important;
                        }
                        .attendance-grid > div {
                            page-break-inside: avoid;
                            break-inside: avoid;
                            margin-top: 0 !important; /* Override space-y */
                            border: 1px solid #e2e8f0 !important;
                        }

                        /* Compact view for print */
                        .p-4, .p-5, .p-6 { padding: 0.5rem !important; }
                        .gap-6 { gap: 0.5rem !important; }
                        .gap-4 { gap: 0.25rem !important; }
                        .mb-3 { margin-bottom: 0.25rem !important; }
                        .text-lg { font-size: 1rem !important; }
                        .h-16 { height: 3rem !important; width: 3rem !important; }
                        .w-16 { width: 3rem !important; height: 3rem !important; }
                    }
                `}
            </style>
            <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-slate-300 student-detail-modal">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-purple-50">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-white border-4 border-purple-100 flex items-center justify-center overflow-hidden shadow-sm">
                            {student.photo ? <img src={student.photo} className="w-full h-full object-cover" alt={student.name} /> : <span className="text-2xl font-bold text-purple-600">{student.name[0]}</span>}
                        </div>
                        <div>
                            <h3 className="text-2xl font-extrabold text-slate-800">{student.name}</h3>
                            <p className="text-sm text-slate-500 font-bold">{student.school} | {student.phone}</p>
                            <p className="text-xs text-slate-400 mt-1">PIN: {student.pin}</p>
                        </div>
                    </div>
                    <div className="flex gap-2 no-print">
                        <button onClick={handlePrint} className="p-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors shadow-lg flex items-center gap-2 font-bold text-sm">
                            <Printer size={18} /> Print
                        </button>
                        <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600 transition-colors" /></button>
                    </div>
                </div>

                <div className="p-6 border-b border-slate-200 flex gap-4 overflow-x-auto flex-shrink-0 bg-white">
                    {studentClasses.length > 0 ? studentClasses.map(cls => (
                        <span key={cls.id} className="text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-full whitespace-nowrap flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-indigo-400"></div> {cls.name} <span className="opacity-60">({cls.days?.join('/')} {cls.startTime})</span>
                        </span>
                    )) : <span className="text-sm text-slate-400">No enrolled classes</span>}
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 p-4 border-b border-slate-200 bg-slate-50 flex-shrink-0 no-print">
                    {[
                        { id: 'attendance', label: t.attendance, icon: CalendarCheck, count: studentAttendance.length },
                        { id: 'payments', label: t.payments, icon: CreditCard, count: studentPayments.length },
                        { id: 'counseling', label: t.counseling, icon: MessageCircle, count: studentCounseling.length },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === tab.id ? 'bg-white text-pink-600 shadow-sm border border-pink-200 ring-1 ring-pink-50' : 'text-slate-500 hover:bg-slate-200'
                                }`}
                        >
                            <tab.icon size={16} /> {tab.label} ({tab.count})
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                    {(activeTab === 'attendance') && (
                        <div className="space-y-4 attendance-grid">
                            {calendarMonths.map((month, idx) => (
                                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center">
                                    <div className="min-w-[120px] md:border-r md:border-slate-100 md:pr-6">
                                        <h4 className="font-extrabold text-slate-700 text-lg uppercase tracking-tight">{month.name}</h4>
                                        <p className="text-xs text-slate-400 font-bold mt-1">{month.days.filter(d => d.status === 'present').length} Present</p>
                                    </div>
                                    <div className="flex-1 flex flex-wrap gap-3">
                                        {month.days.map((d, dIdx) => (
                                            <div key={dIdx} className="flex flex-col items-center gap-1 group">
                                                <span className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">{getWeekday(d.dateObj, lang)}</span>
                                                <div
                                                    className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold shadow-sm transition-transform group-hover:scale-110 ${getDayColor(d.status)}`}
                                                >
                                                    {d.day}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'payments' && (
                        // Existing Payments UI
                        <div className="space-y-6">
                            <div className="p-5 rounded-sm shadow-sm border border-slate-300 bg-white">
                                <p className="text-sm font-bold text-slate-500 mb-2">Total Unpaid Balance</p>
                                <h3 className={`text-3xl font-extrabold ${overallUnpaid > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                    {overallUnpaid.toLocaleString()} {t.unitCurrency}
                                </h3>
                            </div>
                            {sortedMonths.map(month => {
                                const data = groupedPayments[month];
                                const unpaid = data.totalBilled - data.totalPaid;
                                const isPaid = unpaid <= 0;
                                return (
                                    <div key={month} className="p-5 rounded-xl border border-slate-300 bg-white shadow-sm">
                                        <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100">
                                            <h4 className="text-lg font-bold text-slate-700">{month}</h4>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${isPaid ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                                {isPaid ? t.tabPaid : t.tabUnpaid}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 text-sm font-medium">
                                            <div><p className="text-slate-400 text-xs">BILLED</p><p className="font-bold text-slate-700">{data.totalBilled.toLocaleString()}</p></div>
                                            <div><p className="text-slate-400 text-xs">PAID</p><p className="font-bold text-green-600">{data.totalPaid.toLocaleString()}</p></div>
                                            <div><p className="text-slate-400 text-xs">BALANCE</p><p className={`font-bold ${unpaid > 0 ? 'text-red-500' : 'text-green-500'}`}>{unpaid.toLocaleString()}</p></div>
                                        </div>
                                        {/* Records */}
                                        <div className="mt-3 space-y-1">
                                            {data.records.filter(r => r.status === 'paid').map(r => (
                                                <div key={r.id} className="text-xs flex justify-between bg-slate-50 p-1.5 rounded text-slate-500">
                                                    <span>{r.paidDate} ({r.method})</span>
                                                    <span className="font-bold text-green-600">{r.amount.toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    {activeTab === 'counseling' && (
                        <div className="space-y-4">
                            {studentCounseling.map(c => (
                                <div key={c.id} className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-pink-500">{c.date}</span>
                                        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full uppercase tracking-wider">{c.type}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 mb-2 whitespace-pre-wrap">{c.content}</p>
                                    <div className="text-xs text-slate-500 flex justify-between border-t border-slate-50 pt-2">
                                        <span>By {c.counselor}</span>
                                        <span>For {c.target}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDetailModal;
