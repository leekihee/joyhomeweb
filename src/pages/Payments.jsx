import React, { useState, useMemo } from 'react';
import { CheckCircle, XCircle, AlertCircle, Calendar, DollarSign, User, ChevronDown, ChevronRight, RefreshCw, CreditCard, Banknote, Search } from 'lucide-react';
import PaymentModal from '../components/modals/PaymentModal';

const Payments = ({ payments, students, classes, attendance, t, onUpdate, onAdd }) => {
    const [activeTab, setActiveTab] = useState('overview'); // overview, unpaid, paid, refund
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [expandedStudentId, setExpandedStudentId] = useState(null);
    const [showPayModal, setShowPayModal] = useState(false);
    const [paymentTarget, setPaymentTarget] = useState(null); // The billing record being paid
    const [searchTerm, setSearchTerm] = useState('');

    // Helper: Check if a date string (YYYY-MM-DD) corresponds to one of the class days (Mon, Tue...)
    const isClassDay = (dateStr, classDays) => {
        const date = new Date(dateStr);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }); // Mon, Tue...
        return classDays.includes(dayName);
    };

    // 1. Billing Calculation Engine
    const billingRecords = useMemo(() => {
        const records = [];
        if (!students || !classes) return [];

        students.forEach(student => {
            // Filter active or paused students (paused might still have outstanding fees)
            if (student.status === 'out') return;

            const studentClasses = classes.filter(c => student.classIds && student.classIds.includes(c.id));

            // Enhanced Join Date Check
            let joinDateStr = student.joinDate;
            let studentJoinMonth = '9999-99'; // Default to FUTURE if unknown, so we don't charge past.

            if (joinDateStr) {
                // Check format. If DD/MM/YYYY (e.g. 20/05/2024), convert to YYYY-MM
                if (joinDateStr.includes('/')) {
                    const parts = joinDateStr.split('/');
                    if (parts.length === 3) {
                        // assuming DD/MM/YYYY
                        studentJoinMonth = `${parts[2]}-${parts[1]}`;
                    }
                } else {
                    // Assume YYYY-MM-DD
                    studentJoinMonth = joinDateStr.slice(0, 7);
                }
            } else {
                // If missing, assume they joined TODAY (so no historical debt generated).
                studentJoinMonth = new Date().toISOString().slice(0, 7);
            }

            // Logic: If Student Joined Month is AFTER Selected Month --> SKIP
            // Example: Joined 2025-02. Selected 2025-01. '2025-02' > '2025-01'. SKIP.
            if (studentJoinMonth > selectedMonth) {
                // console.log(`Skipping ${student.name} (Joined: ${studentJoinMonth}) for ${selectedMonth}`);
                return;
            }

            studentClasses.forEach(cls => {
                let expected = 0;
                let attendanceCount = 0;
                let attendedDates = [];

                if (cls.type === 'session') {
                    // Session-based: Calculate based on attendance
                    // Filter attendance for this student, this month, and matching class days
                    const validAttendance = attendance.filter(a => {
                        const isThisMonth = a.date.startsWith(selectedMonth);
                        const isStudent = a.studentId === student.id;
                        const isPresent = a.status === 'present' || a.status === 'late';
                        // Weak logic: assume attendance on a class day belongs to this class
                        // This is a limitation of the current data model (attendance has no classId)
                        const isDayMatch = isClassDay(a.date, cls.days || []);
                        return isThisMonth && isStudent && isPresent && isDayMatch;
                    });
                    attendanceCount = validAttendance.length;
                    attendedDates = validAttendance.map(a => a.date);
                    expected = attendanceCount * Number(cls.feePerSession);
                } else {
                    // Period-based (Monthly Flat)
                    // If student is enrolled in this month, full fee.
                    // Simplified: Always full fee if enrolled.
                    expected = Number(cls.feePerSession);
                }

                // Calculate Paid Amount
                // We need to link payments to classes.
                // Assuming payments have 'classId'. If not, we might use 'className'.
                // Initial Data used 'className'. Let's try to match by ID or Name.
                const paidRecs = payments.filter(p => {
                    const isStudent = p.studentId === student.id;
                    const isMonth = p.month === selectedMonth;
                    const isClass = p.classId === cls.id || p.className === cls.name;
                    return isStudent && isMonth && isClass;
                });

                const paid = paidRecs.reduce((sum, p) => sum + Number(p.amount), 0);
                const unpaid = Math.max(0, expected - paid);

                records.push({
                    recordId: `${student.id}-${cls.id}-${selectedMonth}`,
                    student,
                    class: cls,
                    month: selectedMonth,
                    expectedAmount: expected,
                    paidAmount: paid,
                    unpaidAmount: unpaid,
                    attendanceCount,
                    attendedDates,
                    status: unpaid === 0 && expected > 0 ? 'paid' : (paid > 0 ? 'partial' : 'unpaid'),
                    history: paidRecs
                });
            });
        });
        return records;
    }, [students, classes, attendance, payments, selectedMonth]);

    // 2. Grouping by Student
    const studentGroups = useMemo(() => {
        const groups = {};
        billingRecords.forEach(rec => {
            if (!groups[rec.student.id]) {
                groups[rec.student.id] = {
                    student: rec.student,
                    records: [],
                    totalExpected: 0,
                    totalPaid: 0,
                    totalUnpaid: 0
                };
            }
            groups[rec.student.id].records.push(rec);
            groups[rec.student.id].totalExpected += rec.expectedAmount;
            groups[rec.student.id].totalPaid += rec.paidAmount;
            groups[rec.student.id].totalUnpaid += rec.unpaidAmount;
        });
        // Filter by searchTerm
        const allGroups = Object.values(groups);
        if (searchTerm) {
            return allGroups.filter(g => g.student.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        return allGroups;
    }, [billingRecords, searchTerm]);

    // 3. Handlers
    const handlePayClick = (record) => {
        console.log("Pay Click:", record);
        setPaymentTarget(record);
        setShowPayModal(true);
    };

    const handleProcessPayment = (paymentData) => {
        // paymentData coming from Keypad/Modal is the "payment transaction"
        // We need to add this to 'payments' collection
        // Construct the payload
        const newPayment = {
            studentId: paymentTarget.student.id,
            classId: paymentTarget.class.id,
            className: paymentTarget.class.name,
            month: selectedMonth,
            amount: Number(paymentData.amount),
            method: paymentData.method,
            discount: paymentData.discount,
            date: new Date().toISOString(), // Transaction timestamp
            paidDate: new Date().toISOString().slice(0, 10), // User selected date or today
            status: 'paid' // Transaction status
        };
        onAdd(newPayment);
        setShowPayModal(false);
        setPaymentTarget(null);
    };

    const handleRefund = (record, amount) => {
        if (!amount || amount <= 0) return;
        if (!window.confirm(t.msgRefundConfirm || "Confirm Refund?")) return;

        // Refund is essentially a negative payment
        const refundPayment = {
            studentId: record.student.id,
            classId: record.class.id,
            className: record.class.name,
            month: record.month,
            amount: -Number(amount), // Negative amount
            method: 'cash', // Default refund method? Or input. Simplified to cash.
            discount: 'none',
            date: new Date().toISOString(),
            paidDate: new Date().toISOString().slice(0, 10),
            status: 'refund',
            description: 'Refund'
        };
        onAdd(refundPayment);
    };

    // Calculate Dashboard Stats
    const stats = useMemo(() => {
        let totalExpected = 0;
        let totalPaid = 0;
        let totalUnpaid = 0;
        let cashTotal = 0;
        let transferTotal = 0;

        // Use billingRecords for precise expected/unpaid stats
        billingRecords.forEach(r => {
            totalExpected += r.expectedAmount;
            totalUnpaid += r.unpaidAmount;
        });

        // Use raw payments for precise Cash/Transfer stats
        payments.filter(p => p.month === selectedMonth).forEach(p => {
            totalPaid += Number(p.amount);
            if (p.method === 'cash') cashTotal += Number(p.amount);
            if (p.method === 'transfer') transferTotal += Number(p.amount);
        });

        return { totalExpected, totalPaid, totalUnpaid, cashTotal, transferTotal };
    }, [billingRecords, payments, selectedMonth]);


    // 4. Paid List Logic (Directly from Payments collection to ensure we show everything)
    const paidStudentGroups = useMemo(() => {
        const groups = {};
        // Filter payments for this month
        // We consider ANY payment in this month as valid to show, regardless of class linkage
        const monthPayments = payments.filter(p => p.month === selectedMonth);

        monthPayments.forEach(p => {
            const sId = p.studentId;
            if (!groups[sId]) {
                const student = students.find(s => s.id === sId) || { id: sId, name: p.studentName || 'Unknown Student' };
                groups[sId] = {
                    student,
                    items: [],
                    total: 0
                };
            }
            groups[sId].items.push(p);
            groups[sId].total += Number(p.amount);
        });

        const result = Object.values(groups);
        if (searchTerm) {
            return result.filter(g => g.student.name && g.student.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        return result;
    }, [payments, selectedMonth, students, searchTerm]);

    // Debugging
    console.log(`[Payments] Month: ${selectedMonth}, Loaded Payments:`, payments.filter(p => p.month === selectedMonth));


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.payments}</h2>
                <div className="flex items-center gap-4">
                    {/* Search Bar */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder={t.searchPlaceholder}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-pink-300 w-full md:w-64"
                        />
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    </div>

                    <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                        <Calendar size={18} className="text-slate-400 ml-2" />
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="outline-none text-slate-700 font-bold bg-transparent pr-2"
                        />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl w-fit overflow-x-auto">
                {['overview', 'unpaid', 'paid', 'refund'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-5 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab
                            ? 'bg-white text-pink-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        {t[`tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`]}
                    </button>
                ))}
            </div>

            {/* CONTENT: Overview */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Expected</p>
                        <p className="text-2xl font-extrabold text-slate-800">{stats.totalExpected.toLocaleString()} {t.unitCurrency}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Paid</p>
                        <p className="text-2xl font-extrabold text-green-500">{stats.totalPaid.toLocaleString()} {t.unitCurrency}</p>
                        <div className="mt-3 flex gap-3 text-xs font-bold text-slate-500">
                            <span className="flex items-center gap-1"><Banknote size={12} /> {stats.cashTotal.toLocaleString()}</span>
                            <span className="flex items-center gap-1"><CreditCard size={12} /> {stats.transferTotal.toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{t.tabUnpaid}</p>
                        <p className="text-2xl font-extrabold text-pink-500">{stats.totalUnpaid.toLocaleString()} {t.unitCurrency}</p>
                    </div>
                </div>
            )}

            {/* CONTENT: Unpaid List */}
            {activeTab === 'unpaid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {studentGroups.filter(g => g.totalUnpaid > 0).map(group => (
                        <div key={group.student.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-fit">
                            <button
                                onClick={() => setExpandedStudentId(expandedStudentId === group.student.id ? null : group.student.id)}
                                className="w-full bg-white p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-full ${expandedStudentId === group.student.id ? 'bg-pink-100 text-pink-500' : 'bg-slate-100 text-slate-400'}`}>
                                        <User size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-bold text-slate-800 text-lg">{group.student.name}</p>
                                        <p className="text-xs text-slate-400 font-bold">{group.records.length} Classes</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-extrabold text-pink-500 text-lg">{group.totalUnpaid.toLocaleString()} {t.unitCurrency}</p>
                                    <p className="text-xs text-slate-400 font-bold">Unpaid Total</p>
                                </div>
                            </button>

                            {expandedStudentId === group.student.id && (
                                <div className="border-t border-slate-100 bg-slate-50 p-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                                    {group.records.filter(r => r.unpaidAmount > 0).map(rec => (
                                        <div key={rec.recordId} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-bold text-slate-700">{rec.class.name}</h4>
                                                    <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{t[`type${rec.class.type.charAt(0).toUpperCase() + rec.class.type.slice(1)}`]}</span>
                                                </div>
                                                <div className="text-xs text-slate-500 space-y-0.5">
                                                    {rec.class.type === 'session' && (
                                                        <p>Attended: <span className="font-bold text-slate-700">{rec.attendanceCount} sessions</span> ({rec.attendedDates.length} days)</p>
                                                    )}
                                                    <p>Exp: {rec.expectedAmount.toLocaleString()} - Paid: {rec.paidAmount.toLocaleString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <p className="font-bold text-pink-500">{rec.unpaidAmount.toLocaleString()} {t.unitCurrency}</p>
                                                <button
                                                    onClick={() => handlePayClick(rec)}
                                                    className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-lg shadow-md shadow-pink-200 transition-all"
                                                >
                                                    {t.btnPay}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {studentGroups.filter(g => g.totalUnpaid > 0).length === 0 && (
                        <div className="col-span-full text-center py-16 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">{t.noResults}</div>
                    )}
                </div>
            )}

            {/* CONTENT: Paid List */}
            {activeTab === 'paid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {paidStudentGroups.length > 0 ? paidStudentGroups.map(group => (
                        <div key={group.student.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-fit">
                            <button
                                onClick={() => setExpandedStudentId(expandedStudentId === group.student.id ? null : group.student.id)}
                                className="w-full bg-white p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-full border ${expandedStudentId === group.student.id ? 'bg-green-100 text-green-500 border-green-200' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                                        <CheckCircle size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-bold text-slate-800 text-lg">{group.student.name}</p>
                                        <p className="text-xs text-slate-400 font-bold">{group.items.length} Payments</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-extrabold text-green-500 text-lg">{group.total.toLocaleString()} {t.unitCurrency}</p>
                                    <p className="text-xs text-slate-400 font-bold">Paid Total</p>
                                </div>
                            </button>

                            {expandedStudentId === group.student.id && (
                                <div className="border-t border-slate-100 bg-slate-50 p-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                                    {group.items.map((hist, idx) => (
                                        <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
                                            <div>
                                                <p className="font-bold text-slate-700">{hist.className || 'Unknown Class'}</p>
                                                <p className="text-xs text-slate-400 font-bold mt-1">
                                                    {hist.paidDate} • {t[`method${hist.method?.charAt(0).toUpperCase() + hist.method?.slice(1)}`] || hist.method}
                                                </p>
                                            </div>
                                            <div className="font-bold text-green-600">
                                                {Number(hist.amount).toLocaleString()} {t.unitCurrency}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )) : (
                        <div className="col-span-full text-center py-16 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">{t.noResults}</div>
                    )}
                </div>
            )}

            {/* CONTENT: Refund */}
            {activeTab === 'refund' && (
                <div className="space-y-4">
                    {/* Similar to Paid, but with Refund Button */}
                    {studentGroups.filter(g => g.totalPaid > 0).map(group => (
                        <div key={group.student.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="w-full bg-white p-4 flex items-center justify-between border-b border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="p-2 rounded-full bg-slate-100 text-slate-400"><User size={20} /></div>
                                    <div>
                                        <p className="font-bold text-slate-800 text-lg">{group.student.name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-extrabold text-slate-700 text-lg">{group.totalPaid.toLocaleString()} {t.unitCurrency}</p>
                                    <p className="text-xs text-slate-400 font-bold">Refundable</p>
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50 space-y-3">
                                {group.records.filter(r => r.paidAmount > 0).map(rec => (
                                    <div key={rec.recordId} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
                                        <div>
                                            <h4 className="font-bold text-slate-700">{rec.class.name}</h4>
                                            <p className="text-xs text-slate-500">Paid: {rec.paidAmount.toLocaleString()} {t.unitCurrency}</p>
                                        </div>
                                        <div>
                                            <button
                                                onClick={() => {
                                                    const amount = prompt(t.labelRefundAmount, rec.paidAmount);
                                                    if (amount) handleRefund(rec, amount);
                                                }}
                                                className="px-3 py-1.5 border border-slate-300 hover:border-red-300 hover:text-red-500 hover:bg-red-50 text-slate-500 text-xs font-bold rounded-lg transition-all"
                                            >
                                                {t.btnProcessRefund}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            {showPayModal && paymentTarget && (
                <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <PaymentModal
                        selectedPayment={{
                            amount: paymentTarget.unpaidAmount // Default amount is unpaid amount
                        }}
                        t={t}
                        onClose={() => setShowPayModal(false)}
                        onPay={handleProcessPayment}
                    />
                </div>
            )}
        </div>
    );
};

export default Payments;