import React, { useState } from 'react';
import { X, Printer, Calculator, Calendar, User } from 'lucide-react';

const TuitionModal = ({ isOpen, onClose, cls, students, attendance, t }) => {
    const [selectedMonth, setSelectedMonth] = useState(cls?.yearMonth || new Date().toISOString().slice(0, 7));

    if (!isOpen || !cls) return null;

    // Filter students in this class
    const enrolledStudents = students.filter(s => s.classIds && s.classIds.includes(cls.id));

    // Helper: Get dates in a month for specific days of week
    const getScheduledDates = (yearMonth, classDays) => {
        const [year, month] = yearMonth.split('-').map(Number);
        const dates = [];
        const date = new Date(year, month - 1, 1);
        const dayMap = { 'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6 };
        const targetDays = classDays.map(d => dayMap[d]);

        while (date.getMonth() === month - 1) {
            if (targetDays.includes(date.getDay())) {
                const y = date.getFullYear();
                const mm = String(date.getMonth() + 1).padStart(2, '0');
                const dd = String(date.getDate()).padStart(2, '0');
                dates.push(`${y}-${mm}-${dd}`);
            }
            date.setDate(date.getDate() + 1);
        }
        return dates;
    };

    const scheduledDates = getScheduledDates(selectedMonth, cls.days || []);

    const calculateTuition = (studentId) => {
        const studentAttendance = attendance.filter(a =>
            a.studentId === studentId &&
            scheduledDates.includes(a.date) &&
            (a.status === 'present' || a.status === 'late')
        );

        const attendedDates = studentAttendance
            .map(a => parseInt(a.date.split('-')[2])) // Get day part as number
            .sort((a, b) => a - b)
            .join(', ');

        if (cls.type === 'period') {
            return {
                base: cls.feePerSession,
                attended: studentAttendance.length,
                scheduled: scheduledDates.length,
                total: cls.feePerSession,
                detail: 'Monthly Flat',
                dates: attendedDates
            };
        }

        const attendedCount = studentAttendance.length;
        const total = attendedCount * cls.feePerSession;

        return {
            base: cls.feePerSession,
            attended: attendedCount,
            scheduled: scheduledDates.length,
            total: total,
            detail: `${attendedCount} sessions x ${cls.feePerSession.toLocaleString()}₫`,
            dates: attendedDates
        };
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 tuition-modal-overlay">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] no-print">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <Calculator className="text-purple-500" /> {cls.name} - Tuition Fees
                        </h3>
                        <p className="text-sm text-slate-500 font-medium">Monthly breakdown and print</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 shadow-sm">
                            <Calendar size={16} className="text-slate-400" />
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="text-sm font-bold text-slate-700 outline-none"
                            />
                        </div>
                        <button
                            onClick={handlePrint}
                            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-slate-200"
                        >
                            <Printer size={18} /> {t.btnPrint || 'Print'}
                        </button>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 pt-4">
                    <div className="mb-6 flex justify-between items-end">
                        <div>
                            <h4 className="text-lg font-bold text-slate-700">{selectedMonth} Tuition List</h4>
                            <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
                                {scheduledDates.length} Scheduled Sessions in this month
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-slate-800">Total Students: {enrolledStudents.length}</p>
                            <p className="text-xs text-slate-400">{new Date().toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="overflow-hidden border border-slate-200 rounded-xl shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-12 text-center">No.</th>
                                    <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                                    <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Sessions</th>
                                    <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Breakdown</th>
                                    <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {enrolledStudents.map((student, index) => {
                                    const tuition = calculateTuition(student.id);
                                    return (
                                        <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-4 py-3 text-sm font-medium text-slate-400 text-center">{index + 1}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-200 overflow-hidden">
                                                        {student.photo ? <img src={student.photo} className="w-full h-full object-cover" /> : <User size={14} />}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800 leading-none">{student.name}</p>
                                                        <div className="mt-1 flex flex-col">
                                                            <p className="text-[10px] text-slate-400">{student.school}</p>
                                                            {tuition.dates && (
                                                                <p className="text-[10px] text-black font-bold">
                                                                    Dates: {tuition.dates}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-slate-600 text-center">
                                                {tuition.attended} <span className="text-slate-300 font-normal">/ {tuition.scheduled}</span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-500 font-medium italic">
                                                {tuition.detail}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-extrabold text-slate-900 text-right">
                                                {tuition.total.toLocaleString()}₫
                                            </td>
                                        </tr>
                                    );
                                })}
                                {enrolledStudents.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-12 text-center text-slate-400 font-medium">
                                            No students enrolled in this class.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                                <tr>
                                    <td colSpan="4" className="px-4 py-4 text-right font-bold text-slate-600 uppercase text-xs tracking-widest">Grand Total</td>
                                    <td className="px-4 py-4 text-right text-lg font-black text-purple-600">
                                        {enrolledStudents.reduce((sum, s) => sum + calculateTuition(s.id).total, 0).toLocaleString()}₫
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                {/* Footer / Instructions */}
                <div className="p-4 px-8 bg-slate-50 border-t border-slate-100 rounded-b-2xl text-center">
                    <p className="text-[10px] text-slate-400 italic">
                        * Print optimization: The printed page will be formatted for A4 portrait with size 10 font.
                    </p>
                </div>
            </div>

            {/* Print Only Content */}
            <div className="print-area">
                <div className="print-container p-6 font-sans text-black">
                    <div className="flex justify-between items-start mb-6 border-b-2 border-black pb-2">
                        <div>
                            <h1 className="text-xl font-bold uppercase tracking-tighter">JOYHOME ACADEMY</h1>
                            <p className="text-xs font-medium">Monthly Tuition Fee Report</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-sm">{cls.name}</p>
                            <p className="text-xs">Month: {selectedMonth}</p>
                            <p className="text-[9px]">Generated: {new Date().toLocaleString()}</p>
                        </div>
                    </div>

                    <table className="w-full border-collapse border border-black mb-6">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="border border-black px-1 py-1 text-center w-8 text-[9pt]">No</th>
                                <th className="border border-black px-2 py-1 text-[9pt]">Student Name</th>
                                <th className="border border-black px-1 py-1 text-center text-[9pt]">Sessions</th>
                                <th className="border border-black px-2 py-1 text-[9pt]">Fee Breakdown</th>
                                <th className="border border-black px-2 py-1 text-right text-[9pt]">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {enrolledStudents.map((student, index) => {
                                const tuition = calculateTuition(student.id);
                                return (
                                    <tr key={index}>
                                        <td className="border border-black px-1 py-0.5 text-center text-[9pt]">{index + 1}</td>
                                        <td className="border border-black px-2 py-0.5">
                                            <div className="text-[9pt]">{student.name} {student.school ? `(${student.school})` : ''}</div>
                                            {tuition.dates && <div className="text-[8pt] text-gray-700 italic">Dates: {tuition.dates}</div>}
                                        </td>
                                        <td className="border border-black px-1 py-0.5 text-center text-[9pt]">{tuition.attended}/{tuition.scheduled}</td>
                                        <td className="border border-black px-2 py-0.5 italic text-[9pt]">{tuition.detail}</td>
                                        <td className="border border-black px-2 py-0.5 text-right text-[9pt]">{tuition.total.toLocaleString()}₫</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-50">
                                <td colSpan="4" className="border border-black px-2 py-1 text-right font-bold text-[9pt]">TOTAL</td>
                                <td className="border border-black px-2 py-1 text-right text-[10pt] font-black">
                                    {enrolledStudents.reduce((sum, s) => sum + calculateTuition(s.id).total, 0).toLocaleString()}₫
                                </td>
                            </tr>
                        </tfoot>
                    </table>

                    <div className="flex justify-between mt-8">
                        <div className="text-center w-40">
                            <p className="mb-12 text-[9pt]">Teacher Signature</p>
                            <div className="border-t border-black pt-1 text-[9pt]">{t.assignedClasses || 'Teacher'}</div>
                        </div>
                        <div className="text-center w-40">
                            <p className="mb-12 text-[9pt]">Director Signature</p>
                            <div className="border-t border-black pt-1 text-[9pt]">Joyhome Academy</div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .print-area { display: none; }
                @media print {
                    .no-print { display: none !important; }
                    .tuition-modal-overlay {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                        display: block !important;
                        background: white !important;
                        padding: 0 !important;
                        z-index: 99999 !important;
                        backdrop-filter: none !important;
                    }
                    .print-area { 
                        display: block !important; 
                        visibility: visible !important;
                    }
                    body { visibility: hidden !important; }
                    .tuition-modal-overlay, .tuition-modal-overlay * { visibility: visible !important; }
                    
                    @page { size: A4 portrait; margin: 5mm 10mm; }
                    .print-container { width: 100%; font-size: 10pt !important; color: black !important; }
                    table { border-collapse: collapse; width: 100%; }
                    th, td { border: 1px solid black !important; font-size: 9pt !important; color: black !important; padding: 2px 4px !important; line-height: 1.2 !important; font-weight: normal !important; }
                    th { font-weight: bold !important; background-color: #f3f4f6 !important; -webkit-print-color-adjust: exact; }
                    .font-bold { font-weight: bold !important; }
                    .font-black { font-weight: 900 !important; }
                    thead { display: table-header-group; }
                    tfoot { display: table-footer-group; }
                    tr { page-break-inside: avoid; }
                }
            `}</style>
        </div>
    );
};

export default TuitionModal;
