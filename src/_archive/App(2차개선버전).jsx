import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  CalendarCheck, 
  CreditCard, 
  LayoutDashboard, 
  Settings as SettingsIcon,
  Search, 
  Plus, 
  MoreHorizontal, 
  CheckCircle, 
  XCircle, 
  Clock,
  Menu,
  X,
  User,
  Globe,
  ChevronRight,
  Phone,
  BookOpen,
  MessageCircle,
  LogOut,
  ArrowRight,
  Calculator,
  RefreshCcw,
  Trash2,
  Database,
  Save,
  PlayCircle,
  Edit2,
  Calendar,
  GraduationCap,
  CheckSquare,
  BarChart3,
  AlertTriangle,
  Archive,
  FileDown,
  FileUp,
  Wand2,
  MessageSquare,
  Lock,
  Mail
} from 'lucide-react';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  signInWithCustomToken // 필수: 이 부분이 없으면 ReferenceError 발생
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs,
  query 
} from 'firebase/firestore';

// --- Firebase Configuration & Initialization Strategy ---
let firebaseConfig;
try {
  const localConfig = localStorage.getItem('joyhome_firebase_config');
  if (localConfig) {
    firebaseConfig = JSON.parse(localConfig);
  } else {
    firebaseConfig = JSON.parse(__firebase_config);
  }
} catch (e) {
  // console.error("Firebase Config Error:", e); // Reduce console noise
  firebaseConfig = {};
}

