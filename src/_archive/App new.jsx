import React, { useState, useEffect, useRef } from 'react';
import { 
    Users, CalendarCheck, CreditCard, LayoutDashboard, Menu, X, User, Globe, 
    ChevronRight, LogOut, Calculator, Database, PlayCircle, Settings as SettingsIcon,
    Mail, Lock, Save, Trash2, Edit2, Plus, ArrowRight, Wand2, MessageSquare, 
    Calendar, CheckCircle, BarChart3, AlertTriangle, Phone, BookOpen, GraduationCap, Archive, FileDown, FileUp, Clock4, UserCheck, Printer, CheckSquare
} from 'lucide-react';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore'; 

// --- Firebase Config & Init ---
let firebaseConfig;
try {
    const localConfig = localStorage.getItem('joyhome_firebase_config');
    if (localConfig) { firebaseConfig = JSON.parse(localConfig); } else { if (typeof window.__firebase_config !== 'undefined') { firebaseConfig = JSON.parse(window.__firebase_config); } else { firebaseConfig = {}; } }
} catch (e) { firebaseConfig = {}; }
let app, auth, db;
try { if (firebaseConfig && firebaseConfig.apiKey) { app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app); } } catch (e) { console.error("Firebase Init Error:", e); }

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const getCollection = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);

// *******************************************************************
// ✅ 상수 및 언어 설정 (LANG_DATA 사용)
// *******************************************************************