let app, auth, db;
try {
  if (firebaseConfig && firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (e) {
  console.error("Firebase Init Error:", e);
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Helper Functions ---
const getCollection = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);

const formatDateForInput = (dateStr) => {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
  }
  return dateStr;
};

// --- Translations ---
const TRANSLATIONS = {
  ko: {
    appTitle: 'JOYHOME ENGLISH',
    subtitle: '학원 관리 시스템',
    dashboard: '대시보드',
    students: '원생 관리',
    teachers: '선생님 관리',
    classes: '수업 관리',
    attendance: '출결 관리',
    payments: '수납 관리',
    counseling: '상담 관리',
    admin: '관리자',
    
    // Auth
    loginTitle: '로그인',
    loginSubtitle: '관리자 계정으로 로그인하세요.',
    labelEmail: '이메일',
    labelPassword: '비밀번호',
    btnLogin: '로그인',
    btnSignUp: '회원가입 (신규등록)',
    authError: '오류: ',
    logout: '로그아웃',
    errWeakPassword: '비밀번호는 6자리 이상이어야 합니다.',
    errEmailInUse: '이미 사용 중인 이메일입니다.',
    errInvalidEmail: '이메일 형식이 올바르지 않습니다.',
    errUserNotFound: '등록되지 않은 사용자입니다.',
    errWrongPassword: '비밀번호가 일치하지 않습니다.',
    errPermissionDenied: '데이터베이스 권한이 없습니다. Firebase Console > Firestore > 규칙(Rules)을 확인하세요.',

    // Dashboard
    statNew: '신규 원생',
    statActive: '재원생',
    statPaused: '휴원생',
    statOut: '퇴원생',
    todaysSchedule: '오늘 수업 일정',
    attendanceRate: '금일 출석률',
    unpaidTrend: '월별 미수납 현황 (6개월)',
    todoTitle: 'TO-DO LIST',
    todoPlaceholder: '할 일을 입력하세요...',
    todaysAttendanceStatus: '금일 원생 출결 현황',
    statusPresent: '출석',
    statusLate: '지각',
    statusAbsent: '결석',
    statusNone: '미등원',
    lowParticipationAlert: '참여율 저조',
    
    // Teachers
    newTeacherBtn: '선생님 등록',
    labelTeacherName: '선생님 이름',
    labelSubject: '담당 과목',
    assignedClasses: '담당 수업',
    
    // Classes
    newClassBtn: '수업 개설',
    editClassBtn: '수업 수정',
    labelClassName: '반 이름',
    labelInstructor: '담당 선생님',
    labelFee: '1회당 수강료',
    labelSchedule: '요일/시간',
    labelDays: '수업 요일',
    labelTime: '수업 시간',
    labelMinParticipation: '최소 참여율 알림 (%)',
    msgDeleteClassConfirm: '이 수업을 영구 삭제하시겠습니까?',
    msgEndClassConfirm: '이 수업을 종료하시겠습니까? 종료된 수업 탭으로 이동합니다.',
    classStudentsTitle: '수강생 목록',
    tabActiveClasses: '진행 중인 수업',
    tabEndedClasses: '종료된 수업',
    btnEndClass: '수업 종료',
    
    // Common
    btnCancel: '취소',
    btnSave: '저장',
    btnDelete: '삭제',
    btnAdd: '추가',
    btnClose: '닫기',
    btnExport: '엑셀 내보내기',
    btnImport: '엑셀 가져오기',
    msgImportSuccess: '데이터 가져오기 완료!',
    msgImportError: '파일을 읽는 중 오류가 발생했습니다.',
    noResults: '데이터가 없습니다.',
    noEnrolledStudents: '등록된 수강생이 없습니다.',
    
    // Settings
    settingsTitle: '시스템 설정',
    secDbConfig: '데이터베이스 연결 설정',
    descDbConfig: 'Firebase Console에서 복사한 firebaseConfig 객체(JSON)를 입력하세요.',
    placeholderConfig: '{ "apiKey": "...", "authDomain": "...", ... }',
    btnSaveConfig: '설정 저장 및 재시작',
    btnClearConfig: '설정 초기화',
    secData: '데이터 관리',
    btnResetData: '초기 데이터 다시 생성',
    btnSwitchDemo: '데모 모드로 전환',
    msgConfigSaved: '설정이 저장되었습니다. 페이지를 새로고침합니다.',
    dbRequiredTitle: '시스템 시작',
    dbRequiredDesc: '데이터베이스(Firebase)를 연결하거나 데모 모드로 시작하세요.',
    btnDemoMode: '데모 모드로 시작하기',
    demoModeAlert: '현재 데모 모드입니다. 데이터가 저장되지 않습니다.',
    
    // Student
    newStudentBtn: '신규 원생 등록',
    searchPlaceholder: '검색...',
    statusActive: '재원',
    statusPaused: '휴원',
    statusOut: '퇴원',
    labelStatus: '상태',
    modalStudentTitle: '원생 정보 등록/수정',
    basicInfo: '기본 정보',
    parentInfo: '학부모 정보',
    academicInfo: '학원 정보',
    labelName: '이름',
    labelPhoto: '사진 등록',
    labelDob: '생년월일',
    labelGender: '성별',
    labelSchool: '학교/학년',
    labelPhone: '연락처',
    labelNote: '특이사항 메모',
    labelParentRelation: '관계',
    labelParentName: '부모님 성함',
    labelJoinDate: '입학일',
    labelPin: '출결번호(PIN)',
    btnAutoPin: 'PIN 생성',
    genderMale: '남',
    genderFemale: '여',
    msgDeleteConfirm: '정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    classType: '수업 종류',
    typePeriod: '월정액제 (고정)',
    typeSession: '월별회차제 (변동)',
    unitSession: '회',
    
    // Attendance
    modeAdmin: '관리자 모드',
    modeKiosk: '키오스크 모드',
    kioskTitle: '출석 체크',
    kioskDesc: '출결 번호를 입력해주세요',
    btnIn: '등원',
    btnOut: '하원',
    msgWelcome: '학생 등원했습니다!',
    msgGoodbye: '학생 하원했습니다!',
    
    // Payments
    tabUnpaid: '미납 내역',
    tabPaid: '수납 완료',
    tabRefund: '환불',
    btnPay: '결제하기',
    modalPayTitle: '수강료 결제',
    labelPaymentMethod: '결제 수단',
    labelDiscount: '할인 적용',
    labelFinalAmount: '실 결제 금액',
    methodCard: '카드',
    methodCash: '현금',
    methodTransfer: '계좌이체',
    discountNone: '없음',
    discountSibling: '형제 할인 (10%)',
    discountMerit: '장학 할인 (20%)',
    unitCount: '회', // 🚩 추가
    
    // Counseling
    timelineTitle: '상담 이력',
    newCounselBtn: '상담 일지 작성',
    modalCounselTitle: '상담 일지 기록',
    labelCounselDate: '상담 일자',
    labelCounselor: '상담자',
    labelTarget: '상담 대상',
    labelCounselMethod: '상담 방법',
    labelType: '상담 유형',
    labelContent: '상담 내용',
    labelNextAction: '조치/계획',
    
    typeAcademic: '학업 성취 (성적/과제)',
    typeAttitude: '학습 태도 (집중/참여)',
    typeRelationship: '교우 관계',
    typeCareer: '진로/진학',
    typeAttendance: '출결 관리',
    typePayment: '행정/수납',
    
    targetStudent: '학생',
    targetParent: '학부모',
    targetBoth: '학생 + 학부모',
    
    labelTotalStudents: '총 원생',
    labelPresentStudents: '출석',

    methodPhone: '전화',
    methodVisit: '방문 (내방)',
    methodMessage: '문자/카톡',
    methodOnline: '온라인 (Zoom)',
    
    btnUpdate: '수정',
    unitCurrency: '₫'
    
  },
  en: {

    // 🚩 번역 추가
    labelTotalStudents: 'Total',
    labelPresentStudents: 'Present',
    appTitle: 'JOYHOME ENGLISH',
    subtitle: 'Academy Mgmt System',
    dashboard: 'Dashboard',
    students: 'Students',
    teachers: 'Teachers',
    classes: 'Classes',
    attendance: 'Attendance',
    payments: 'Payments',
    counseling: 'Counseling',
    admin: 'Admin',
    loginTitle: 'Login',
    loginSubtitle: 'Sign in to admin account.',
    labelEmail: 'Email',
    labelPassword: 'Password',
    btnLogin: 'Login',
    btnSignUp: 'Sign Up',
    authError: 'Auth Error: ',
    logout: 'Logout',
    errWeakPassword: 'Password should be at least 6 characters.',
    errEmailInUse: 'Email already in use.',
    errInvalidEmail: 'Invalid email format.',
    errUserNotFound: 'User not found.',
    errWrongPassword: 'Wrong password.',
    errPermissionDenied: 'Permission Denied. Check Firestore Rules in Firebase Console.',

    statNew: 'New',
    statActive: 'Active',
    statPaused: 'Paused',
    statOut: 'Inactive',
    todaysSchedule: "Today's Schedule",
    attendanceRate: 'Attendance Rate',
    unpaidTrend: 'Unpaid Fees (6 Months)',
    todoTitle: 'TO-DO LIST',
    todoPlaceholder: 'Add a task...',
    todaysAttendanceStatus: "Today's Attendance",
    statusPresent: 'Present',
    statusLate: 'Late',
    statusAbsent: 'Absent',
    statusNone: '-',
    lowParticipationAlert: 'Low Participation',
    
    newTeacherBtn: 'Add Teacher',
    labelTeacherName: 'Teacher Name',
    labelSubject: 'Subject',
    assignedClasses: 'Classes',
    
    newClassBtn: 'Add Class',
    editClassBtn: 'Edit Class',
    labelClassName: 'Class Name',
    labelInstructor: 'Instructor',
    labelFee: 'Fee (Per Session)',
    labelSchedule: 'Schedule',
    labelDays: 'Days',
    labelTime: 'Time',
    labelMinParticipation: 'Min Participation Alert (%)',
    msgDeleteClassConfirm: 'Permanently delete this class?',
    msgEndClassConfirm: 'End this class? It will move to Ended Classes.',
    classStudentsTitle: 'Enrolled Students',
    tabActiveClasses: 'Active Classes',
    tabEndedClasses: 'Ended Classes',
    btnEndClass: 'End Class',
    classType: 'Class Type',
    typePeriod: 'Monthly Flat',
    typeSession: 'Monthly Per-Session',
    unitSession: 'sessions',
    unitCount: ' sessions', // 🚩 추가

    btnCancel: 'Cancel',
    btnSave: 'Save',
    btnDelete: 'Delete',
    btnAdd: 'Add',
    btnClose: 'Close',
    btnExport: 'Export CSV',
    btnImport: 'Import Excel/CSV',
    msgImportSuccess: 'Data imported successfully!',
    msgImportError: 'Error reading file.',
    noResults: 'No data found.',
    noEnrolledStudents: 'No students enrolled.',
    
    settingsTitle: 'Settings',
    secDbConfig: 'Database Configuration',
    descDbConfig: 'Paste your firebaseConfig JSON object here.',
    placeholderConfig: '{ "apiKey": "...", "authDomain": "...", ... }',
    btnSaveConfig: 'Save & Reload',
    btnClearConfig: 'Clear Config',
    secData: 'Data Management',
    btnResetData: 'Reset Data',
    btnSwitchDemo: 'Switch Demo',
    msgConfigSaved: 'Configuration saved. Reloading...',
    dbRequiredTitle: 'System Initialization',
    dbRequiredDesc: 'Connect Database(Firebase) or Start in Demo Mode.',
    btnDemoMode: 'Start Demo Mode',
    demoModeAlert: 'Running in Demo Mode. Data will not be saved.',
    
    newStudentBtn: 'Add Student',
    searchPlaceholder: 'Search...',
    statusActive: 'Active',
    statusPaused: 'Paused',
    statusOut: 'Inactive',
    labelStatus: 'Status',
    modalStudentTitle: 'Student Info',
    basicInfo: 'Basic Info',
    parentInfo: 'Parent Info',
    academicInfo: 'Academic Info',
    labelName: 'Name',
    labelPhoto: 'Photo',
    labelDob: 'Date of Birth',
    labelGender: 'Gender',
    labelSchool: 'School',
    labelPhone: 'Phone',
    labelNote: 'Notes',
    labelParentRelation: 'Relation',
    labelParentName: 'Parent Name',
    labelJoinDate: 'Join Date',
    labelPin: 'PIN',
    btnAutoPin: 'Auto PIN',
    genderMale: 'Male',
    genderFemale: 'Female',
    msgDeleteConfirm: 'Permanently delete this class?',
    
    modeKiosk: 'Kiosk',
    btnIn: 'Check In',
    btnOut: 'Check Out',
    
    tabUnpaid: 'Unpaid',
    tabPaid: 'Paid',
    tabRefund: 'Refund',
    modalPayTitle: 'Payment',
    labelPaymentMethod: 'Method',
    labelDiscount: 'Discount',
    labelFinalAmount: 'Final Amount',
    methodCard: 'Card',
    methodCash: 'Cash',
    methodTransfer: 'Transfer',
    discountNone: 'None',
    discountSibling: 'Sibling (10%)',
    discountMerit: 'Merit (20%)',
    
    timelineTitle: 'History',
    newCounselBtn: 'New Log',
    modalCounselTitle: 'Counseling Log',
    labelCounselDate: 'Date',
    labelCounselor: 'Counselor',
    labelTarget: 'Target',
    labelCounselMethod: 'Method',
    labelType: 'Type',
    labelContent: 'Content',
    labelNextAction: 'Next Action/Plan',
    typeAcademic: 'Academic',
    typeAttitude: 'Attitude',
    typeRelationship: 'Relationship',
    typeCareer: 'Career',
    typeAttendance: 'Attendance',
    typePayment: 'Admin/Payment',
    targetStudent: 'Student',
    targetParent: 'Parent',
    targetBoth: 'Both',
    methodPhone: 'Phone',
    methodVisit: 'Visit',
    methodMessage: 'Message',
    methodOnline: 'Online',
    btnUpdate: 'Update'
  },
  vi: {
    appTitle: 'JOYHOME ENGLISH',
    subtitle: 'Hệ thống quản lý',
    dashboard: 'Bảng điều khiển',
    students: 'Học sinh',
    classes: 'Lớp học',
    attendance: 'Điểm danh',
    payments: 'Thanh toán',
    counseling: 'Tư vấn',
    admin: 'Quản trị viên',
    
    labelTotalStudents: 'Tổng HS',
    labelPresentStudents: 'Có mặt',


    settingsTitle: 'Cài đặt hệ thống',
    secDbConfig: 'Cấu hình cơ sở dữ liệu',
    descDbConfig: 'Dán đối tượng JSON firebaseConfig của bạn vào đây.',
    placeholderConfig: '{ "apiKey": "...", "authDomain": "...", ... }',
    btnSaveConfig: 'Lưu & Tải lại',
    btnClearConfig: 'Xóa cấu hình',
    secData: 'Quản lý dữ liệu',
    btnResetData: 'Tạo lại dữ liệu mẫu',
    btnSwitchDemo: 'Chuyển sang chế độ Demo',
    msgConfigSaved: 'Đã lưu cấu hình. Đang tải lại...',
    
    dbRequiredTitle: 'Khởi tạo hệ thống',
    dbRequiredDesc: 'Kết nối CSDL hoặc Bắt đầu chế độ Demo.',
    btnDemoMode: 'Bắt đầu chế độ Demo',
    demoModeAlert: 'Đang ở chế độ Demo. Dữ liệu sẽ không được lưu.',

    totalStudents: 'Tổng học sinh',
    newRegMonth: 'Học sinh mới',
    todayAttendance: 'Tỉ lệ điểm danh',
    monthUnpaid: 'Chưa thu',
    todaysClass: 'Lớp học hôm nay',
    todoList: 'Danh sách việc cần làm',
    todaysAttendanceStatus: 'Điểm danh hôm nay',
    statusPresent: 'Có mặt',
    statusLate: 'Muộn',
    statusAbsent: 'Vắng',
    statusNone: '-',
    lowParticipationAlert: 'Tham gia thấp',
    
    newStudentBtn: 'Thêm học sinh',
    searchPlaceholder: 'Tìm tên, trường...',
    statusActive: 'Đang học',
    statusPaused: 'Tạm nghỉ',
    statusOut: 'Thôi học',
    labelStatus: 'Trạng thái',
    unitCount: ' buổi', // 🚩 추가

    
    modalStudentTitle: 'Thông tin học sinh',
    basicInfo: 'Thông tin cơ bản',
    parentInfo: 'Phụ huynh',
    academicInfo: 'Thông tin học tập',
    labelName: 'Tên',
    labelPhoto: 'Ảnh',
    labelDob: 'Ngày sinh',
    labelGender: 'Giới tính',
    labelSchool: 'Trường/Lớp',
    labelPhone: 'SĐT',
    labelNote: 'Ghi chú',
    labelParentRelation: 'Quan hệ',
    labelParentName: 'Tên phụ huynh',
    labelJoinDate: 'Ngày nhập học',
    labelPin: 'Mã PIN',
    btnAutoPin: 'Tạo PIN',
    genderMale: 'Nam',
    genderFemale: 'Nữ',
    msgDeleteConfirm: 'Bạn có chắc chắn muốn xóa học sinh này không?',
    
    newClassBtn: 'Thêm lớp',
    editClassBtn: 'Sửa lớp',
    classType: 'Loại lớp',
    typePeriod: 'Trọn gói tháng',
    typeSession: 'Theo buổi',
    labelClassName: 'Tên lớp',
    labelInstructor: 'Giáo viên',
    labelFee: 'Học phí (VND)',
    labelSchedule: 'Lịch học',
    labelMinParticipation: 'Cảnh báo tham gia (%)',
    unitSession: 'buổi',
    msgDeleteClassConfirm: 'Xóa lớp học này?',
    classStudentsTitle: 'Danh sách học sinh',
    
    modeAdmin: 'QTV',
    modeKiosk: 'Kiosk',
    kioskTitle: 'Điểm danh',
    kioskDesc: 'Nhập mã PIN của bạn',
    btnIn: 'Vào lớp',
    btnOut: 'Ra về',
    msgWelcome: 'Đã điểm danh vào!',
    msgGoodbye: 'Đã điểm danh ra!',
    
    tabUnpaid: 'Chưa thanh toán',
    tabPaid: 'Đã thanh toán',
    tabRefund: 'Hoàn tiền',
    btnPay: 'Thanh toán',
    modalPayTitle: 'Thanh toán học phí',
    labelPaymentMethod: 'Phương thức',
    labelDiscount: 'Giảm giá',
    labelFinalAmount: 'Thành tiền',
    methodCard: 'Thẻ',
    methodCash: 'Tiền mặt',
    methodTransfer: 'Chuyển khoản',
    discountNone: 'Không',
    discountSibling: 'Anh chị em (10%)',
    discountMerit: 'Học bổng (20%)',
    
    timelineTitle: 'Lịch sử',
    newCounselBtn: 'Ghi chép mới',
    modalCounselTitle: 'Nhật ký tư vấn',
    labelCounselDate: 'Ngày',
    labelCounselor: 'Người tư vấn',
    labelTarget: 'Đối tượng',
    labelCounselMethod: 'Phương thức',
    labelType: 'Loại',
    labelContent: 'Nội dung',
    labelNextAction: 'Kế hoạch tiếp theo',
    
    typeAcademic: 'Học tập',
    typeAttitude: 'Thái độ',
    typeRelationship: 'Quan hệ bạn bè',
    typeCareer: 'Hướng nghiệp',
    typeAttendance: 'Điểm danh',
    typePayment: 'Hành chính/Phí',
    
    targetStudent: 'Học sinh',
    targetParent: 'Phụ huynh',
    targetBoth: 'Cả hai',
    
    methodPhone: 'Điện thoại',
    methodVisit: 'Gặp mặt',
    methodMessage: 'Tin nhắn',
    methodOnline: 'Online',
    
    newTeacherBtn: 'Thêm giáo viên',
    labelTeacherName: 'Tên giáo viên',
    labelSubject: 'Môn học',
    assignedClasses: 'Lớp phụ trách',
    
    btnCancel: 'Hủy',
    btnSave: 'Lưu',
    btnRegister: 'Đăng ký',
    btnUpdate: 'Cập nhật',
    btnDelete: 'Xóa',
    btnAdd: 'Thêm',
    btnClose: 'Đóng',
    btnExport: 'Xuất Excel',
    btnImport: 'Nhập Excel',
    msgImportSuccess: 'Nhập dữ liệu thành công!',
    msgImportError: 'Lỗi đọc file.',
    errPermissionDenied: 'Lỗi quyền truy cập. Vui lòng kiểm tra Rules.',
    unitCurrency: '₫',
    noResults: 'Không có dữ liệu.',
    noEnrolledStudents: 'Chưa có học sinh.',
    
    loginTitle: 'Đăng nhập',
    loginSubtitle: 'Đăng nhập tài khoản quản trị.',
    labelEmail: 'Email',
    labelPassword: 'Mật khẩu',
    btnLogin: 'Đăng nhập',
    btnSignUp: 'Đăng ký',
    authError: 'Lỗi đăng nhập: ',
    logout: 'Đăng xuất',
    errWeakPassword: 'Mật khẩu phải có ít nhất 6 ký tự.',
    errEmailInUse: 'Email đã được sử dụng.',
    errInvalidEmail: 'Định dạng email không hợp lệ.',
    errUserNotFound: 'Người dùng không tồn tại.',
    errWrongPassword: 'Sai mật khẩu.',
  }
};

// --- Mock Data ---
const INITIAL_STUDENTS = [
  { id: '1', name: 'Kim Minsu', school: 'Hanoi Intl', grade: '5', phone: '090-1234-5678', parentName: 'Kim Dad', parentPhone: '090-9876-5432', status: 'active', joinDate: '2024-05-01', birthDate: '2013-05-20', pin: '1234', gender: 'male', classIds: ['1'], note: 'Allergic to peanuts' },
  { id: '2', name: 'Lee Jieun', school: 'KGS', grade: '8', phone: '090-2345-6789', parentName: 'Lee Mom', parentPhone: '090-8765-4321', status: 'active', joinDate: '2023-05-15', birthDate: '2010-08-15', pin: '5678', gender: 'female', classIds: ['2'], note: '' },
  { id: '3', name: 'Park Junho', school: 'UNIS', grade: '10', phone: '090-3456-7890', parentName: 'Park Dad', parentPhone: '090-7654-3210', status: 'paused', joinDate: '2022-11-10', birthDate: '2008-01-30', pin: '9012', gender: 'male', classIds: [], note: 'Preparing for SAT' },
];

const INITIAL_TEACHERS = [
  { id: '1', name: 'Teacher Sarah', subject: 'English', phone: '090-1111-2222', email: 'sarah@joyhome.com' },
  { id: '2', name: 'Teacher John', subject: 'TOEFL', phone: '090-3333-4444', email: 'john@joyhome.com' }
];

const INITIAL_CLASSES = [
  { id: '1', name: 'Primary English A', type: 'period', teacherId: '1', days: ['Mon', 'Wed', 'Fri'], startTime: '16:00', endTime: '17:30', feePerSession: 250000, minParticipation: 80, status: 'active' },
  { id: '2', name: 'Toefl Prep', type: 'session', teacherId: '2', days: ['Tue', 'Thu'], startTime: '18:00', endTime: '20:00', feePerSession: 400000, minParticipation: 80, status: 'active' },
];

const INITIAL_TODOS = [
  { id: '1', text: 'Prepare Monthly Test', classId: '1', done: false, date: '2024-05-20' },
  { id: '2', text: 'Call Junho Parent', classId: '', done: true, date: '2024-05-20' }
];

const INITIAL_PAYMENTS = [
  { id: '1', studentId: '1', amount: 3000000, date: null, status: 'unpaid', month: 'May', className: 'Primary English A' }, 
];

const INITIAL_ATTENDANCE = [
    { id: '1', studentId: '1', date: new Date().toISOString().slice(0, 10), status: 'present', time: '15:55' },
    { id: '2', studentId: '2', date: new Date().toISOString().slice(0, 10), status: 'late', time: '16:15' },
];
const INITIAL_COUNSELING = [];

// --- Helper Functions ---
const formatSchedule = (days, start, end) => {
  if (!days || days.length === 0) return '';
  return `${days.join('/')} ${start}~${end}`;
};

// --- Components ---

const Login = ({ t, onLogin }) => {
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
        <div className="flex justify-center mb-6">
           <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600">
             <User size={32} />
           </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-slate-700 mb-2">{t.loginTitle}</h2>
        <p className="text-center text-slate-400 text-sm mb-6">{t.loginSubtitle}</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">{t.labelEmail}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                type="email" 
                required
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-green-500 text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">{t.labelPassword}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                type="password" 
                required
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-green-500 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 p-2 rounded">{t.authError} {error}</p>
          )}

          <button 
            type="submit" 
            className="w-full bg-green-500 text-white py-2.5 rounded-xl font-bold hover:bg-green-600 transition-colors shadow-sm"
          >
            {isSignUp ? t.btnSignUp : t.btnLogin}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs text-slate-400 hover:text-green-500 underline"
          >
            {isSignUp ? t.btnLogin : t.btnSignUp}
          </button>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, t, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'students', label: t.students, icon: Users },
    { id: 'teachers', label: t.teachers, icon: GraduationCap },
    { id: 'classes', label: t.classes, icon: BookOpen },
    { id: 'attendance', label: t.attendance, icon: CalendarCheck },
    { id: 'payments', label: t.payments, icon: CreditCard },
    { id: 'counseling', label: t.counseling, icon: MessageCircle },
  ];

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-30 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-purple-50 border-r border-purple-100 text-slate-700 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shadow-lg md:shadow-none flex flex-col`}>
        <div className="flex items-center justify-between h-16 px-6 bg-purple-100/50 flex-shrink-0">
          <div className="flex flex-col justify-center">
            <span className="text-xl font-extrabold tracking-tight leading-none">
              <span className="text-green-500">JOYHOME</span>
            </span>
            <span className="text-[10px] font-bold text-slate-500 tracking-[0.15em] leading-tight mt-1">
              ENGLISH CENTER
            </span>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>
        
        <div className="px-4 py-6 space-y-1 overflow-y-auto flex-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-white text-purple-600 shadow-sm border border-purple-50' 
                  : 'text-slate-500 hover:bg-purple-100/50 hover:text-purple-600'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-purple-500' : 'text-slate-400'}`} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-purple-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-purple-200 flex items-center justify-center text-sm font-bold text-purple-600">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-700 truncate">{t.admin}</p>
              <p className="text-xs text-slate-400 truncate">admin@joyhome.com</p>
            </div>
            <button onClick={onLogout} className="text-slate-400 hover:text-red-400" title={t.logout}>
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const Dashboard = ({ students, attendance, payments, classes, todos, onAddTodo, onToggleTodo, onDeleteTodo, t }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const today = new Date().toISOString().slice(0, 10);
  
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
    if(!newTodoText) return;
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
      <h2 className="text-2xl font-bold text-slate-700">{t.dashboard}</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="lg:col-span-2 space-y-6 overflow-y-auto no-scrollbar pb-10">
          
          {/* 통계 카드를 4열 그리드로 변경 */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { title: t.statNew, value: `+${stats.new}`, color: 'bg-blue-50', text: 'text-blue-600', icon: User },
              { title: t.statActive, value: stats.active, color: 'bg-green-50', text: 'text-green-600', icon: Users },
              { title: t.statPaused, value: stats.paused, color: 'bg-yellow-50', text: 'text-yellow-600', icon: Clock },
              { title: t.statOut, value: stats.out, color: 'bg-red-50', text: 'text-red-600', icon: LogOut },
            ].map((stat, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase">{stat.title}</p>
                  <p className={`text-2xl font-extrabold mt-1 ${stat.text}`}>{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon size={24} className={stat.text} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-pink-400" /> {t.todaysSchedule}
            </h3>
            <div className="flex items-center gap-2 text-sm bg-slate-50 px-3 py-1 rounded-lg mb-4 w-fit">
              <span className="text-slate-400">{t.attendanceRate}:</span>
              <span className="font-bold text-green-600">{attendanceRate}%</span>
            </div>
            <div className="space-y-4">
              {todayClasses.length > 0 ? todayClasses.map(cls => {
                  const enrolledStudents = getEnrolledStudents(cls.id);
                  return (
                    <div key={cls.id} className="p-4 border border-slate-50 rounded-xl bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                      <div className="flex items-start">
                        <div className="w-1.5 h-10 bg-indigo-400 rounded-full mr-4 flex-shrink-0"></div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-700 text-lg">{cls.name}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {t.labelInstructor}: {cls.instructor || 'Unknown'} • {formatSchedule(cls.days, cls.startTime, cls.endTime)}
                          </p>
                          <p className="text-xs text-slate-500 mt-2 font-bold">원생 ({enrolledStudents.length}명)</p>
                        </div>
                      </div>
                      
                      {/* 수업별 원생 목록 및 출결 현황 */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-3 pl-0 sm:pl-5">
                          {enrolledStudents.length > 0 ? enrolledStudents.map(student => {
                              const status = getStudentAttendanceStatus(student.id);
                              const statusInfo = getAttendanceStatusText(status);
                              const record = attendance.find(a => a.studentId === student.id && a.date === today);
                              
                              // 배경색 결정
                              let studentBgColor = 'bg-white';
                              if (status === 'present') studentBgColor = 'bg-green-50'; // 출석 시 녹색
                              else if (status === 'late') studentBgColor = 'bg-yellow-50'; // 지각 시 노란색

                              return (
                                  <div 
                                      key={student.id} 
                                      className={`flex items-center text-sm p-3 rounded-lg border border-slate-100 transition-colors ${studentBgColor}`}
                                  >
                                      <div className="flex items-center gap-3 flex-shrink-0">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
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
                                              {record?.time || '-'}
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
                          }) : <p className="text-slate-400 text-xs text-center col-span-full py-2">등록된 학생이 없습니다.</p>}
                      </div>
                    </div>
                  );
              }) : <p className="text-slate-400 text-sm text-center py-4">{t.noResults}</p>}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
              <BarChart3 size={18} className="text-purple-400" /> {t.unpaidTrend}
            </h3>
            <div className="flex items-end justify-between h-40 gap-2">
              {unpaidTrend.map((d, i) => (
                <div key={i} className="flex flex-col items-center flex-1">
                  <div 
                    className="w-full bg-purple-100 rounded-t-lg relative group transition-all hover:bg-purple-200"
                    style={{ height: `${maxUnpaid > 0 ? (d.amount / maxUnpaid) * 100 : 0}%` }}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {(d.amount / 10000).toFixed(0)}만
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 font-medium">{d.month}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <CheckSquare size={18} className="text-green-400" /> {t.todoTitle}
            </h3>
            <div className="flex gap-2 mb-4">
              <select className="input-field w-1/3" value={newTodoClassId} onChange={(e) => setNewTodoClassId(e.target.value)}>
                <option value="">All Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input 
                type="text" 
                className="input-field flex-1" 
                placeholder={t.todoPlaceholder}
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
              />
              <button onClick={handleAddTodo} className="bg-green-500 text-white px-4 rounded-xl hover:bg-green-600 transition-colors">
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-2">
              {todos.map(todo => {
                const cls = classes.find(c => c.id === todo.classId);
                return (
                  <div key={todo.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors group">
                    <button onClick={() => onToggleTodo(todo.id)} className={`text-slate-300 hover:text-green-500 ${todo.done ? 'text-green-500' : ''}`}>
                      {todo.done ? <CheckCircle size={20} /> : <div className="w-5 h-5 border-2 border-slate-300 rounded-full" />}
                    </button>
                    <div className="flex-1">
                      <p className={`text-sm ${todo.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{todo.text}</p>
                      {cls && <span className="text-[10px] bg-indigo-50 text-indigo-500 px-2 py-0.5 rounded mt-1 inline-block">{cls.name}</span>}
                    </div>
                    <button onClick={() => onDeleteTodo(todo.id)} className="text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <CheckCircle size={18} className="text-green-500" /> {t.todaysAttendanceStatus}
            </h3>
            {/* 🚩 1. 언어 지원 적용 */}
            <span className="text-xs font-bold bg-white border border-slate-200 px-2 py-1 rounded text-slate-500">
                {t.labelTotalStudents}: {totalActiveStudents} / {t.labelPresentStudents}: {todayPresentCount}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <div className="space-y-1">
              {/* 🚩 2. 정렬된 학생 목록 사용 */}
              {sortedActiveStudents.map(student => {
                const record = attendance.find(a => a.studentId === student.id && a.date === today);
                let statusColor = 'bg-slate-100 text-slate-400';
                let statusText = t.statusNone;
                
                if (record) {
                  if (record.status === 'present') { statusColor = 'bg-green-100 text-green-700'; statusText = t.statusPresent; }
                  else if (record.status === 'late') { statusColor = 'bg-yellow-100 text-yellow-700'; statusText = t.statusLate; }
                  else if (record.status === 'absent') { statusColor = 'bg-red-100 text-red-700'; statusText = t.statusAbsent; }
                }

                const partInfo = getParticipationStatus(student);
                const rowBgColor = partInfo.isLow ? 'bg-orange-50 border-orange-100' : 'bg-white border-transparent hover:border-slate-100 hover:bg-slate-50';

                return (
                  <div key={student.id} className={`flex items-center justify-between p-3 rounded-xl transition-colors border ${rowBgColor}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-slate-400 w-12 text-center bg-slate-50 py-1 rounded">
                        {record?.time || '-'}
                      </span>
                      <div>
                        <span className="font-bold text-slate-700 text-sm block">{student.name}</span>
                        {partInfo.isLow && <span className="text-[10px] text-orange-500 flex items-center gap-1"><AlertTriangle size={10}/> {t.lowParticipationAlert}</span>}
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>
                );
              })}
              {allActiveStudents.length === 0 && <p className="text-center text-slate-400 py-10">{t.noResults}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SettingsModal = ({ onClose, t, onStartDemo, onResetData }) => {
  const [configStr, setConfigStr] = useState('');

  useEffect(() => {
    const savedConfig = localStorage.getItem('joyhome_firebase_config');
    if (savedConfig) {
      setConfigStr(savedConfig);
    } else if (typeof __firebase_config !== 'undefined') {
      setConfigStr(__firebase_config);
    }
  }, []);

  const handleSave = () => {
    try {
      JSON.parse(configStr);
      localStorage.setItem('joyhome_firebase_config', configStr);
      alert(t.msgConfigSaved);
      window.location.reload();
    } catch (e) {
      alert("Invalid JSON Format");
    }
  };

  const handleClear = () => {
    if(confirm('Are you sure?')) {
      localStorage.removeItem('joyhome_firebase_config');
      window.location.reload();
    }
  };

  const handleDemoSwitch = () => {
    if (onStartDemo) {
        onStartDemo();
        onClose();
    }
  };
  
  const handleReset = async () => {
      if (confirm("경고: 모든 데이터를 영구적으로 삭제하고 초기 데모 데이터로 복원하시겠습니까?")) {
          // 데이터 초기화 핸들러 호출
          if (onResetData) {
              await onResetData();
              alert("데이터 초기화 및 복원이 완료되었습니다.");
              onClose();
          }
      }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
            <SettingsIcon size={20} /> {t.settingsTitle}
          </h3>
          <button onClick={onClose}><X className="text-slate-400" /></button>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-bold text-slate-600 mb-2">{t.secDbConfig}</h4>
            <p className="text-xs text-slate-400 mb-3">{t.descDbConfig}</p>
            <textarea
              className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-200 resize-none"
              placeholder={t.placeholderConfig}
              value={configStr}
              onChange={(e) => setConfigStr(e.target.value)}
            />
            <div className="flex gap-2 mt-3">
              <button 
                onClick={handleSave}
                className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
              >
                <Save size={16} /> {t.btnSaveConfig}
              </button>
               <button 
                onClick={handleClear}
                className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-500 py-2 rounded-xl text-sm font-bold"
              >
                {t.btnClearConfig}
              </button>
            </div>
          </div>
          
          <div className="pt-6 border-t border-slate-100">
             <h4 className="text-sm font-bold text-slate-600 mb-2">{t.secData}</h4>
             <div className="flex flex-col gap-2">
                {/* 🚩 데이터 초기화 및 데모 복원 버튼 */}
                <button 
                    onClick={handleReset}
                    className="w-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                >
                    <Trash2 size={16} /> {t.btnResetData}
                </button>
                {/* 🚩 데모 모드 전환 버튼 (기존 유지) */}
                <button 
                    onClick={handleDemoSwitch}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                    <PlayCircle size={16} /> {t.btnSwitchDemo}
                </button>
                {/* 🚩 CSV 백업 버튼 (추가) */}
                 <button 
                    onClick={() => alert("CSV/Excel 백업 기능은 Student Management 탭에서 제공됩니다.")}
                    className="w-full border border-slate-200 hover:bg-slate-50 text-slate-500 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                >
                    <FileDown size={16} /> 전체 데이터 CSV 백업
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
// App.jsx 내부에 추가

// App.jsx 내부에 추가 (기존 StudentDetailModal 컴포넌트 교체)
const StudentDetailModal = ({ student, classes, attendance, payments, counseling, t, onClose }) => {
    const [activeTab, setActiveTab] = useState('attendance'); // 'attendance', 'payments', 'counseling'

    const studentClasses = classes.filter(c => student.classIds && student.classIds.includes(c.id));
    const studentAttendance = attendance.filter(a => a.studentId === student.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    const studentCounseling = counseling.filter(c => c.studentId === student.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 🚩 수납 로직을 위해 payments 데이터를 월별로 그룹화
    const studentPayments = payments.filter(p => p.studentId === student.id);
    
    const groupedPayments = studentPayments.reduce((acc, p) => {
        const month = p.month;
        if (!acc[month]) {
            acc[month] = {
                totalBilled: 0,
                totalPaid: 0,
                records: []
            };
        }
        // 청구된 금액은 totalBilled에 합산 (status에 상관없이 청구된 모든 금액)
        if (p.status === 'unpaid' || p.status === 'paid') {
            acc[month].totalBilled += p.amount;
        }
        // 납부된 금액만 totalPaid에 합산 (status가 paid인 기록)
        if (p.status === 'paid') {
            acc[month].totalPaid += p.amount;
        }
        acc[month].records.push(p);
        return acc;
    }, {});
    
    // 전체 잔액 계산 (미납 총액)
    const overallUnpaid = Object.keys(groupedPayments).reduce((sum, month) => {
        const data = groupedPayments[month];
        return sum + (data.totalBilled - data.totalPaid);
    }, 0);
    
    const sortedMonths = Object.keys(groupedPayments).sort().reverse();


    // Attendance Helper
    const getAttendanceStatus = (status) => {
        if (status === 'present') return { text: t.statusPresent, color: 'bg-green-100 text-green-700' };
        if (status === 'late') return { text: t.statusLate, color: 'bg-yellow-100 text-yellow-700' };
        if (status === 'absent') return { text: t.statusAbsent, color: 'bg-red-100 text-red-700' };
        return { text: t.statusNone, color: 'bg-slate-100 text-slate-500' };
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className ="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-purple-50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-xl font-bold text-purple-600">
                            {student.name[0]}
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-700">{student.name}</h3>
                            <p className="text-sm text-slate-500">{student.school} | {student.phone}</p>
                        </div>
                    </div>
                    <button onClick={onClose}><X className="text-slate-500 hover:text-slate-700" /></button>
                </div>
                
                <div className="p-6 border-b border-slate-100 flex gap-4 overflow-x-auto flex-shrink-0">
                    {studentClasses.length > 0 ? studentClasses.map(cls => (
                        <span key={cls.id} className="text-xs font-bold bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full whitespace-nowrap">
                            {cls.name} ({cls.days?.join('/')} {cls.startTime})
                        </span>
                    )) : <span className="text-sm text-slate-400">수강 중인 수업 없음</span>}
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 p-4 border-b border-slate-100 bg-slate-50 flex-shrink-0">
                    {[
                        { id: 'attendance', label: t.attendance, icon: CalendarCheck, count: studentAttendance.length },
                        { id: 'payments', label: t.payments, icon: CreditCard, count: studentPayments.length },
                        { id: 'counseling', label: t.counseling, icon: MessageCircle, count: studentCounseling.length },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                                activeTab === tab.id ? 'bg-white text-pink-500 shadow-sm border border-pink-100' : 'text-slate-500 hover:bg-slate-100'
                            }`}
                        >
                            <tab.icon size={16} /> {tab.label} ({tab.count})
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'attendance' && (
                        <div className="space-y-3">
                            {studentAttendance.length > 0 ? studentAttendance.map(a => {
                                const status = getAttendanceStatus(a.status);
                                return (
                                    <div key={a.id} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <Calendar size={16} className="text-slate-400 flex-shrink-0" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">{a.date}</p>
                                                <p className="text-xs text-slate-400">Time: {a.time || '-'}</p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${status.color}`}>
                                            {status.text}
                                        </span>
                                    </div>
                                );
                            }) : <p className="text-center text-slate-400 py-10">{t.noResults}</p>}
                        </div>
                    )}

                    {/* 🚩 수납 관리 탭 (청구/납부/잔액 관리) */}
                    {activeTab === 'payments' && (
                        <div className="space-y-6">
                            {/* 전체 잔액 요약 카드 */}
                            <div className="p-5 rounded-2xl shadow-md border border-slate-100 bg-white">
                                <p className="text-sm font-bold text-slate-500 mb-2">총 미납 잔액</p>
                                <h3 className={`text-3xl font-extrabold ${overallUnpaid > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                    {overallUnpaid.toLocaleString()} {t.unitCurrency}
                                </h3>
                            </div>
                            
                            {/* 월별 청구 및 납부 내역 */}
                            {sortedMonths.length > 0 ? sortedMonths.map(month => {
                                const data = groupedPayments[month];
                                const unpaid = data.totalBilled - data.totalPaid;
                                const isPaid = unpaid <= 0;

                                return (
                                    <div key={month} className="p-5 rounded-xl border border-slate-100 bg-slate-50">
                                        <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200">
                                            <h4 className="text-lg font-bold text-slate-700">{month} 청구</h4>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {isPaid ? t.tabPaid : t.tabUnpaid}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-4 text-sm font-medium mb-4">
                                            <div>
                                                <p className="text-slate-400 text-xs">청구 총액</p>
                                                <p className="font-bold text-slate-700">{data.totalBilled.toLocaleString()} {t.unitCurrency}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 text-xs">총 납부액</p>
                                                <p className="font-bold text-green-600">{data.totalPaid.toLocaleString()} {t.unitCurrency}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 text-xs">현재 잔액</p>
                                                <p className={`font-bold ${unpaid > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                                    {unpaid.toLocaleString()} {t.unitCurrency}
                                                </p>
                                            </div>
                                        </div>

                                        {/* 납부 상세 내역 */}
                                        <p className="text-xs font-bold text-slate-500 mt-4 mb-2">납부 상세 내역 ({data.records.filter(r => r.status === 'paid').length}건)</p>
                                        <div className="space-y-2">
                                            {data.records.filter(r => r.status === 'paid').length > 0 ? (
                                                data.records.filter(r => r.status === 'paid').map(r => (
                                                    <div key={r.id} className="flex justify-between items-center text-xs p-2 bg-white rounded-lg border border-slate-100">
                                                        <span className="font-medium text-slate-600">{r.paidDate || 'N/A'} ({r.method})</span>
                                                        <span className="font-bold text-green-600">{r.amount.toLocaleString()} {t.unitCurrency}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-xs text-slate-400 text-center py-2">납부된 기록이 없습니다.</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            }) : <p className="text-center text-slate-400 py-10">청구 내역이 없습니다. (자동 청구 로직 확인)</p>}
                        </div>
                    )}
                    
                    {activeTab === 'counseling' && (
                         <div className="space-y-4">
                            {studentCounseling.length > 0 ? studentCounseling.map(c => (
                                <div key={c.id} className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-pink-400">{c.date}</span>
                                        <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{c.type}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 mb-2 whitespace-pre-wrap line-clamp-3">{c.content}</p>
                                    <div className="text-xs text-slate-500 flex justify-between">
                                        <span>Counselor: {c.counselor}</span>
                                        <span>Target: {c.target}</span>
                                    </div>
                                </div>
                            )) : <p className="text-center text-slate-400 py-10">{t.noResults}</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StudentManagement = ({ students, classes, t, onAdd, onUpdate, onDelete, attendance, payments, counseling }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentStudent, setCurrentStudent] = useState({
    name: '', school: '', grade: '', phone: '', parentName: '', parentPhone: '', status: 'active', gender: 'male', joinDate: new Date().toISOString().slice(0, 10), birthDate: '', pin: '', classIds: [], note: ''
  });
  
  // 1. 상세 보기 상태 추가
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [viewingStudent, setViewingStudent] = useState(null); 
  
  const fileInputRef = useRef(null);

  const filtered = students
    .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || (s.school && s.school.toLowerCase().includes(searchTerm.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentStudent({ name: '', school: '', grade: '', phone: '', parentName: '', parentPhone: '', status: 'active', gender: 'male', joinDate: new Date().toISOString().slice(0, 10), birthDate: '', pin: '', classIds: [], note: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (student) => {
    setIsEditing(true);
    setCurrentStudent({ classIds: [], note: '', birthDate: '', ...student });
    setShowModal(true);
  };
  
  // 2. 상세 보기 핸들러 추가
  const handleOpenDetail = (student) => {
      setViewingStudent(student);
      setShowDetailModal(true);
  };

  const handleSubmit = () => {
    if (!currentStudent.name) return;
    if (isEditing) {
      onUpdate(currentStudent);
    } else {
      onAdd(currentStudent);
    }
    setShowModal(false);
  };

  const handleDeleteClick = (id) => {
    if (window.confirm(t.msgDeleteConfirm)) {
      onDelete(id);
    }
  };

  const toggleClass = (classId) => {
    const currentIds = currentStudent.classIds || [];
    if (currentIds.includes(classId)) {
      setCurrentStudent({ ...currentStudent, classIds: currentIds.filter(id => id !== classId) });
    } else {
      setCurrentStudent({ ...currentStudent, classIds: [...currentIds, classId] });
    }
  };

  const generateAutoPin = () => {
    let newPin;
    do {
      newPin = Math.floor(1000 + Math.random() * 9000).toString();
    } while (students.some(s => s.pin === newPin));
    setCurrentStudent(prev => ({ ...prev, pin: newPin }));
  };

  // --- Export Function ---
  const handleExport = () => {
    // 1. Define Headers (added birthDate, note)
    const headers = ['id', 'name', 'school', 'grade', 'phone', 'parentName', 'parentPhone', 'status', 'joinDate', 'birthDate', 'pin', 'gender', 'note', 'classIds'];
    
    // 2. Convert Data to CSV String
    const csvContent = [
      headers.join(','), // Header row
      ...students.map(s => headers.map(h => {
        let val = s[h];
        if (h === 'classIds' && Array.isArray(val)) {
            // Map class IDs to Names for export readability
            val = val.map(cid => classes.find(c => c.id === cid)?.name || cid).join(';');
        }
        return `"${(val || '').toString().replace(/"/g, '""')}"`;
      }).join(',')) // Data rows
    ].join('\n');

    // 3. Create Blob & Download
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel encoding
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_export_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Import Function ---
  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const rows = text.split('\n');
        const headers = rows[0].split(',').map(h => h.trim().replace(/^"|"$/g, '')); // Simple header parse

        // Parse each row
        const newStudents = rows.slice(1).map(row => {
          if (!row.trim()) return null;
          // Updated RegEx for better handling of quoted fields (still basic, but better than simple split)
          const values = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || []; 
          const simpleValues = row.split(',');
          
          const vals = values.length >= headers.length ? values : simpleValues;

          const studentData = {};
          headers.forEach((header, index) => {
            let val = vals[index] ? vals[index].trim() : '';
            val = val.replace(/^"|"$/g, '').replace(/""/g, '"'); // Unquote
            
            if (header === 'classIds') {
                // Assuming class IDs are separated by semicolon (;) in the CSV
                studentData[header] = val ? val.split(';') : []; 
            } else if (header === 'birthDate' || header === 'joinDate') {
                // Date formatting for import compatibility
                studentData[header] = formatDateForInput(val);
            } else {
                studentData[header] = val;
            }
          });
          return studentData;
        }).filter(s => s !== null && s.name); 

        // Process Updates/Adds
        let errorOccurred = false;
        for (const s of newStudents) {
          try {
            if (s.id && students.some(existing => existing.id === s.id)) {
               await onUpdate(s);
            } else {
              const { id, ...rest } = s; 
              await onAdd(rest);
            }
          } catch (innerErr) {
             console.error("Row import failed", innerErr);
             errorOccurred = true;
             // If permission error, stop immediately and throw to outer catch
             if (innerErr.code === 'permission-denied') throw innerErr;
          }
        }
        if (!errorOccurred) alert(t.msgImportSuccess);
      } catch (err) {
        console.error(err);
        if (err.code === 'permission-denied') {
            alert(t.errPermissionDenied);
        } else {
            alert(t.msgImportError);
        }
      }
      // Reset input
      e.target.value = '';
    };
    reader.readAsText(file);
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-slate-700">{t.students}</h2>
        <div className="flex gap-2">
            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImportFile} 
                accept=".csv" 
                style={{ display: 'none' }} 
            />
            
            <button onClick={handleExport} className="bg-white border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50">
                <FileDown size={16} /> {t.btnExport}
            </button>
            <button onClick={handleImportClick} className="bg-white border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50">
                <FileUp size={16} /> {t.btnImport}
            </button>
            <button onClick={handleOpenAdd} className="bg-pink-400 hover:bg-pink-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-pink-200 flex items-center gap-2">
            <Plus size={18} /> {t.newStudentBtn}
            </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder={t.searchPlaceholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:border-pink-300 text-slate-600"
        />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map(student => (
          <div 
            key={student.id} 
            className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all group relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer"
            onClick={() => handleOpenDetail(student)} // 🚩 학생 클릭 시 상세 모달 열기
          >
            
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-lg font-bold text-slate-500 flex-shrink-0">
                {student.name[0]}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-700 text-lg">{student.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    student.status === 'active' ? 'bg-green-50 text-green-600' : 
                    student.status === 'paused' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {student.status === 'active' ? t.statusActive : 
                     student.status === 'paused' ? t.statusPaused : t.statusOut}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{student.school} {student.grade}</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {(student.classIds || []).map(clsId => {
                    const cls = classes.find(c => c.id === clsId);
                    if (!cls) return null;
                    return (
                      <span key={clsId} className="text-[10px] font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100">
                        {cls.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-sm text-slate-500 flex-1 sm:justify-end mr-8">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-pink-300" /> {student.phone}
              </div>
              <div className="flex items-center gap-2">
                <User size={14} className="text-purple-300" /> {student.parentName}
              </div>
            </div>

            <div className="absolute top-4 right-4 sm:static sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); handleOpenEdit(student); }} // 🚩 이벤트 버블링 방지
                className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDeleteClick(student.id); }} // 🚩 이벤트 버블링 방지
                className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-slate-400 text-center col-span-full py-10">{t.noResults}</p>}
      </div>

      {showModal && (
      // ... (기존 학생 등록/수정 모달 JSX 유지)
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center sticky top-0">
              <h3 className="font-bold text-slate-700">{t.modalStudentTitle}</h3>
              <button onClick={() => setShowModal(false)}><X className="text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-xs font-bold text-pink-400 uppercase mb-3">{t.basicInfo}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-full flex justify-center mb-2">
                    <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 flex-col cursor-pointer hover:bg-slate-50">
                      <Plus size={24} />
                      <span className="text-xs mt-1">{t.labelPhoto}</span>
                    </div>
                  </div>
                  
                  <input type="text" placeholder={t.labelName} className="input-field" value={currentStudent.name} onChange={e => setCurrentStudent({...currentStudent, name: e.target.value})} />
                  <select className="input-field" value={currentStudent.status} onChange={e => setCurrentStudent({...currentStudent, status: e.target.value})}>
                    <option value="active">{t.statusActive}</option>
                    <option value="paused">{t.statusPaused}</option>
                    <option value="out">{t.statusOut}</option>
                  </select>

                  <div className="flex gap-2">
                    <input type="date" className="input-field flex-1" placeholder="Birth Date" value={currentStudent.birthDate} onChange={e => setCurrentStudent({...currentStudent, birthDate: e.target.value})} />
                    <select className="input-field w-24" value={currentStudent.gender} onChange={e => setCurrentStudent({...currentStudent, gender: e.target.value})}>
                      <option value="male">{t.genderMale}</option>
                      <option value="female">{t.genderFemale}</option>
                    </select>
                  </div>
                  <input type="text" placeholder={t.labelSchool} className="input-field" value={currentStudent.school} onChange={e => setCurrentStudent({...currentStudent, school: e.target.value})} />
                  <input type="text" placeholder={t.labelPhone} className="input-field" value={currentStudent.phone} onChange={e => setCurrentStudent({...currentStudent, phone: e.target.value})} />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-indigo-400 uppercase mb-3">수강 정보 (Class Enrollment)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  {classes.length > 0 ? classes.map(cls => (
                    <label key={cls.id} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-indigo-300 transition-colors">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-indigo-500 rounded focus:ring-indigo-500"
                        checked={(currentStudent.classIds || []).includes(cls.id)}
                        onChange={() => toggleClass(cls.id)}
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-700">{cls.name}</p>
                        <p className="text-xs text-slate-400">{cls.schedule}</p>
                      </div>
                    </label>
                  )) : <p className="text-sm text-slate-400 col-span-full text-center py-2">등록된 수업이 없습니다.</p>}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-purple-400 uppercase mb-3">{t.parentInfo}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder={t.labelParentName} className="input-field" value={currentStudent.parentName} onChange={e => setCurrentStudent({...currentStudent, parentName: e.target.value})} />
                  <select className="input-field">
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Other</option>
                  </select>
                  <input type="text" placeholder={t.labelPhone} className="input-field col-span-full" value={currentStudent.parentPhone} onChange={e => setCurrentStudent({...currentStudent, parentPhone: e.target.value})} />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-green-400 uppercase mb-3">{t.academicInfo}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="date" placeholder={t.labelJoinDate} className="input-field" value={currentStudent.joinDate} onChange={e => setCurrentStudent({...currentStudent, joinDate: e.target.value})} />
                  
                  {/* Auto PIN Generation */}
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder={t.labelPin} 
                      className="input-field flex-1" 
                      maxLength={5} 
                      value={currentStudent.pin} 
                      onChange={e => setCurrentStudent({...currentStudent, pin: e.target.value})} 
                    />
                    <button 
                      onClick={generateAutoPin}
                      className="bg-slate-100 text-slate-600 px-3 rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors flex items-center"
                      title={t.btnAutoPin}
                    >
                      <Wand2 size={16} />
                    </button>
                  </div>

                  <textarea 
                    placeholder={t.labelNote} 
                    className="input-field col-span-full h-20 resize-none" 
                    value={currentStudent.note}
                    onChange={e => setCurrentStudent({...currentStudent, note: e.target.value})}
                  ></textarea>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-slate-500 hover:bg-slate-200 font-bold text-sm transition-colors">{t.btnCancel}</button>
              <button onClick={handleSubmit} className="px-5 py-2.5 rounded-xl bg-pink-400 text-white hover:bg-pink-500 font-bold text-sm shadow-md shadow-pink-100 transition-colors">
                {isEditing ? t.btnUpdate : t.btnSave}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 🚩 학생 상세 정보 모달 추가 (Student Detail Modal) */}
      {showDetailModal && viewingStudent && (
          <StudentDetailModal 
              student={viewingStudent} 
              classes={classes} 
              attendance={attendance} 
              payments={payments} 
              counseling={counseling}
              t={t}
              onClose={() => setShowDetailModal(false)}
          />
      )}
    </div>
  );
};

const TeacherManagement = ({ teachers, classes, t, onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState({ name: '', subject: '', phone: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = () => {
    if(!currentTeacher.name) return;
    isEditing ? onUpdate(currentTeacher) : onAdd(currentTeacher);
    setShowModal(false);
  };

  const handleEdit = (teacher) => {
    setCurrentTeacher(teacher);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleAddClick = () => {
    setCurrentTeacher({ name: '', subject: '', phone: '', email: '' });
    setIsEditing(false);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-700">{t.teachers}</h2>
        <button onClick={handleAddClick} className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2">
          <Plus size={18} /> {t.newTeacherBtn}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.map(teacher => {
          const assignedClasses = classes.filter(c => c.teacherId === teacher.id);
          return (
            <div key={teacher.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4 relative group">
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(teacher)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-500"><Edit2 size={16}/></button>
                <button onClick={() => onDelete(teacher.id)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                  {teacher.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-slate-700 text-lg">{teacher.name}</h3>
                  <p className="text-sm text-slate-400">{teacher.subject}</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-slate-500">
                <div className="flex items-center gap-2"><Phone size={14}/> {teacher.phone}</div>
                <div className="flex items-center gap-2"><Globe size={14}/> {teacher.email}</div>
              </div>

              <div className="border-t border-slate-50 pt-3">
                <p className="text-xs font-bold text-slate-400 mb-2">{t.assignedClasses}</p>
                <div className="flex flex-wrap gap-2">
                  {assignedClasses.length > 0 ? assignedClasses.map(c => (
                    <span key={c.id} className="bg-slate-50 text-slate-600 px-2 py-1 rounded text-xs border border-slate-100">{c.name}</span>
                  )) : <span className="text-xs text-slate-300">-</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-bold text-slate-700 mb-4">{isEditing ? 'Edit Teacher' : t.newTeacherBtn}</h3>
            <div className="space-y-4">
              <input className="input-field" placeholder={t.labelTeacherName} value={currentTeacher.name} onChange={e => setCurrentTeacher({...currentTeacher, name: e.target.value})} />
              <input className="input-field" placeholder={t.labelSubject} value={currentTeacher.subject} onChange={e => setCurrentTeacher({...currentTeacher, subject: e.target.value})} />
              <input className="input-field" placeholder="Phone" value={currentTeacher.phone} onChange={e => setCurrentTeacher({...currentTeacher, phone: e.target.value})} />
              <input className="input-field" placeholder="Email" value={currentTeacher.email} onChange={e => setCurrentTeacher({...currentTeacher, email: e.target.value})} />
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl font-bold text-sm">{t.btnCancel}</button>
              <button onClick={handleSubmit} className="px-4 py-2 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl font-bold text-sm">{t.btnSave}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ClassManagement = ({ classes, teachers, students, t, onAdd, onUpdate, onDelete }) => {
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'ended'
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentClass, setCurrentClass] = useState({ 
    name: '', type: 'period', teacherId: '', 
    days: [], startTime: '', endTime: '', 
    feePerSession: 0, minParticipation: 80, status: 'active' 
  });
  const [viewingClass, setViewingClass] = useState(null);

  const filtered = classes.filter(c => 
    activeTab === 'active' ? c.status !== 'ended' : c.status === 'ended'
  );

  const handleAddClick = () => {
    setCurrentClass({ 
      name: '', type: 'period', teacherId: '', 
      days: [], startTime: '', endTime: '', 
      feePerSession: 0, minParticipation: 80, status: 'active' 
    });
    setIsEditing(false);
    setShowModal(true);
  };

  const handleEditClick = (cls) => {
    setCurrentClass({ 
      days: [], minParticipation: 80, status: 'active', ...cls 
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDeleteClick = (id) => {
    if(window.confirm(t.msgDeleteClassConfirm)) onDelete(id);
  };

  const handleEndClass = () => {
    if (window.confirm(t.msgEndClassConfirm)) {
      onUpdate({ ...currentClass, status: 'ended' });
      setShowModal(false);
    }
  };

  const handleSubmit = () => {
    if(!currentClass.name) return;
    const teacher = teachers.find(t => t.id === currentClass.teacherId);
    const classData = { ...currentClass, instructor: teacher ? teacher.name : 'Unknown' };
    isEditing ? onUpdate(classData) : onAdd(classData);
    setShowModal(false);
  };

  const toggleDay = (day) => {
    const currentDays = currentClass.days || [];
    if (currentDays.includes(day)) {
      setCurrentClass({ ...currentClass, days: currentDays.filter(d => d !== day) });
    } else {
      setCurrentClass({ ...currentClass, days: [...currentDays, day] });
    }
  };

  // Helper to count students
  const getEnrolledStudentCount = (classId) => {
    return students.filter(s => s.classIds && s.classIds.includes(classId)).length;
  };

  // Helper to get enrolled students list
  const getEnrolledStudents = (classId) => {
    return students.filter(s => s.classIds && s.classIds.includes(classId));
  };
  
  // Helper to calculate age (Korean style)
  const calculateAge = (birthDate) => {
      if (!birthDate) return 'N/A';
      const birthYear = new Date(birthDate).getFullYear();
      const currentYear = new Date().getFullYear();
      return currentYear - birthYear + 1;
  };

  // Helper for rendering days
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-700">{t.classes}</h2>
        <button onClick={handleAddClick} className="bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-blue-200 flex items-center gap-2">
          <Plus size={18} /> {t.newClassBtn}
        </button>
      </div>

      <div className="flex gap-2 bg-slate-100 p-1 rounded-xl w-fit">
        <button 
          onClick={() => setActiveTab('active')} 
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
        >
          {t.tabActiveClasses}
        </button>
        <button 
          onClick={() => setActiveTab('ended')} 
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ended' ? 'bg-white text-slate-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
        >
          {t.tabEndedClasses}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map(cls => (
          <div 
            key={cls.id} 
            className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group relative cursor-pointer"
            onClick={() => setViewingClass(cls)}
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={`w-1.5 h-12 rounded-full flex-shrink-0 ${cls.type === 'period' ? 'bg-blue-400' : 'bg-orange-400'} ${cls.status === 'ended' ? 'bg-slate-300' : ''}`}></div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded flex-shrink-0 ${cls.status === 'ended' ? 'bg-slate-100 text-slate-500' : (cls.type === 'period' ? 'bg-blue-50 text-blue-500' : 'bg-orange-50 text-orange-500')}`}>
                    {cls.type === 'period' ? t.typePeriod : t.typeSession}
                  </span>
                  <h3 className={`font-bold text-lg truncate ${cls.status === 'ended' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{cls.name}</h3>
                  <span className="flex items-center gap-1 text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full ml-1">
                    <Users size={10} /> {getEnrolledStudentCount(cls.id)}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                   <span className="flex items-center gap-1"><User size={12}/> {cls.instructor}</span>
                   <span className="flex items-center gap-1"><Clock size={12}/> {cls.days?.join('/')} {cls.startTime}~{cls.endTime}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4 min-w-[140px] border-t sm:border-t-0 border-slate-50 pt-3 sm:pt-0">
               <div className="text-right">
                 <span className="block font-bold text-slate-700 font-mono">{cls.feePerSession?.toLocaleString()} {t.unitCurrency}</span>
               </div>
               <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={(e) => { e.stopPropagation(); handleEditClick(cls); }} className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-blue-500 hover:bg-blue-50"><Edit2 size={16} /></button>
                 <button onClick={(e) => { e.stopPropagation(); handleDeleteClick(cls.id); }} className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
               </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-slate-400 text-center col-span-full py-10">{t.noResults}</p>}
      </div>

      {/* Class Form Modal (유지) */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-slate-700 mb-4">{isEditing ? t.editClassBtn : t.newClassBtn}</h3>
            <div className="space-y-4">
              <input className="input-field" placeholder={t.labelClassName} value={currentClass.name} onChange={e => setCurrentClass({...currentClass, name: e.target.value})} />
              
              <div className="grid grid-cols-2 gap-4">
                <select className="input-field" value={currentClass.type} onChange={e => setCurrentClass({...currentClass, type: e.target.value})}>
                  <option value="period">{t.typePeriod}</option>
                  <option value="session">{t.typeSession}</option>
                </select>
                <input type="number" className="input-field" placeholder={t.labelFee} value={currentClass.feePerSession} onChange={e => setCurrentClass({...currentClass, feePerSession: Number(e.target.value)})} />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 mb-2 block">{t.labelDays}</label>
                <div className="flex flex-wrap gap-2">
                  {weekDays.map(day => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        (currentClass.days || []).includes(day)
                          ? 'bg-blue-500 text-white border-blue-600'
                          : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1 block">Start Time</label>
                  <input type="time" className="input-field" value={currentClass.startTime} onChange={e => setCurrentClass({...currentClass, startTime: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1 block">End Time</label>
                  <input type="time" className="input-field" value={currentClass.endTime} onChange={e => setCurrentClass({...currentClass, endTime: e.target.value})} />
                </div>
              </div>

              <select className="input-field" value={currentClass.teacherId} onChange={e => setCurrentClass({...currentClass, teacherId: e.target.value})}>
                <option value="">Select Teacher</option>
                {teachers.map(teacher => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
              </select>

               <div className="border-t border-slate-100 pt-4 mt-2">
                 <label className="text-xs font-bold text-slate-500 mb-2 block">{t.labelMinParticipation}</label>
                 <div className="flex items-center gap-3">
                   <input 
                     type="range" 
                     min="0" 
                     max="100" 
                     step="10"
                     className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                     value={currentClass.minParticipation || 80}
                     onChange={e => setCurrentClass({...currentClass, minParticipation: Number(e.target.value)})}
                   />
                   <span className="text-sm font-bold text-blue-600 w-10">{currentClass.minParticipation || 80}%</span>
                 </div>
               </div>
            </div>
            
            <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-slate-100">
               {isEditing && (
                 <button onClick={handleEndClass} className="px-4 py-2 bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-xl font-bold text-sm flex items-center gap-2">
                   <Archive size={16} /> {t.btnEndClass}
                 </button>
               )}
               <div className="flex gap-2 ml-auto">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl font-bold text-sm">{t.btnCancel}</button>
                <button onClick={handleSubmit} className="px-4 py-2 bg-blue-500 text-white hover:bg-blue-600 rounded-xl font-bold text-sm">{t.btnSave}</button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* View Students Modal (2열 Grid 적용) */}
      {viewingClass && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          {/* 🚩 모달의 최대 너비를 증가시켜 2열을 수용 (max-w-xl 또는 2xl 고려) */}
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                    <h3 className="font-bold text-slate-700">{viewingClass.name}</h3>
                    <p className="text-xs text-slate-400">{t.classStudentsTitle}</p>
                </div>
                <button onClick={() => setViewingClass(null)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
                {getEnrolledStudents(viewingClass.id).length > 0 ? (
                    /* 🚩 2열 Grid 적용 (모바일 1열, PC 2열) */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {getEnrolledStudents(viewingClass.id).map(s => (
                            <div key={s.id} className="flex items-start p-3 bg-white rounded-xl border border-slate-100 hover:bg-slate-50">
                                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 shadow-sm mr-3 flex-shrink-0">
                                    {s.name[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    {/* 학생 이름과 나이, 상태 */}
                                    <div className="flex items-baseline gap-1">
                                        <p className="text-sm font-bold text-slate-700 truncate">{s.name}</p>
                                        <span className="text-xs text-slate-500 flex-shrink-0">({calculateAge(s.birthDate)}세)</span>
                                    </div>
                                    
                                    {/* 전화번호와 성별 */}
                                    <div className="flex items-center justify-between text-xs text-slate-400 mt-0.5">
                                        <span className="flex items-center gap-1 truncate"><Phone size={10} className="text-pink-300"/> {s.phone}</span>
                                        <span className={`text-[10px] font-bold px-1 py-0.5 rounded ${s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'} flex-shrink-0`}>
                                            {s.status === 'active' ? t.statusActive : t.statusPaused}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-400 mt-0.5 capitalize">{s.gender === 'male' ? t.genderMale : t.genderFemale}</span>

                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-400 text-sm">
                        <Users size={32} className="mx-auto mb-2 opacity-20" />
                        {t.noEnrolledStudents}
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button onClick={() => setViewingClass(null)} className="px-4 py-2 bg-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-300 transition-colors">
                    {t.btnClose}
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Attendance = ({ students, attendance, t, onUpdate, onKioskCheck }) => {
  const [mode, setMode] = useState('admin');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  const handleKioskInput = (num) => {
    if (pin.length < 5) setPin(prev => prev + num);
  };

  const handleKioskClear = () => setPin('');
  
  const handleKioskSubmit = async (type) => {
    const student = students.find(s => s.pin === pin);
    if (student) {
        onKioskCheck(student, type);
        setMessage({ type: 'success', text: type === 'in' ? `${student.name} ${t.msgWelcome}` : `${student.name} ${t.msgGoodbye}` });
        setPin('');
        setTimeout(() => setMessage(null), 3000);
    } else {
      setMessage({ type: 'error', text: 'Invalid PIN' });
      setTimeout(() => setMessage(null), 2000);
    }
  };

  const getStatus = (studentId) => {
    const record = attendance.find(a => a.studentId === studentId && a.date === selectedDate);
    return record ? record.status : 'none';
  };

  if (mode === 'kiosk') {
    return (
      <div className="flex flex-col h-full bg-slate-50 -m-4 md:-m-8 p-4 md:p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
            <LayoutDashboard size={20} /> {t.modeKiosk}
          </h2>
          <button onClick={() => setMode('admin')} className="text-sm text-slate-400 hover:text-slate-600 underline">
            {t.btnCancel}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-extrabold text-green-500 mb-2">JOYHOME</h1>
            <p className="text-slate-400">{t.kioskDesc}</p>
          </div>

          <div className="w-full bg-white p-6 rounded-3xl shadow-lg border border-slate-100">
            <div className="h-16 bg-slate-100 rounded-xl mb-6 flex items-center justify-center text-3xl font-mono tracking-widest text-slate-700 font-bold">
              {pin.split('').map(() => '•').join(' ')}
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button key={num} onClick={() => handleKioskInput(num)} className="h-16 rounded-xl bg-slate-50 hover:bg-slate-100 text-2xl font-bold text-slate-600 transition-colors">
                  {num}
                </button>
              ))}
              <button onClick={handleKioskClear} className="h-16 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 font-bold transition-colors">C</button>
              <button onClick={() => handleKioskInput(0)} className="h-16 rounded-xl bg-slate-50 hover:bg-slate-100 text-2xl font-bold text-slate-600 transition-colors">0</button>
              <button className="h-16 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 transition-colors"><ArrowRight /></button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => handleKioskSubmit('in')} className="h-14 rounded-xl bg-green-500 text-white font-bold text-lg hover:bg-green-600 shadow-lg shadow-green-200 transition-all">
                {t.btnIn}
              </button>
              <button onClick={() => handleKioskSubmit('out')} className="h-14 rounded-xl bg-slate-500 text-white font-bold text-lg hover:bg-slate-600 shadow-lg shadow-slate-200 transition-all">
                {t.btnOut}
              </button>
            </div>
          </div>

          {message && (
            <div className={`mt-6 px-6 py-3 rounded-xl font-bold shadow-lg animate-bounce ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message.text}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-700">{t.attendance}</h2>
        <button onClick={() => setMode('kiosk')} className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-purple-200 flex items-center gap-2">
          <Calculator size={18} /> {t.modeKiosk}
        </button>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <input 
            type="date" 
            className="bg-transparent font-bold text-slate-600 outline-none" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <span className="text-xs font-bold text-slate-400 uppercase">Daily Check</span>
        </div>
        <div className="divide-y divide-slate-50">
          {students.map(s => {
             const status = getStatus(s.id);
             return (
               <div key={s.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                 <div>
                   <p className="font-bold text-slate-700">{s.name}</p>
                   <p className="text-xs text-slate-400">PIN: {s.pin}</p>
                 </div>
                 <div className="flex gap-2">
                   {[
                     { id: 'present', label: t.btnIn, color: 'green' },
                     { id: 'late', label: 'Late', color: 'yellow' },
                     { id: 'absent', label: 'Absent', color: 'red' }
                   ].map(item => (
                     <button 
                       key={item.id} 
                       onClick={() => onUpdate(s.id, status === item.id ? 'none' : item.id, selectedDate)}
                       className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${
                         status === item.id 
                           ? `bg-${item.color}-50 text-${item.color}-600 border-${item.color}-100 ring-2 ring-${item.color}-100` 
                           : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                       }`}>
                       {status === item.id && <CheckCircle size={10} className="inline mr-1" />}
                       {item.label}
                     </button>
                   ))}
                 </div>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};

const Payments = ({ payments, students, t, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('unpaid');
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const filtered = payments.filter(p => p.status === activeTab);

  const handleOpenPay = (payment) => {
    setSelectedPayment(payment);
    setShowPayModal(true);
  };

  // 🚩 handlePay 함수를 수정하여 최종 결제 데이터를 받도록 변경
  const handlePay = (finalPaymentData) => {
    // finalPaymentData는 PaymentModal에서 계산된 amount, method, discount 포함
    onUpdate('payments', finalPaymentData);
    setShowPayModal(false);
    setSelectedPayment(null);
  };

  const getStudentName = (id) => students.find(s => s.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <h2 className="text-2xl font-bold text-slate-700">{t.payments}</h2>
      </div>

      <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl w-fit">
        {[
          { id: 'unpaid', label: t.tabUnpaid },
          { id: 'paid', label: t.tabPaid },
          { id: 'refund', label: t.tabRefund }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === tab.id ? 'bg-white text-pink-500 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map(payment => (
          <div key={payment.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${payment.status === 'paid' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                {payment.status === 'paid' ? <CheckCircle size={24} /> : <XCircle size={24} />}
              </div>
              <div>
                <p className="font-bold text-slate-700 text-lg">{payment.className}</p>
                <p className="text-sm text-slate-400">{getStudentName(payment.studentId)} • {payment.month}</p>
                {/* 결제 완료 시 할인 정보 표시 */}
                {payment.status === 'paid' && payment.discount !== 'none' && (
                    <span className="text-xs font-bold text-pink-500 mt-1 block">
                        ({t.labelDiscount}: {t[`discount${payment.discount.charAt(0).toUpperCase() + payment.discount.slice(1)}`] || payment.discount})
                    </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
              <div className="text-right">
                <p className="text-xl font-mono font-bold text-slate-700">{payment.amount.toLocaleString()} {t.unitCurrency}</p>
                {payment.status === 'paid' && <p className="text-xs text-slate-400 mt-0.5">({payment.paidDate || 'N/A'})</p>}
              </div>
              {payment.status === 'unpaid' && (
                <button 
                  onClick={() => handleOpenPay(payment)}
                  className="bg-pink-400 hover:bg-pink-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-sm shadow-pink-200 transition-colors"
                >
                  {t.btnPay}
                </button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-10 text-slate-400">{t.noResults}</div>}
      </div>

      {/* 🚩 PaymentModal 컴포넌트 렌더링으로 대체 */}
      {showPayModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <PaymentModal 
             selectedPayment={selectedPayment}
             t={t}
             onClose={() => setShowPayModal(false)}
             onPay={handlePay}
          />
        </div>
      )}
    </div>
  );
};

const Counseling = ({ counseling, students, t, onAdd }) => {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id);
  const [showModal, setShowModal] = useState(false);
  const [newLog, setNewLog] = useState({
    date: new Date().toISOString().slice(0, 10),
    counselor: 'Admin', // Default or current user
    target: 'parent',
    method: 'phone',
    type: 'academic',
    content: '',
    nextAction: ''
  });

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const logs = counseling.filter(c => c.studentId === selectedStudentId);

  useEffect(() => {
    if (!selectedStudent && students.length > 0) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudent]);

  const handleAddClick = () => {
    setNewLog({
      date: new Date().toISOString().slice(0, 10),
      counselor: 'Admin',
      target: 'parent',
      method: 'phone',
      type: 'academic',
      content: '',
      nextAction: ''
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!newLog.content) return;
    onAdd({
      studentId: selectedStudentId,
      ...newLog
    });
    setShowModal(false);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
      <div className="md:w-1/3 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col">
        <div className="p-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-700">{t.students}</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {students.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedStudentId(s.id)}
              className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-colors ${
                selectedStudentId === s.id ? 'bg-pink-50 border border-pink-100' : 'hover:bg-slate-50'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
                {s.name[0]}
              </div>
              <div className="min-w-0">
                <p className={`text-sm font-bold ${selectedStudentId === s.id ? 'text-pink-600' : 'text-slate-700'}`}>{s.name}</p>
                <p className="text-xs text-slate-400 truncate">{s.grade}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="md:w-2/3 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-700">{selectedStudent?.name} - {t.timelineTitle}</h2>
          <button 
            onClick={handleAddClick}
            className="bg-green-400 hover:bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2"
          >
            <Plus size={18} /> {t.newCounselBtn}
          </button>
        </div>

        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 overflow-y-auto">
          <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-100">
            {logs.map(log => (
              <div key={log.id} className="relative pl-10">
                <div className="absolute left-2 top-0 w-4 h-4 rounded-full bg-white border-4 border-pink-300 transform -translate-x-1/2"></div>
                <div className="mb-1 flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-400">{log.date}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-50 text-purple-500 border border-purple-100">
                    {t[`type${log.type.charAt(0).toUpperCase() + log.type.slice(1)}`] || log.type}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-500">
                    {t[`method${log.method.charAt(0).toUpperCase() + log.method.slice(1)}`] || log.method}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{log.content}</p>
                  {log.nextAction && (
                    <div className="mt-3 pt-2 border-t border-slate-200">
                       <p className="text-xs text-slate-500 font-bold flex items-center gap-1">
                         <ArrowRight size={12} className="text-red-400"/> {t.labelNextAction}: <span className="font-normal">{log.nextAction}</span>
                       </p>
                    </div>
                  )}
                  <p className="text-xs text-slate-400 mt-2 text-right font-medium">- by {log.counselor}</p>
                </div>
              </div>
            ))}
            {logs.length === 0 && <p className="text-center text-slate-400 mt-10">{t.noResults}</p>}
          </div>
        </div>
      </div>

      {/* Counseling Write Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
               <MessageSquare size={20} className="text-green-500"/> {t.modalCounselTitle}
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelCounselDate}</label>
                   <input type="date" className="input-field" value={newLog.date} onChange={e => setNewLog({...newLog, date: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelCounselor}</label>
                   <input type="text" className="input-field" value={newLog.counselor} onChange={e => setNewLog({...newLog, counselor: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelTarget}</label>
                    <select className="input-field" value={newLog.target} onChange={e => setNewLog({...newLog, target: e.target.value})}>
                        <option value="student">{t.targetStudent}</option>
                        <option value="parent">{t.targetParent}</option>
                        <option value="both">{t.targetBoth}</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelCounselMethod}</label>
                    <select className="input-field" value={newLog.method} onChange={e => setNewLog({...newLog, method: e.target.value})}>
                        <option value="phone">{t.methodPhone}</option>
                        <option value="visit">{t.methodVisit}</option>
                        <option value="message">{t.methodMessage}</option>
                        <option value="online">{t.methodOnline}</option>
                    </select>
                 </div>
              </div>

              <div>
                  <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelType}</label>
                  <select className="input-field" value={newLog.type} onChange={e => setNewLog({...newLog, type: e.target.value})}>
                      <option value="academic">{t.typeAcademic}</option>
                      <option value="attitude">{t.typeAttitude}</option>
                      <option value="relationship">{t.typeRelationship}</option>
                      <option value="career">{t.typeCareer}</option>
                      <option value="attendance">{t.typeAttendance}</option>
                      <option value="payment">{t.typePayment}</option>
                  </select>
              </div>

              <div>
                  <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelContent}</label>
                  <textarea 
                    className="input-field h-32 resize-none" 
                    placeholder="상담 내용을 상세히 기록하세요..."
                    value={newLog.content}
                    onChange={e => setNewLog({...newLog, content: e.target.value})}
                  ></textarea>
              </div>

              <div>
                  <label className="text-xs font-bold text-slate-500 mb-1 block">{t.labelNextAction}</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="다음 상담 계획 또는 조치 사항"
                    value={newLog.nextAction}
                    onChange={e => setNewLog({...newLog, nextAction: e.target.value})}
                  />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6 border-t border-slate-100 pt-4">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl font-bold text-sm">{t.btnCancel}</button>
              <button onClick={handleSubmit} className="px-4 py-2 bg-green-500 text-white hover:bg-green-600 rounded-xl font-bold text-sm shadow-md">{t.btnSave}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [lang, setLang] = useState('ko');
  const t = TRANSLATIONS[lang];

  const getLocale = (language) => {
    switch (language) {
      case 'en': return 'en-US';
      case 'vi': return 'vi-VN';
      default: return 'ko-KR';
    }
  };

  const todayDate = new Date().toLocaleDateString(getLocale(lang), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  // State
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [counseling, setCounseling] = useState([]);
  const [todos, setTodos] = useState([]);


  // App.jsx (const [todos, setTodos] = useState([]); 바로 다음에 삽입)



  // 🚩 전체 데이터 초기화 및 데모 데이터 복원 핸들러
  const handleResetData = async () => {
      const collections = ['students', 'teachers', 'classes', 'payments', 'attendance', 'counseling', 'todos'];
      
      // 1. 모든 데이터 삭제
      if (!isDemo && db) {
          try {
              for (const coll of collections) {
                  const q = query(getCollection(coll));
                  const snapshot = await getDocs(q); 
                  const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
                  await Promise.all(deletePromises);
              }
          } catch (e) {
              console.error("Error deleting data:", e);
              alert(`데이터 삭제 중 오류 발생: ${e.message}. Firestore Rules를 확인하세요.`);
              return;
          }
      }

      // 2. 초기 데모 데이터 재삽입
      const populateData = async (collName, initialData) => {
          for (const d of initialData) {
              const { id, ...rest } = d;
              if (!isDemo) {
                   await addDoc(getCollection(collName), rest);
              }
          }
      };
      
      // 상태 재설정 및 Firestore 복원 시작
      if (isDemo) {
        startDemo(); 
      } else {
        // Firestore에 데이터 삽입
        await populateData('students', INITIAL_STUDENTS);
        await populateData('teachers', INITIAL_TEACHERS);
        await populateData('classes', INITIAL_CLASSES);
        await populateData('payments', INITIAL_PAYMENTS);
        await populateData('attendance', INITIAL_ATTENDANCE);
        await populateData('counseling', INITIAL_COUNSELING);
        await populateData('todos', INITIAL_TODOS);
      }
      
      window.location.reload(); 
  };

  
  // 🚩 자동 결석 처리 로직
  const runAutoAbsenceCheck = async () => {
    const yesterday = new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().slice(0, 10);
    const yesterdayDayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const yesterdayDay = yesterdayDayMap[new Date(yesterday).getDay()];
    
    const studentsToCheck = students.filter(s => 
        s.status === 'active' && 
        classes.some(c => c.status === 'active' && c.days && c.days.includes(yesterdayDay) && s.classIds?.includes(c.id))
    );

    for (const student of studentsToCheck) {
        const hasRecord = attendance.some(a => a.studentId === student.id && a.date === yesterday);
        
        if (!hasRecord) {
            const absentRecord = { 
                studentId: student.id, 
                date: yesterday, 
                status: 'absent', 
                time: '00:00 (Auto)', 
                note: 'Auto Absent Processed' 
            };
            
            if(isDemo) {
                setAttendance(prev => [...prev, { ...absentRecord, id: Date.now().toString() + student.id }]);
            } else {
                await addDoc(getCollection('attendance'), absentRecord);
            }
        }
    }
  };
    
  
// -------------------------------------------------------------
// 3. [기존 코드] useEffect 시작 부분: 이 함수들 정의 바로 뒤에 위치해야 합니다.
// -------------------------------------------------------------

  
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          // No auto login
        }
      } catch (e) { console.error("Auth Error", e); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const startDemo = () => {
    setIsDemo(true);
    setStudents(INITIAL_STUDENTS);
    setClasses(INITIAL_CLASSES);
    setPayments(INITIAL_PAYMENTS);
    setAttendance(INITIAL_ATTENDANCE);
    setCounseling(INITIAL_COUNSELING);
    setTeachers(INITIAL_TEACHERS);
    setTodos(INITIAL_TODOS);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Optional: Add logic to redirect or clear state if needed
      window.location.reload(); 
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  useEffect(() => {
    if (!user || !db || isDemo) return;

    const unsubStudents = onSnapshot(getCollection('students'), (s) => {
      const data = s.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setStudents(data);
      if (data.length === 0) INITIAL_STUDENTS.forEach(async (d) => { const { id, ...rest } = d; await addDoc(getCollection('students'), rest); });
    });
    const unsubClasses = onSnapshot(getCollection('classes'), (s) => {
       const data = s.docs.map(doc => ({ ...doc.data(), id: doc.id }));
       setClasses(data);
       if (data.length === 0) INITIAL_CLASSES.forEach(async (d) => { const { id, ...rest } = d; await addDoc(getCollection('classes'), rest); });
    });
    const unsubTeachers = onSnapshot(getCollection('teachers'), (s) => {
       const data = s.docs.map(doc => ({ ...doc.data(), id: doc.id }));
       setTeachers(data);
       if (data.length === 0) INITIAL_TEACHERS.forEach(async (d) => { const { id, ...rest } = d; await addDoc(getCollection('teachers'), rest); });
    });
    const unsubTodos = onSnapshot(getCollection('todos'), (s) => {
       const data = s.docs.map(doc => ({ ...doc.data(), id: doc.id }));
       setTodos(data);
       if (data.length === 0) INITIAL_TODOS.forEach(async (d) => { const { id, ...rest } = d; await addDoc(getCollection('todos'), rest); });
    });
    
    // Simple fetchers for others
    const unsubPayments = onSnapshot(getCollection('payments'), (s) => setPayments(s.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
    const unsubAttendance = onSnapshot(getCollection('attendance'), (s) => setAttendance(s.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
    const unsubCounseling = onSnapshot(getCollection('counseling'), (s) => setCounseling(s.docs.map(doc => ({ ...doc.data(), id: doc.id }))));

    return () => { unsubStudents(); unsubClasses(); unsubTeachers(); unsubTodos(); unsubPayments(); unsubAttendance(); unsubCounseling(); };
  }, [user, isDemo]);

  // --- Handlers (CRUD wrappers) ---
  const handleAdd = async (coll, data) => {
    if(isDemo) {
      const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos, counseling: setCounseling }[coll];
      setter(prev => [...prev, { ...data, id: Date.now().toString() }]);
    } else {
      await addDoc(getCollection(coll), data);
    }
  };

  const handleUpdate = async (coll, data) => {
    if(isDemo) {
      const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos, payments: setPayments }[coll];
      setter(prev => prev.map(item => item.id === data.id ? data : item));
    } else {
      const { id, ...rest } = data;
      await updateDoc(doc(getCollection(coll), id), rest);
    }
  };

  const handleDelete = async (coll, id) => {
    if(isDemo) {
      const setter = { students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos }[coll];
      setter(prev => prev.filter(item => item.id !== id));
    } else {
      await deleteDoc(doc(getCollection(coll), id));
    }
  };


  // --- Helper for accurate billing calculation ---
const getClassesInMonth = (monthYear, days) => {
    // monthYear 예: '2025-12'
    if (!days || days.length === 0) return 0;
    
    const [year, month] = monthYear.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    const dayMap = { 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6, 'Sun': 0 };
    
    let totalSessions = 0;

    while (date.getMonth() === month - 1) {
        const currentDayIndex = date.getDay(); // 0 (Sun) to 6 (Sat)
        
        // 해당 날짜의 요일 이름 찾기
        const currentDayName = Object.keys(dayMap).find(key => dayMap[key] === currentDayIndex);

        if (days.includes(currentDayName)) {
            totalSessions++;
        }
        // 다음 날짜로 이동
        date.setDate(date.getDate() + 1);
    }
    return totalSessions;
};




// 🚩 월별 청구서 자동 생성 로직
// App.jsx (기존 runMonthlyBilling 함수 교체)

  // 🚩 월별 청구서 자동 생성 로직 (수정됨: 실제 수업 횟수 기반 청구액 계산)
  const runMonthlyBilling = async () => {
    const today = new Date();
    // 청구월 (예: '2025-12')
    const currentMonthYear = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0');

    // 1. 이번 달 청구서가 이미 생성되었는지 확인
    const alreadyBilled = payments.some(p => p.month === currentMonthYear);
    if (alreadyBilled) return;
    
    // 15일 이후라면 청구서 생성을 건너뜁니다. (월 초에만 실행되도록 제한)
    if (today.getDate() > 15) return; 

    const activeStudents = students.filter(s => s.status === 'active');
    let billsToCreate = [];

    // 2. 각 활성 학생별로 청구액 계산
    for (const student of activeStudents) {
        let totalFee = 0;
        let classSummaries = [];
        
        const studentClasses = classes.filter(c => c.status === 'active' && student.classIds && student.classIds.includes(c.id));
        
        for (const cls of studentClasses) {
            if (cls.feePerSession > 0) {
                // 2.1. 해당 월의 실제 수업 횟수 계산
                const monthlySessions = getClassesInMonth(currentMonthYear, cls.days);
                
                // 2.2. 수업료 계산: 세션당 금액 * 월별 횟수
                const classFee = cls.feePerSession * monthlySessions;
                
                totalFee += classFee;
                
                classSummaries.push(
                    `${cls.name} (${monthlySessions}${t.unitCount} x ${cls.feePerSession.toLocaleString()}${t.unitCurrency})`
                );
            }
        }

        if (totalFee > 0) {
            billsToCreate.push({
                studentId: student.id,
                amount: totalFee,
                date: new Date().toISOString().slice(0, 10),
                status: 'unpaid',
                month: currentMonthYear,
                className: classSummaries.join(' / ') // 청구 내역 상세 정보
            });
        }
    }

    // 3. Firestore/Demo에 청구서 생성
    for (const bill of billsToCreate) {
        if(isDemo) {
            setPayments(prev => [...prev, { ...bill, id: Date.now().toString() + bill.studentId }]);
        } else {
            // console.log("Creating Bill for:", bill.studentId, bill.month, bill.amount);
            await addDoc(getCollection('payments'), bill);
        }
    }
  };

  // Specific Handlers
  const handleAddTodo = (todo) => handleAdd('todos', { ...todo, done: false, date: new Date().toISOString().slice(0, 10) });
  const handleToggleTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    if(todo) handleUpdate('todos', { ...todo, done: !todo.done });
  };
  
  // -- Kiosk Logic (Attendance) --
  const handleKioskCheck = async (student, type) => {
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    const record = { studentId: student.id, date: today, status: type === 'in' ? 'present' : 'out', time: now, type };
    if(isDemo) setAttendance(prev => [...prev, { ...record, id: Date.now().toString() }]);
    else await addDoc(getCollection('attendance'), record);
  };

  const handleUpdateAttendance = async (studentId, status, date) => {
    const existing = attendance.find(a => a.studentId === studentId && a.date === date);
    if(isDemo) {
        if(existing) {
            if(status === 'none') setAttendance(prev => prev.filter(a => a.id !== existing.id));
            else setAttendance(prev => prev.map(a => a.id === existing.id ? {...a, status} : a));
        } else if (status !== 'none') {
            setAttendance(prev => [...prev, { id: Date.now().toString(), studentId, date, status, time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) }]);
        }
    } else {
        if(existing) {
            if(status === 'none') await deleteDoc(doc(getCollection('attendance'), existing.id));
            else await updateDoc(doc(getCollection('attendance'), existing.id), { status });
        } else if (status !== 'none') {
            await addDoc(getCollection('attendance'), { studentId, date, status, time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) });
        }
    }
  };

  // App.jsx (App 컴포넌트 내부의 renderContent 함수)

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard students={students} attendance={attendance} payments={payments} classes={classes} todos={todos} onAddTodo={handleAddTodo} onToggleTodo={handleToggleTodo} onDeleteTodo={(id) => handleDelete('todos', id)} t={t} />;
      
      // 🚩 StudentManagement에 추가 데이터 전달
      case 'students': return <StudentManagement 
        students={students} 
        classes={classes} 
        attendance={attendance} // 추가: 출결 데이터
        payments={payments}     // 추가: 수납 데이터
        counseling={counseling} // 추가: 상담 데이터
        t={t} 
        onAdd={(d) => handleAdd('students', d)} 
        onUpdate={(d) => handleUpdate('students', d)} 
        onDelete={(id) => handleDelete('students', id)} 
      />;
      
      case 'teachers': return <TeacherManagement teachers={teachers} classes={classes} t={t} onAdd={(d) => handleAdd('teachers', d)} onUpdate={(d) => handleUpdate('teachers', d)} onDelete={(id) => handleDelete('teachers', id)} />;
      case 'classes': return <ClassManagement classes={classes} teachers={teachers} students={students} t={t} onAdd={(d) => handleAdd('classes', d)} onUpdate={(d) => handleUpdate('classes', d)} onDelete={(id) => handleDelete('classes', id)} />;
      case 'attendance': return <Attendance students={students} attendance={attendance} t={t} onUpdate={handleUpdateAttendance} onKioskCheck={handleKioskCheck} />;
      case 'payments': return <Payments payments={payments} students={students} t={t} onUpdate={(d) => handleUpdate('payments', d)} />;
      case 'counseling': return <Counseling counseling={counseling} students={students} t={t} onAdd={(d) => handleAdd('counseling', d)} />;
      default: return <Dashboard students={students} attendance={attendance} payments={payments} classes={classes} todos={todos} t={t} />;
    }
  };


  // App.jsx 내부에 추가

const PaymentModal = ({ selectedPayment, t, onClose, onPay }) => {
    const [discountType, setDiscountType] = useState('none');
    const [paymentMethod, setPaymentMethod] = useState('card');
    
    // 할인율 계산 함수
    const getDiscountRate = (type) => {
        if (type === 'sibling') return 0.10; // 형제 할인 10%
        if (type === 'merit') return 0.20;   // 장학 할인 20%
        return 0;
    };

    const discountRate = getDiscountRate(discountType);
    const originalAmount = selectedPayment.amount;
    const discountAmount = Math.round(originalAmount * discountRate);
    const finalAmount = originalAmount - discountAmount;

    return (
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-bold text-slate-700 mb-6">{t.modalPayTitle}</h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{t.labelFee}</span>
                <span className="font-bold text-slate-700">{originalAmount.toLocaleString()} {t.unitCurrency}</span>
              </div>
              
              {/* 할인 선택 필드 */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">{t.labelDiscount}</label>
                <select 
                    className="input-field" 
                    value={discountType} 
                    onChange={e => setDiscountType(e.target.value)}
                >
                    <option value="none">{t.discountNone}</option>
                    <option value="sibling">{t.discountSibling}</option>
                    <option value="merit">{t.discountMerit}</option>
                </select>
                <p className="text-xs text-slate-400 mt-1 text-pink-500">
                    {discountRate > 0 ? `할인액: ${discountAmount.toLocaleString()} ${t.unitCurrency}` : '할인 미적용'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">{t.labelPaymentMethod}</label>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 border rounded-lg text-sm font-bold transition-all ${paymentMethod === 'card' ? 'border-pink-200 bg-pink-50 text-pink-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >{t.methodCard}</button>
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`py-2 border rounded-lg text-sm font-bold transition-all ${paymentMethod === 'cash' ? 'border-pink-200 bg-pink-50 text-pink-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >{t.methodCash}</button>
                  <button
                    onClick={() => setPaymentMethod('transfer')}
                    className={`py-2 border rounded-lg text-sm font-bold transition-all ${paymentMethod === 'transfer' ? 'border-pink-200 bg-pink-50 text-pink-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >{t.methodTransfer}</button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="font-bold text-slate-700">{t.labelFinalAmount}</span>
                <span className="text-2xl font-extrabold text-pink-500">{finalAmount.toLocaleString()} {t.unitCurrency}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl">{t.btnCancel}</button>
              {/* 결제 시 최종 데이터 객체를 onPay 함수로 전달 */}
              <button 
                onClick={() => onPay({ 
                    ...selectedPayment, 
                    status: 'paid', 
                    amount: finalAmount, 
                    method: paymentMethod, 
                    discount: discountType,
                    paidDate: new Date().toISOString().slice(0, 10)
                })} 
                className="flex-1 py-3 bg-pink-500 text-white font-bold rounded-xl hover:bg-pink-600 shadow-lg shadow-pink-200">
                {t.btnPay}
              </button>
            </div>
        </div>
    );
};


  return (
    <div className="flex h-screen bg-white font-sans text-slate-600">
      <style>{`
        .input-field {
          width: 100%;
          padding: 0.5rem 1rem;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          outline: none;
          font-size: 0.875rem;
          color: #475569;
          transition: border-color 0.2s;
        }
        .input-field:focus {
          border-color: #f9a8d4;
          box-shadow: 0 0 0 2px #fbcfe8;
        }
      `}</style>
      
      {/* Show Login Screen if not authenticated (and DB is connected) */}
      {!user && !isDemo && db ? (
        <Login t={t} />
      ) : (
        <>
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} t={t} onLogout={handleLogout} />

          <div className="flex-1 flex flex-col overflow-hidden">
            <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 flex-shrink-0">
              <div className="flex items-center">
                <button onClick={() => setSidebarOpen(true)} className="md:hidden mr-3 text-slate-400 hover:text-slate-600">
                  <Menu size={24} />
                </button>
                <div className="hidden md:flex items-center text-slate-400 text-sm">
                  <span className="mr-2">{t.subtitle}</span> <ChevronRight size={14} /> <span className="ml-2 capitalize text-slate-600 font-bold">{t[activeTab] || activeTab}</span>
                </div>
                {/* Mobile Logo */}
                <div className="md:hidden flex flex-col">
                  <span className="text-lg font-extrabold leading-none text-green-500">JOYHOME</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 md:gap-4">
                <div className="flex items-center bg-white border border-slate-100 rounded-xl px-2 py-1 md:px-3 md:py-1.5 text-[10px] md:text-xs font-bold text-slate-500 shadow-sm">
                    <CalendarCheck size={14} className="mr-1 md:mr-2 text-pink-400" />
                    <span className="hidden md:inline">{todayDate}</span>
                    <span className="md:hidden">
                      {new Date().toLocaleDateString(getLocale(lang), { month: 'numeric', day: 'numeric', weekday: 'short' })}
                    </span>
                </div>

                {isDemo && (
                  <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded hidden md:block">
                    {t.demoModeAlert}
                  </span>
                )}
                <div className="flex items-center bg-slate-50 rounded-xl p-1">
                  <Globe size={16} className="text-slate-400 ml-1 md:ml-2 mr-1" />
                  {['ko', 'en', 'vi'].map((l) => (
                    <button
                      key={l}
                      onClick={() => setLang(l)}
                      className={`px-2 md:px-3 py-1 text-[10px] md:text-xs font-bold rounded-lg transition-all uppercase ${
                        lang === l ? 'bg-white text-pink-400 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                
                <button onClick={() => setSettingsOpen(true)} className="p-2 text-slate-400 hover:text-pink-300 transition-colors relative hidden md:block">
                  <SettingsIcon size={20} />
                </button>
                
                <div className="w-9 h-9 rounded-full bg-pink-50 border border-pink-100 overflow-hidden flex items-center justify-center">
                  <User size={18} className="text-pink-300" />
                </div>
              </div>
            </header>

            <main className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50/50">
              <div className="max-w-6xl mx-auto pb-10 min-h-full">
                {(!db && !isDemo) ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full">
                      <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Database size={32} className="text-purple-400" />
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-700 mb-2">{t.dbRequiredTitle}</h3>
                      <p className="text-slate-400 mb-8">{t.dbRequiredDesc}</p>
                      
                      <div className="space-y-3">
                        <button onClick={startDemo} className="w-full bg-green-500 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-600 transition-all flex items-center justify-center gap-2">
                          <PlayCircle size={20} /> {t.btnDemoMode}
                        </button>
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-slate-100"></div>
                            <span className="flex-shrink-0 mx-4 text-slate-300 text-xs font-bold uppercase">OR</span>
                            <div className="flex-grow border-t border-slate-100"></div>
                        </div>
                        <button onClick={() => setSettingsOpen(true)} className="w-full bg-white border border-slate-200 text-slate-600 py-3.5 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                          <SettingsIcon size={20} /> 설정 입력하기 (DB 연결)
                        </button>
                      </div>
                    </div>
                  </div>
                ) : renderContent()}
              </div>
            </main>
          </div>
        </>
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} t={t} onStartDemo={startDemo} />}
    </div>
  );
}