const LANG_DATA = { 
    ko: { 
        appTitle: 'JOYHOME ENGLISH', subtitle: '학원 관리 시스템', dashboard: '대시보드', students: '원생 관리', teachers: '선생님 관리', classes: '수업 관리', attendance: '출결 관리', payments: '수납 관리', counseling: '상담 관리', admin: '관리자', errPermissionDenied: '데이터베이스 권한이 없습니다.', btnUpdate: '수정', btnSave: '저장', btnCancel: '취소', errUserNotFound: '사용자를 찾을 수 없습니다.', kioskDesc: '출결 번호를 입력해주세요', msgWelcome: '학생 등원했습니다!', msgGoodbye: '학생 하원했습니다!', typePeriod: '월정액제', typeSession: '월별회차제', labelPin: '출결번호(PIN)', btnAutoPin: 'PIN 생성', statusActive: '재원', statusPaused: '휴원', statusOut: '퇴원', basicInfo: '기본 정보', labelName: '이름', labelPhone: '연락처', academicInfo: '학원 정보', msgDeleteConfirm: '정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.', unitCurrency: '₫', todoTitle: 'TO-DO LIST', todaysSchedule: '오늘 수업 일정', todaysAttendanceStatus: '금일 원생 출결 현황', unpaidTrend: '월별 미수납 현황 (6개월)', noResults: '데이터가 없습니다.', btnExport: '엑셀 내보내기', btnImport: '엑셀 가져오기', newStudentBtn: '신규 원생 등록', searchPlaceholder: '검색...', labelSchool: '학교/학년', labelStatus: '상태', labelParentName: '부모님 성함', labelJoinDate: '입학일', labelNote: '특이사항 메모', methodCard: '카드', methodCash: '현금', methodTransfer: '계좌이체', modalPayTitle: '수강료 결제', labelFee: '1회당 수강료', labelFinalAmount: '실 결제 금액', btnPay: '결제하기', tabUnpaid: '미납 내역', tabPaid: '수납 완료', tabRefund: '환불', modeKiosk: '키오스크 모드', modeAdmin: '관리자 모드', btnIn: '등원', btnOut: '하원', statusPresent: '출석', statusLate: '지각', statusAbsent: '결석', statusNone: '미등원', lowParticipationAlert: '참여율 저조', labelInstructor: '담당 선생님', labelDays: '수업 요일', labelTime: '수업 시간', btnEndClass: '수업 종료', tabActiveClasses: '진행 중인 수업', tabEndedClasses: '종료된 수업', newClassBtn: '수업 개설', editClassBtn: '수업 수정', newTeacherBtn: '선생님 등록', assignedClasses: '담당 수업', timelineTitle: '상담 이력', newCounselBtn: '상담 일지 작성', targetParent: '학부모', targetStudent: '학생', targetBoth: '학생 + 학부모', typeAcademic: '학업 성취 (성적/과제)', typeAttitude: '학습 태도 (집중/참여)', typeRelationship: '교우 관계', typeCareer: '진로/진학', typeAttendance: '출결 관리', typePayment: '행정/수납', labelCounselor: '상담자', labelCounselDate: '상담 일자', labelCounselMethod: '상담 방법', labelType: '상담 유형', labelContent: '상담 내용', labelNextAction: '조치/계획', methodPhone: '전화', methodVisit: '방문 (내방)', methodMessage: '문자/카톡', methodOnline: '온라인 (Zoom)', loginTitle: '로그인', loginSubtitle: '관리자 계정으로 로그인하세요.', labelEmail: '이메일', labelPassword: '비밀번호', btnLogin: '로그인', btnSignUp: '회원가입 (신규등록)', authError: '오류: ', logout: '로그아웃', errWeakPassword: '비밀번호는 6자리 이상이어야 합니다.', errEmailInUse: '이미 사용 중인 이메일입니다.', errInvalidEmail: '이메일 형식이 올바르지 않습니다.', errUserNotFound: '등록되지 않은 사용자입니다.', errWrongPassword: '비밀번호가 일치하지 않습니다.', btnDemoMode: '데모 모드로 시작하기', dbRequiredTitle: '시스템 시작', dbRequiredDesc: '데이터베이스(Firebase)를 연결하거나 데모 모드로 시작하세요.', genderMale: '남', genderFemale: '여', unitSession: '회', modalStudentTitle: '원생 정보 등록/수정', labelPhoto: '사진 등록', labelDob: '생년월일', labelGender: '성별', labelParentRelation: '관계', statNew: '신규 원생', statActive: '재원생', statPaused: '휴원생', statOut: '퇴원생', settingsTitle: '시스템 설정 및 관리', secConfig: '데이터베이스 연결 설정', secData: '데이터 관리', btnResetData: '데이터베이스 초기화', btnSwitchDemo: '데모 모드로 전환', dbStatusConnected: '연결됨 (Firebase)', dbStatusDisconnected: '연결 안됨', dbConfigPlaceholder: 'Firebase Config JSON (apiKey, authDomain 등)', btnSaveConfig: '설정 저장 및 새로고침', btnClearConfig: '설정 삭제 및 새로고침', errConfigFormat: '올바른 JSON 형식이 아닙니다.', statusTitle: '현재 상태' },
    en: { appTitle: 'JOYHOME ENGLISH', subtitle: 'Academy Mgmt System', dashboard: 'Dashboard', students: 'Students', teachers: 'Teachers', classes: 'Classes', attendance: 'Attendance', payments: 'Payments', counseling: 'Counseling', admin: 'Admin', errPermissionDenied: 'Permission Denied.', btnUpdate: 'Update', btnSave: 'Save', btnCancel: 'Cancel', errUserNotFound: 'User not found.', kioskDesc: 'Enter your PIN', msgWelcome: 'Student Checked In!', msgGoodbye: 'Student Checked Out!', typePeriod: 'Monthly Flat', typeSession: 'Monthly Per-Session', labelPin: 'PIN', btnAutoPin: 'Auto PIN', statusActive: 'Active', statusPaused: 'Paused', statusOut: 'Inactive', basicInfo: 'Basic Info', labelName: 'Name', labelPhone: 'Phone', academicInfo: 'Academic Info', msgDeleteConfirm: 'Permanently delete this class?', unitCurrency: '₫', todoTitle: 'TO-DO LIST', todaysSchedule: "Today's Schedule", todaysAttendanceStatus: "Today's Attendance", unpaidTrend: 'Unpaid Fees (6 Months)', noResults: 'No data found.', btnExport: 'Export CSV', btnImport: 'Import Excel/CSV', newStudentBtn: 'Add Student', searchPlaceholder: 'Search...', labelSchool: 'School', labelStatus: 'Status', labelParentName: 'Parent Name', labelJoinDate: 'Join Date', labelNote: 'Notes', methodCard: 'Card', methodCash: 'Cash', methodTransfer: 'Transfer', modalPayTitle: 'Payment', labelFee: 'Fee (Per Session)', labelFinalAmount: 'Final Amount', btnPay: 'Pay', tabUnpaid: 'Unpaid', tabPaid: 'Paid', tabRefund: 'Refund', modeKiosk: 'Kiosk', modeAdmin: 'Admin Mode', btnIn: 'Check In', btnOut: 'Check Out', statusPresent: 'Present', statusLate: 'Late', statusAbsent: 'Absent', statusNone: '-', lowParticipationAlert: 'Low Participation', labelInstructor: 'Instructor', labelDays: 'Days', labelTime: 'Time', btnEndClass: 'End Class', tabActiveClasses: 'Active Classes', tabEndedClasses: 'Ended Classes', newClassBtn: 'Add Class', editClassBtn: 'Edit Class', newTeacherBtn: 'Add Teacher', assignedClasses: 'Classes', timelineTitle: 'History', newCounselBtn: 'New Log', targetParent: 'Parent', targetStudent: 'Student', targetBoth: 'Both', typeAcademic: 'Academic', typeAttitude: 'Attitude', typeRelationship: 'Relationship', typeCareer: 'Career', typeAttendance: 'Attendance', typePayment: 'Admin/Payment', labelCounselor: 'Counselor', labelCounselDate: 'Date', labelCounselMethod: 'Method', labelType: 'Type', labelContent: 'Content', labelNextAction: 'Next Action/Plan', methodPhone: 'Phone', methodVisit: 'Visit', methodMessage: 'Message', methodOnline: 'Online', loginTitle: 'Login', loginSubtitle: 'Sign in to admin account.', labelEmail: 'Email', labelPassword: 'Password', btnLogin: 'Login', btnSignUp: 'Sign Up', authError: 'Auth Error: ', logout: 'Logout', errWeakPassword: 'Password should be at least 6 characters.', errEmailInUse: 'Email already in use.', errInvalidEmail: 'Invalid email format.', errUserNotFound: 'User not found.', errWrongPassword: 'Wrong password.', btnDemoMode: 'Start Demo Mode', dbRequiredTitle: 'System Initialization', dbRequiredDesc: 'Connect Database(Firebase) or Start in Demo Mode.', genderMale: 'Male', genderFemale: 'Female', unitSession: 'sessions', modalStudentTitle: 'Student Info', labelPhoto: 'Photo', labelDob: 'Date of Birth', labelGender: 'Gender', labelParentRelation: 'Relation', statNew: 'New', statActive: 'Active', statPaused: 'Paused', statOut: 'Inactive', settingsTitle: 'System Settings & Management', secConfig: 'Database Connection Settings', secData: 'Data Management', btnResetData: 'Reset Database Data', btnSwitchDemo: 'Switch to Demo Mode', dbStatusConnected: 'Connected (Firebase)', dbStatusDisconnected: 'Disconnected', dbConfigPlaceholder: 'Firebase Config JSON (apiKey, authDomain, etc.)', btnSaveConfig: 'Save Settings & Reload', btnClearConfig: 'Clear Settings & Reload', errConfigFormat: 'Invalid JSON format.', statusTitle: 'Current Status' },
    vi: { appTitle: 'JOYHOME ENGLISH', subtitle: 'Hệ thống quản lý', dashboard: 'Bảng điều khiển', students: 'Học sinh', teachers: 'Giáo viên', classes: 'Lớp học', attendance: 'Điểm danh', payments: 'Thanh toán', counseling: 'Tư vấn', admin: 'Quản trị viên', errPermissionDenied: 'Lỗi quyền truy cập.', btnUpdate: 'Cập nhật', btnSave: 'Lưu', btnCancel: 'Hủy', errUserNotFound: 'Người dùng không tồn tại.', kioskDesc: 'Nhập mã PIN của bạn', msgWelcome: 'Đã điểm danh vào!', msgGoodbye: 'Đã điểm danh ra!', typePeriod: 'Trọn gói tháng', typeSession: 'Theo buổi', labelPin: 'Mã PIN', btnAutoPin: 'Tạo PIN', statusActive: 'Đang học', statusPaused: 'Tạm nghỉ', statusOut: 'Thôi học', basicInfo: 'Thông tin cơ bản', labelName: 'Tên', labelPhone: 'SĐT', academicInfo: 'Thông tin học tập', msgDeleteConfirm: 'Bạn có chắc chắn muốn xóa học sinh này không?', unitCurrency: '₫', todoTitle: 'Danh sách việc cần làm', todaysSchedule: 'Lớp học hôm nay', todaysAttendanceStatus: 'Điểm danh hôm nay', unpaidTrend: 'Chưa thu', noResults: 'Không có dữ liệu.', btnExport: 'Xuất Excel', btnImport: 'Nhập Excel', newStudentBtn: 'Thêm học sinh', searchPlaceholder: 'Tìm tên, trường...', labelSchool: 'Trường/Lớp', labelStatus: 'Trạng thái', labelParentName: 'Tên phụ huynh', labelJoinDate: 'Ngày nhập học', labelNote: 'Ghi chú', methodCard: 'Thẻ', methodCash: 'Tiền mặt', methodTransfer: 'Chuyển khoản', modalPayTitle: 'Thanh toán học phí', labelFee: 'Học phí (VND)', labelFinalAmount: 'Thành tiền', btnPay: 'Thanh toán', tabUnpaid: 'Chưa thanh toán', tabPaid: 'Đã thanh toán', tabRefund: 'Hoàn tiền', modeKiosk: 'Kiosk', modeAdmin: 'QTV', btnIn: 'Vào lớp', btnOut: 'Ra về', statusPresent: 'Có mặt', statusLate: 'Muộn', statusAbsent: 'Vắng', statusNone: '-', lowParticipationAlert: 'Tham gia thấp', labelInstructor: 'Giáo viên', labelDays: 'Lịch học', labelTime: 'Thời gian', btnEndClass: 'Kết thúc lớp', tabActiveClasses: 'Lớp đang hoạt động', tabEndedClasses: 'Lớp đã kết thúc', newClassBtn: 'Thêm lớp', editClassBtn: 'Sửa lớp', newTeacherBtn: 'Thêm giáo viên', assignedClasses: 'Lớp phụ trách', timelineTitle: 'Lịch sử', newCounselBtn: 'Ghi chép mới', targetParent: 'Phụ huynh', targetStudent: 'Học sinh', targetBoth: 'Cả hai', typeAcademic: 'Học tập', typeAttitude: 'Thái độ', typeRelationship: 'Quan hệ bạn bè', typeCareer: 'Hướng nghiệp', typeAttendance: 'Điểm danh', typePayment: 'Hành chính/Phí', labelCounselor: 'Người tư vấn', labelCounselDate: 'Ngày', labelCounselMethod: 'Phương thức', labelType: 'Loại', labelContent: 'Nội dung', labelNextAction: 'Kế hoạch tiếp theo', methodPhone: 'Điện thoại', methodVisit: 'Gặp mặt', methodMessage: 'Tin nhắn', methodOnline: 'Online', loginTitle: 'Đăng nhập', loginSubtitle: 'Đăng nhập tài khoản quản trị.', labelEmail: 'Email', labelPassword: 'Mật khẩu', btnLogin: 'Đăng nhập', btnSignUp: 'Đăng ký', authError: 'Lỗi đăng nhập: ', logout: 'Đăng xuất', errWeakPassword: 'Mật khẩu phải có ít nhất 6 ký tự.', errEmailInUse: 'Email đã được sử dụng.', errInvalidEmail: 'Định dạng email không hợp lệ.', errUserNotFound: 'Người dùng không tồn tại.', errWrongPassword: 'Sai mật khẩu.', btnDemoMode: 'Bắt đầu chế độ Demo', dbRequiredTitle: 'Khởi tạo hệ thống', dbRequiredDesc: 'Kết nối CSDL hoặc Bắt đầu chế độ Demo.', genderMale: 'Nam', genderFemale: 'Nữ', unitSession: 'buổi', modalStudentTitle: 'Thông tin học sinh', labelPhoto: 'Ảnh', labelDob: 'Ngày sinh', labelGender: 'Giới tính', labelParentRelation: 'Quan hệ', statNew: 'Học sinh mới', statActive: 'Đang học', statPaused: 'Tạm nghỉ', statOut: 'Thôi học', settingsTitle: 'Quản lý & Cài đặt Hệ thống', secConfig: 'Cài đặt Kết nối CSDL', secData: 'Quản lý Dữ liệu', btnResetData: 'Khôi phục CSDL', btnSwitchDemo: 'Chuyển sang chế độ Demo', dbStatusConnected: 'Đã kết nối (Firebase)', dbStatusDisconnected: 'Chưa kết nối', dbConfigPlaceholder: 'Firebase Config JSON (apiKey, authDomain, v.v.)', btnSaveConfig: 'Lưu & Tải lại', btnClearConfig: 'Xóa Cấu hình & Tải lại', errConfigFormat: 'Định dạng JSON không hợp lệ.', statusTitle: 'Trạng thái hiện tại' },
};
const INITIAL_STUDENTS = [ { id: '1', name: 'Kim Minsu', school: 'Hanoi Intl', grade: '5', phone: '090-1234-5678', parentName: 'Kim Dad', parentPhone: '090-9876-5432', status: 'active', joinDate: '2024-05-01', birthDate: '2013-05-20', pin: '1234', gender: 'male', classIds: ['1'], note: 'Allergic to peanuts' }, { id: '2', name: 'Lee Jieun', school: 'KGS', grade: '8', phone: '090-2345-6789', parentName: 'Lee Mom', parentPhone: '090-8765-4321', status: 'active', joinDate: '2023-05-15', birthDate: '2010-08-15', pin: '5678', gender: 'female', classIds: ['2'], note: '' }, { id: '3', name: 'Park Junho', school: 'UNIS', grade: '10', phone: '090-3456-7890', parentName: 'Park Dad', parentPhone: '090-7654-3210', status: 'paused', joinDate: '2022-11-10', birthDate: '2008-01-30', pin: '9012', gender: 'male', classIds: [], note: 'Preparing for SAT' } ];
const INITIAL_TEACHERS = [ { id: '1', name: 'Teacher Sarah', subject: 'English', phone: '090-1111-2222', email: 'sarah@joyhome.com' }, { id: '2', name: 'Teacher John', subject: 'TOEFL', phone: '090-3333-4444', email: 'john@joyhome.com' } ];
const INITIAL_CLASSES = [ { id: '1', name: 'Primary English A', type: 'period', teacherId: '1', days: ['Mon', 'Wed', 'Fri'], startTime: '16:00', endTime: '17:30', feePerSession: 250000, minParticipation: 80, status: 'active' }, { id: '2', name: 'Toefl Prep', type: 'session', teacherId: '2', days: ['Tue', 'Thu'], startTime: '18:00', endTime: '20:00', feePerSession: 400000, minParticipation: 80, status: 'active' } ];
const INITIAL_TODOS = [ { id: '1', text: 'Prepare Monthly Test', classId: '1', done: false, date: '2024-05-20' }, { id: '2', text: 'Call Junho Parent', classId: '', done: true, date: '2024-05-20' } ];
const INITIAL_PAYMENTS = [ { id: '1', studentId: '1', amount: 3000000, date: null, status: 'unpaid', month: 'May', className: 'Primary English A' } ];
const INITIAL_ATTENDANCE = [ { id: '1', studentId: '1', date: new Date().toISOString().slice(0, 10), status: 'present', time: '15:55' }, { id: '2', studentId: '2', date: new Date().toISOString().slice(0, 10), status: 'late', time: '16:15' } ];
const INITIAL_COUNSELING = [];
const formatSchedule = (days, start, end) => { if (!days || days.length === 0) return ''; return `${days.join('/')} ${start}~${end}`; };
const formatDateForInput = (dateStr) => { if (!dateStr) return ''; if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr; const d = new Date(dateStr); if (!isNaN(d.getTime())) { const year = d.getFullYear(); const month = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${year}-${month}-${day}`; } return dateStr; };
const validateStudent = (data, existingStudents, isEditing = false) => {
    const errors = {};
    if (!data.name?.trim()) errors.name = '이름은 필수 입력 항목입니다.';
    if (!data.phone?.trim()) errors.phone = '학생 연락처는 필수입니다.';
    if (!data.pin || data.pin.length !== 4 || isNaN(Number(data.pin))) {
        errors.pin = 'PIN은 정확히 4자리 숫자여야 합니다.';
    } else {
        const pinExists = existingStudents.some(s => s.pin === data.pin && (!isEditing || s.id !== data.id));
        if (pinExists) errors.pin = '이미 사용 중인 출결 PIN입니다. 다른 번호를 사용하세요.';
    }
    return { isValid: Object.keys(errors).length === 0, errors };
};


// *****************************************************************
// ********** START: Sub-Components (Temporary inclusion for App.jsx integrity) **********
// *****************************************************************

const Login = ({ t }) => { 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            if (isSignUp) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            let msg = err.message;
            if (err.code === 'auth/weak-password') msg = t.errWeakPassword;
            if (err.code === 'auth/email-already-in-use') msg = t.errEmailInUse;
            if (err.code === 'auth/invalid-email') msg = t.errInvalidEmail;
            if (err.code === 'auth/user-not-found') msg = t.errUserNotFound;
            if (err.code === 'auth/wrong-password') msg = t.errWrongPassword;
            setError(msg);
        }
    };
    return (
        <div className="flex flex-col items-center justify-center h-full bg-slate-50">
             <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
                <h2 className="text-2xl font-bold text-slate-700 mb-2">{t.loginTitle}</h2>
                <p className="text-slate-400 mb-6 text-sm">{t.loginSubtitle}</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="email" placeholder={t.labelEmail} className="input-field" value={email} onChange={e => setEmail(e.target.value)} required />
                    <input type="password" placeholder={t.labelPassword} className="input-field" value={password} onChange={e => setPassword(e.target.value)} required />
                    {error && (
                        <p className="text-xs text-red-500 bg-red-50 p-2 rounded">{t.authError} {error}</p>
                    )}
                    <button type="submit" className="w-full bg-purple-500 text-white py-2.5 rounded-xl font-bold hover:bg-purple-600 transition-colors shadow-sm">
                        {isSignUp ? t.btnSignUp : t.btnLogin}
                    </button>
                </form>
                <button onClick={() => setIsSignUp(!isSignUp)} className="mt-4 w-full text-sm text-slate-500 hover:text-purple-500 transition-colors">
                    {isSignUp ? '이미 계정이 있으신가요? 로그인' : '새 계정을 만드시겠습니까? 회원가입'}
                </button>
            </div>
        </div>
    );
};
const MobileNav = ({ activeTab, setActiveTab, t }) => {
    const menuItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'students', label: t.students, icon: Users },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'attendance', label: t.attendance, icon: CalendarCheck },
        { id: 'payments', label: t.payments, icon: CreditCard },
    ];
    return (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 shadow-xl md:hidden z-20">
            <div className="flex justify-around items-center h-full">
                {menuItems.map((item) => (
                    <button key={item.id} onClick={() => setActiveTab(item.id)}
                        className={`flex flex-col items-center justify-center h-full w-1/5 text-xs font-medium transition-colors ${
                            activeTab === item.id ? 'text-purple-600 border-t-2 border-purple-500 -mt-0.5 pt-0.5' : 'text-slate-500 hover:text-purple-400'
                        }`}
                    >
                        <item.icon size={20} className="mb-0.5" />{item.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, t, onLogout, userRole }) => {
    const menuItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'students', label: t.students, icon: Users },
        { id: 'teachers', label: t.teachers, icon: GraduationCap },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'attendance', label: '출결 관리', icon: CalendarCheck }, // ✅ Fix for MobileNav
        { id: 'payments', label: t.payments, icon: CreditCard },
        { id: 'counseling', label: t.counseling, icon: MessageSquare },
    ];
    return (
        <>
            {isOpen && (<div className="fixed inset-0 bg-black bg-opacity-30 z-20 md:hidden" onClick={() => setIsOpen(false)}/>)}
            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-purple-50 border-r border-purple-100 text-slate-700 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shadow-lg md:shadow-none flex flex-col`}>
                <div className="flex items-center justify-between h-16 px-6 bg-purple-100/50 flex-shrink-0">
                    <div className="text-xl font-black text-purple-600">{t.appTitle}</div>
                    <button className="md:hidden" onClick={() => setIsOpen(false)}><X size={24} className="text-purple-500" /></button>
                </div>
                <div className="px-4 py-6 space-y-1 overflow-y-auto flex-1">
                    {menuItems.map((item) => (<button key={item.id} onClick={() => { setActiveTab(item.id); setIsOpen(false); }} className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === item.id  ? 'bg-white text-purple-600 shadow-sm border border-purple-50' : 'text-slate-500 hover:bg-purple-100/50 hover:text-purple-600'}`}><item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-purple-500' : 'text-slate-400'}`} />{item.label}</button>))}
                </div>
                <div className="p-4 border-t border-purple-100 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-purple-200 flex items-center justify-center text-sm font-bold text-purple-600">{userRole.slice(0, 1).toUpperCase()}</div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-700 truncate">{t.admin}</p>
                            <p className="text-xs text-slate-400 truncate">Role: {userRole}</p>
                        </div>
                        <button onClick={onLogout} className="text-slate-400 hover:text-red-400" title={t.logout}><LogOut size={18} /></button>
                    </div>
                </div>
            </div>
        </>
    );
};
const Dashboard = ({ students, attendance, payments, classes, teachers, todos, onAddTodo, onToggleTodo, onDeleteTodo, t }) => { /* ... */ return (/* ... */ <div className="space-y-6 h-full flex flex-col">Dashboard Placeholder</div>); };
const StudentManagement = ({ students, classes, t, onAdd, onUpdate, onDelete, userRole, teachers }) => { /* ... */ return (/* ... */ <div className="space-y-6">Student Management Placeholder</div>); };
const TeacherManagement = ({ teachers, classes, t, onAdd, onUpdate, onDelete, userRole }) => { /* ... */ return <div className="space-y-6">Teacher Management Placeholder</div>;};
const ClassManagement = ({ classes, teachers, students, t, onAdd, onUpdate, onDelete, userRole }) => { /* ... */ return <div className="space-y-6">Class Management Placeholder</div>;};
const Attendance = ({ students, attendance, t, onUpdate, onKioskCheck, userRole }) => { /* ... */ return <div className="min-h-full">Attendance Placeholder</div>; };
const Payments = ({ payments, students, t, onUpdate, userRole }) => { 
    const [activeTab, setActiveTab] = useState('unpaid');
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const isAdmin = userRole === 'admin';
    const getStudentName = (id) => students.find(s => s.id === id)?.name || 'Unknown';
    const getStudent = (id) => students.find(s => s.id === id);
    const handleGenerateReceipt = (payment) => {
        const student = getStudent(payment.studentId);
        alert(`[PDF 생성 Placeholder]\n${payment.className} (${student?.name})에 대한 영수증을 PDF로 생성합니다.`);
    };
    return (
        <div className="space-y-6">
            Payments Placeholder
            {/* ... List UI ... */}
            {showPayModal && selectedPayment && (<div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                {/* ... Modal UI ... */}
                <div className="flex gap-3 pt-4 border-t border-slate-100">
                    {selectedPayment.status === 'paid' && (
                        <button onClick={() => handleGenerateReceipt(selectedPayment)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 flex items-center justify-center gap-2">
                            <Printer size={20} /> 영수증 출력
                        </button>
                    )}
                    {/* ... other buttons ... */}
                </div>
            </div>)}
        </div>
    );
};
const Counseling = ({ counseling, students, t, onAdd, userRole }) => { /* ... */ return <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">Counseling Placeholder</div>;};

// ----------------------------------------------------------------------------------
// ✅ V2 개선: SettingsModal에 데이터 초기화 기능 추가 (최종 버전)
const SettingsModal = ({ onClose, t, onStartDemo, onResetData, userRole, isDemoMode, dbConnected }) => {
    const [configStr, setConfigStr] = useState('');
    const isAdmin = userRole === 'admin';

    useEffect(() => { 
        const savedConfig = localStorage.getItem('joyhome_firebase_config');
        if (savedConfig) { 
            try {
                setConfigStr(JSON.stringify(JSON.parse(savedConfig), null, 2)); 
            } catch (e) {
                setConfigStr(''); 
            }
        }
    }, []);

    const handleSave = () => { 
        if (!isAdmin) { alert(t.errPermissionDenied); return; }
        try {
            const config = JSON.parse(configStr);
            localStorage.setItem('joyhome_firebase_config', JSON.stringify(config));
            alert('설정이 저장되었습니다. 페이지를 새로고침합니다.');
            window.location.reload();
        } catch (e) {
            alert(t.errConfigFormat || '올바른 JSON 형식이 아닙니다.');
        }
    };

    const handleClear = () => { 
        if (!isAdmin) { alert(t.errPermissionDenied); return; }
        localStorage.removeItem('joyhome_firebase_config');
        alert('설정이 삭제되었습니다. 페이지를 새로고침합니다.');
        window.location.reload();
    };
    
    const handleDemoSwitch = () => { 
        if (onStartDemo) { onStartDemo(); onClose(); } 
    };
    
    const handleDataReset = () => {
        if (!isAdmin) {
            alert(t.errPermissionDenied);
            return;
        }
        if (window.confirm('경고: 모든 학생, 수업, 수납 데이터가 영구 삭제되고 초기 데모 데이터로 대체됩니다. 계속하시겠습니까?')) {
            onResetData(); // App.jsx의 handleResetData 함수 호출
            onClose();
        }
    };

    const dbStatusText = dbConnected ? t.dbStatusConnected : t.dbStatusDisconnected;
    const dbStatusColor = dbConnected ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600';
    const demoStatusColor = isDemoMode ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-extrabold text-purple-700 flex items-center gap-2"><SettingsIcon size={24} /> {t.settingsTitle}</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100"><X className="text-slate-400" /></button>
                </div>

                <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
                    {/* Current Status */}
                    <div className="pb-4 border-b border-slate-100">
                        <h4 className="text-sm font-bold text-slate-600 mb-2">{t.statusTitle}</h4>
                        <div className="flex flex-wrap gap-2 text-sm font-medium">
                            <span className={`px-3 py-1 rounded-full ${dbStatusColor} flex items-center gap-1`}>
                                {dbConnected ? <Database size={14} /> : <AlertTriangle size={14} />} {dbStatusText}
                            </span>
                            <span className={`px-3 py-1 rounded-full ${demoStatusColor} flex items-center gap-1`}>
                                {isDemoMode ? <PlayCircle size={14} /> : <UserCheck size={14} />} {isDemoMode ? 'Demo Mode' : 'Live Mode'}
                            </span>
                        </div>
                    </div>

                    {/* DB Configuration */}
                    <div className="pt-2">
                        <h4 className="text-sm font-bold text-slate-600 mb-2 flex items-center gap-2"><Lock size={16}/> {t.secConfig}</h4>
                        <p className="text-xs text-slate-400 mb-2">DB를 변경하려면, Firebase 프로젝트 설정에서 발급받은 Config JSON을 붙여넣으세요.</p>
                        <textarea
                            className="w-full input-field h-32 font-mono text-xs resize-none"
                            placeholder={t.dbConfigPlaceholder}
                            value={configStr}
                            onChange={(e) => setConfigStr(e.target.value)}
                        />
                        <div className="flex gap-2 mt-2">
                            <button onClick={handleSave} className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50" disabled={!isAdmin || configStr.length === 0}>
                                <Save size={16} /> {t.btnSaveConfig}
                            </button>
                            <button onClick={handleClear} className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50" disabled={!isAdmin || configStr.length === 0}>
                                <Trash2 size={16} /> {t.btnClearConfig}
                            </button>
                        </div>
                    </div>
                    
                    {/* Data Management (Admin Only) */}
                    <div className="pt-6 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-600 mb-2 flex items-center gap-2"><Wand2 size={16}/> {t.secData}</h4>
                        <p className="text-xs text-slate-400 mb-3">⚠️ 관리자 권한으로만 접근 가능합니다. **데이터 초기화**는 모든 데이터를 영구적으로 삭제하고 초기 데모 데이터로 대체합니다.</p>
                        <div className="flex flex-col gap-3">
                            {isAdmin && (
                                <button 
                                    onClick={handleDataReset} 
                                    className="w-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                                >
                                    <Archive size={16} /> {t.btnResetData}
                                </button>
                            )}
                            <button onClick={handleDemoSwitch} className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm">
                                <PlayCircle size={16} /> {t.btnSwitchDemo}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
// ----------------------------------------------------------------------------------

// *****************************************************************
// ********** END: Sub-Components **********
// *****************************************************************

// ==========================================================
// 4. Main App Component (Routing & State Management)
// ==========================================================
export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [isDemo, setIsDemo] = useState(false);
    const [lang, setLang] = useState('ko');
    const t = LANG_DATA[lang]; // ✅ LANG_DATA 사용
    const getLocale = (language) => { switch (language) { case 'en': return 'en-US'; case 'vi': return 'vi-VN'; default: return 'ko-KR'; } };
    const todayDate = new Date().toLocaleDateString(getLocale(lang), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
    
    // ✅ (오류 해결) Setter 함수 정의를 컴포넌트 최상단에 배치
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState('guest');
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [payments, setPayments] = useState([]);
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [counseling, setCounseling] = useState([]);
    const [todos, setTodos] = useState([]);
    
    // --- Auth & Demo Logic ---
    useEffect(() => { 
        if (!auth) return;
        const initAuth = async () => { try { if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) { await signInWithCustomToken(auth, __initial_auth_token); } } catch (e) { console.error("Auth Error", e); } };
        initAuth();
        const unsubscribe = onAuthStateChanged(auth, setUser);
        return () => unsubscribe();
    }, []);
    const startDemo = () => { setIsDemo(true); setUserRole('admin'); setStudents(INITIAL_STUDENTS); setClasses(INITIAL_CLASSES); setPayments(INITIAL_PAYMENTS); setAttendance(INITIAL_ATTENDANCE); setCounseling(INITIAL_COUNSELING); setTeachers(INITIAL_TEACHERS); setTodos(INITIAL_TODOS); };
    const handleLogout = async () => { try { if (auth) await signOut(auth); window.location.reload(); } catch (error) { console.error("Logout Error:", error); } };
    
    // --- Data Sync Logic (오류 발생 부분 재구조화) ---
    const allCollections = ['students', 'classes', 'teachers', 'todos', 'payments', 'attendance', 'counseling'];
    const initialDataMap = { 
        students: INITIAL_STUDENTS, classes: INITIAL_CLASSES, teachers: INITIAL_TEACHERS, 
        todos: INITIAL_TODOS, payments: INITIAL_PAYMENTS, attendance: INITIAL_ATTENDANCE, 
        counseling: INITIAL_COUNSELING 
    };

    // ✅ 오류 해결: Setter 함수들을 useEffect 외부에 정의된 상태에 매핑하여 스코프 문제 해결
    const setters = { setStudents, setClasses, setTeachers, setTodos, setPayments, setAttendance, setCounseling };


    useEffect(() => {
        // 
        if (!user || !db || isDemo) return;
        
        const userRef = doc(db, 'users', user.uid);
        const unsubUserRole = onSnapshot(userRef, (docSnap) => { if (docSnap.exists() && docSnap.data().role) { setUserRole(docSnap.data().role); } else { setUserRole('guest'); } }, (error) => { console.error("Error fetching user role:", error); });
        
        const unsubscribers = allCollections.map(name => {
            return onSnapshot(getCollection(name), (snapshot) => {
                const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
                
                // ✅ 오류 해결 지점: setters[name]이 함수인지 확인 후 호출
                if (typeof setters[name] === 'function') {
                    setters[name](data);
                } else {
                    console.error(`Error: Setter function for ${name} is undefined.`);
                }
                
                if (data.length === 0 && initialDataMap[name]) { initialDataMap[name].forEach(async (d) => { const { id, ...rest } = d; await addDoc(getCollection(name), rest); }); }
            }, (error) => { console.error(`Firestore error on ${name}:`, error); });
        });
        return () => { unsubUserRole(); unsubscribers.forEach(unsub => unsub()); };
    }, [user, isDemo, ...Object.values(setters)]); // setClasses 등이 변경될 일이 없으므로 안정적인 의존성 배열 유지


    // --- Universal CRUD Wrappers (Role-Checked) ---
    const handleAdd = async (coll, data) => {
        if (isDemo || userRole === 'admin') {
            const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos, counseling: setCounseling }[coll];
            if (isDemo) { setter(prev => [...prev, { ...data, id: Date.now().toString() }]); } else { await addDoc(getCollection(coll), data); }
        } else { alert(t.errPermissionDenied); }
    };
    const handleUpdate = async (coll, data) => {
        if (isDemo || userRole === 'admin') {
            const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos, payments: setPayments }[coll];
            if (isDemo) { setter(prev => prev.map(item => item.id === data.id ? data : item)); } else { const { id, ...rest } = data; await updateDoc(doc(getCollection(coll), id), rest); }
        } else { alert(t.errPermissionDenied); }
    };
    const handleDelete = async (coll, id) => {
        if (isDemo || userRole === 'admin') {
            const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos }[coll];
            if (isDemo) { setter(prev => prev.filter(item => item.id !== id)); } else { await deleteDoc(doc(getCollection(coll), id)); }
        } else { alert(t.errPermissionDenied); }
    };
    
    // ✅ V2 개선: 데이터 초기화 및 재설정 핸들러 (Admin Only)
    const handleResetData = async () => {
        if (isDemo) {
            startDemo();
            alert("데모 데이터가 초기화되었습니다.");
            return;
        }

        if (!db || userRole !== 'admin') {
            alert(t.errPermissionDenied);
            return;
        }

        try {
            for (const collName of allCollections) {
                const q = getCollection(collName);
                const querySnapshot = await getDocs(q);
                
                const deletePromises = [];
                querySnapshot.forEach((document) => {
                    deletePromises.push(deleteDoc(doc(db, q.path, document.id)));
                });
                await Promise.all(deletePromises);
                console.log(`Collection ${collName} cleared.`);
            }

            for (const collName of allCollections) {
                if (initialDataMap[collName]) {
                    initialDataMap[collName].forEach(async (d) => {
                        const { id, ...rest } = d;
                        await addDoc(getCollection(collName), rest);
                    });
                }
            }
            alert("✅ 데이터베이스가 성공적으로 초기화되고 데모 데이터가 재주입되었습니다.");
        } catch (error) {
            console.error("Data Reset Error:", error);
            alert("데이터 초기화 중 오류가 발생했습니다. 권한 및 네트워크를 확인하세요.");
        }
    };

    // --- Specific Handlers (Code maintained) ---
    const handleAddTodo = (todo) => handleAdd('todos', { ...todo, done: false, date: new Date().toISOString().slice(0, 10) });
    const handleToggleTodo = (id) => { const todo = todos.find(t => t.id === id); if (todo) handleUpdate('todos', { ...todo, done: !todo.done }); };
    const handleKioskCheck = async (student, type) => {
        const today = new Date().toISOString().slice(0, 10);
        const now = new Date().toLocaleTimeString(getLocale(lang), { hour: '2-digit', minute: '2-digit' });
        const record = { studentId: student.id, date: today, status: type === 'in' ? 'present' : 'out', time: now, type };
        if (isDemo) setAttendance(prev => [...prev, { ...record, id: Date.now().toString() }]); else await addDoc(getCollection('attendance'), record);
    };
    const handleUpdateAttendance = async (studentId, status, date) => {
        const existing = attendance.find(a => a.studentId === studentId && a.date === date);
        if (isDemo) { /* ... Demo Logic ... */ } 
        else if (userRole === 'admin') { // 관리자만 출결 수정 가능
            if (existing) {
                if (status === 'none') await deleteDoc(doc(getCollection('attendance'), existing.id));
                else await updateDoc(doc(getCollection('attendance'), existing.id), { status });
            } else if (status !== 'none') {
                await addDoc(getCollection('attendance'), { 
                    studentId, date, status, 
                    time: new Date().toLocaleTimeString(getLocale(lang), { hour: '2-digit', minute: '2-digit' }) 
                });
            }
        }
    };

    // --- Content Router ---
    const renderContent = () => {
        const commonProps = { students, attendance, payments, classes, teachers, counseling, t, userRole };

        switch (activeTab) {
            case 'dashboard': return <Dashboard {...commonProps} todos={todos} onAddTodo={handleAddTodo} onToggleTodo={handleToggleTodo} onDeleteTodo={(id) => handleDelete('todos', id)} />;
            case 'students': return <StudentManagement {...commonProps} onAdd={(d) => handleAdd('students', d)} onUpdate={(d) => handleUpdate('students', d)} onDelete={(id) => handleDelete('students', id)} />;
            case 'teachers': return <TeacherManagement {...commonProps} onAdd={(d) => handleAdd('teachers', d)} onUpdate={(d) => handleUpdate('teachers', d)} onDelete={(id) => handleDelete('teachers', id)} />;
            case 'classes': return <ClassManagement {...commonProps} onAdd={(d) => handleAdd('classes', d)} onUpdate={(d) => handleUpdate('classes', d)} onDelete={(id) => handleDelete('classes', id)} />;
            case 'attendance': return <Attendance {...commonProps} onUpdate={handleUpdateAttendance} onKioskCheck={handleKioskCheck} />;
            case 'payments': return <Payments {...commonProps} onUpdate={(d) => handleUpdate('payments', d)} />;
            case 'counseling': return <Counseling {...commonProps} onAdd={(d) => handleAdd('counseling', d)} />;
            default: return <Dashboard {...commonProps} />;
        }
    };

    return (
        <div className="flex h-screen bg-white font-sans text-slate-600">
            <style>{`
                .input-field { width: 100%; padding: 0.5rem 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0; outline: none; font-size: 0.875rem; color: #475569; transition: border-color 0.2s; }
                .input-field:focus { border-color: #f9a8d4; box-shadow: 0 0 0 2px #fbcfe8; }
            `}</style>
            
            {/* 1. Login Screen */}
            {!user && !isDemo && db ? (<Login t={t} />) : (
                <>
                    {/* 2. Sidebar */}
                    <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} t={t} onLogout={handleLogout} userRole={userRole} />

                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* 3. Header */}
                        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 flex-shrink-0">
                            <div className="flex items-center gap-4">
                                <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-purple-600 hover:bg-purple-100 rounded-lg">
                                    <Menu size={24} />
                                </button>
                                <h1 className="text-xl font-bold text-slate-800">{t[activeTab]}</h1>
                            </div>
                            <div className="flex items-center gap-3">
                                <button onClick={() => setSettingsOpen(true)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-slate-100 rounded-full">
                                    <SettingsIcon size={20} />
                                </button>
                                <span className="hidden sm:inline text-sm text-slate-500">{t.admin} ({userRole})</span>
                            </div>
                        </header>

                        {/* 4. Main Content Area + Mobile Padding */}
                        <main className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50/50 pb-20 md:pb-8">
                            <div className="max-w-6xl mx-auto pb-10 min-h-full">
                                {(!db && !isDemo) ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center">{/* ... DB Init UI ... */}</div>
                                ) : renderContent()}
                            </div>
                        </main>
                    </div>
                    {/* 5. Mobile Navigation Bar */}
                    <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} t={t} />
                </>
            )}
            {/* ✅ SettingsModal에 handleResetData prop 추가 및 상태 전달 */}
            {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} t={t} onStartDemo={startDemo} onResetData={handleResetData} userRole={userRole} isDemoMode={isDemo} dbConnected={!!db} />}
        </div>
    );
}