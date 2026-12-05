import React, { useState, useEffect, useRef } from 'react';
import {
  Menu, ChevronRight, Settings as SettingsIcon, User, Globe,
  Database, PlayCircle
} from 'lucide-react';
import {
  onAuthStateChanged, signInWithCustomToken, signOut
} from 'firebase/auth';
import {
  collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, getDocs, where, setDoc
} from 'firebase/firestore';

import { auth, db, getCollection } from '../lib/firebase';
import { resolveSchedule } from '../utils/timetable';
import { TRANSLATIONS } from '../data/translations';
import {
  INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_CLASSES, INITIAL_PAYMENTS,
  INITIAL_ATTENDANCE, INITIAL_TODOS, INITIAL_COUNSELING
} from '../data/initialData';

import Sidebar from '../components/Sidebar';
import SettingsModal from '../components/modals/SettingsModal';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Students from '../pages/Students';
import Teachers from '../pages/Teachers';
import Classes from '../pages/Classes';
import Summer from '../pages/Summer';
import Attendance from '../pages/Attendance';
import Payments from '../pages/Payments';
import Counseling from '../pages/Counseling';
import TodayClasses from '../pages/TodayClasses';
import SiteContent from '../pages/SiteContent';
import ManageNotices from '../pages/ManageNotices';
import ManageHomework from '../pages/ManageHomework';
import ManageGallery from '../pages/ManageGallery';
import ManageMessages from '../pages/ManageMessages';
import ExamGenerator from '../pages/ExamGenerator';
import Documents from '../pages/Documents';

// attendance / payments 를 실시간 구독할 범위(개월). 이보다 오래된 기록은
// 관리자 화면에 올라오지 않는다. 늘리면 읽기 비용도 함께 늘어난다.
const HISTORY_MONTHS = 12;

const getHistoryCutoffDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - HISTORY_MONTHS);
  return d.toISOString().slice(0, 10);
};

// 공개 사이트가 읽는 publicSchedule 미러용 정제 함수.
// '홈페이지 공개' 체크되고 종료되지 않은 수업만, 이름·월·시간만 남긴다.
// (수강료·강사·학생 등 민감/내부 정보는 절대 포함하지 않음)
const projectPublicClasses = (list) => (list || [])
  .filter((c) => c.isPublic && c.status !== 'ended')
  .map((c) => ({
    id: c.id,
    name: c.name || '',
    yearMonth: c.yearMonth || '',
    schedule: resolveSchedule(c),
  }));

export default function AdminApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang];

  const getLocale = (language) => {
    switch (language) {
      case 'en': return 'en-US';
      case 'vi': return 'vi-VN';
      default: return 'ko-KR';
    }
  };

  const todayDate = new Date().toLocaleDateString(getLocale(lang), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [summerClasses, setSummerClasses] = useState([]);
  const [summerConfig, setSummerConfig] = useState(null);
  const [counseling, setCounseling] = useState([]);
  const [todos, setTodos] = useState([]);
  const [siteContent, setSiteContent] = useState(null);
  const [notices, setNotices] = useState([]);
  const [homework, setHomework] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [messages, setMessages] = useState([]);
  const [classLogs, setClassLogs] = useState([]);   // 수업일지(Sổ đầu bài) 강사 의견·휴강 표시
  const [docSettings, setDocSettings] = useState(null); // 운영서류 표지·서명란 정보
  const [loadErrors, setLoadErrors] = useState({});

  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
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
      // 로그아웃 후에는 /admin 로그인 화면에 머무르지 않고 공개 홈(/)으로 나간다.
      window.location.href = '/';
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  useEffect(() => {
    // 로그인 전에는 구독하지 않는다. (규칙에 막혀 조용히 실패하고,
    //  로그인 직후 전체 리스너가 한 번 더 재구독되던 낭비를 없앤다)
    if (isDemo || !db || !user) return;

    const mapDocs = (snapshot) => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

    const cutoffDate = getHistoryCutoffDate();      // 'YYYY-MM-DD'
    const cutoffMonth = cutoffDate.slice(0, 7);     // 'YYYY-MM'

    const noteError = (name) => (err) => {
      console.error(`[Firestore] ${name} subscription failed:`, err.code);
      setLoadErrors(prev => ({ ...prev, [name]: err.code }));
    };

    const clearError = (name) => setLoadErrors(prev => {
      if (!(name in prev)) return prev;
      const { [name]: _resolved, ...rest } = prev;
      return rest;
    });

    const sub = (name, ref, setter) => onSnapshot(
      ref,
      (s) => { clearError(name); setter(mapDocs(s)); },
      noteError(name)
    );

    const unsubs = [
      sub('students', getCollection('students'), setStudents),
      sub('classes', getCollection('classes'), setClasses),
      sub('summerClasses', getCollection('summerClasses'), setSummerClasses),
      sub('teachers', getCollection('teachers'), setTeachers),
      sub('todos', getCollection('todos'), setTodos),
      sub('counseling', getCollection('counseling'), setCounseling),
      sub('notices', getCollection('notices'), setNotices),
      sub('homework', getCollection('homework'), setHomework),
      sub('gallery', getCollection('gallery'), setGallery),
      sub('contactRequests', getCollection('contactRequests'), setMessages),
      sub('classLogs', query(getCollection('classLogs'), where('date', '>=', cutoffDate)), setClassLogs),

      // 계속 쌓이는 두 컬렉션만 최근 구간으로 자른다. 전체 구독은 읽기 비용이
      // 문서 수에 비례해 무한히 커진다.
      sub('payments', query(getCollection('payments'), where('month', '>=', cutoffMonth)), setPayments),
      sub('attendance', query(getCollection('attendance'), where('date', '>=', cutoffDate)), setAttendance),

      onSnapshot(
        doc(getCollection('siteContent'), 'main'),
        (snap) => { clearError('siteContent'); setSiteContent(snap.exists() ? snap.data() : {}); },
        noteError('siteContent')
      ),

      onSnapshot(
        doc(getCollection('docSettings'), 'main'),
        (snap) => { clearError('docSettings'); setDocSettings(snap.exists() ? snap.data() : null); },
        noteError('docSettings')
      ),

      onSnapshot(
        doc(getCollection('summerConfig'), 'main'),
        (snap) => { clearError('summerConfig'); setSummerConfig(snap.exists() ? snap.data() : null); },
        noteError('summerConfig')
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, [user, isDemo]);

  // 공개 수업일정 미러: classes 가 바뀔 때마다 정제본을 publicSchedule/main 에 기록.
  // 여름방학 시간표는 공개하지 않는다(관리자 전용). 과거에 기록됐을 수 있는 summer
  // 데이터도 함께 비워, 공개 문서에는 정규 수업만 남긴다.
  const lastPublicRef = useRef(null);
  useEffect(() => {
    if (isDemo || !db || !user) return;

    const regular = projectPublicClasses(classes);
    const payload = { regular, summer: [], summerPeriod: null, summerPublished: false };
    const serialized = JSON.stringify(payload);
    if (serialized === lastPublicRef.current) return;
    lastPublicRef.current = serialized;

    const ref = doc(getCollection('publicSchedule'), 'main');
    setDoc(ref, payload, { merge: true })
      .catch((e) => console.error('[publicSchedule] write failed:', e.code || e.message));
  }, [classes, user, isDemo]);

  const handleSaveSiteContent = async (data) => {
    if (isDemo) {
      setSiteContent(data);
      return;
    }
    const ref = doc(getCollection('siteContent'), 'main');
    await setDoc(ref, data, { merge: true });
  };

  const handleSaveSummerConfig = async (data) => {
    if (isDemo) {
      setSummerConfig(data);
      return;
    }
    const ref = doc(getCollection('summerConfig'), 'main');
    await setDoc(ref, data, { merge: true });
  };

  // 운영서류: 수업일지 한 칸(반+날짜) 저장. 문서 id = `${classId}_${date}` 로 고정해 중복을 막는다.
  const handleSaveClassLog = async (id, data) => {
    if (isDemo) {
      setClassLogs(prev => {
        const existing = prev.find(l => l.id === id);
        return existing ? prev.map(l => l.id === id ? { ...l, ...data } : l) : [...prev, { ...data, id }];
      });
      return;
    }
    await setDoc(doc(getCollection('classLogs'), id), { ...data, updatedAt: Date.now() }, { merge: true });
  };

  const handleSaveDocSettings = async (data) => {
    if (isDemo) {
      setDocSettings(data);
      return;
    }
    await setDoc(doc(getCollection('docSettings'), 'main'), data, { merge: true });
  };

  const handleAdd = async (coll, data) => {
    if (isDemo) {
      const setterMap = {
        students: setStudents, teachers: setTeachers, classes: setClasses,
        summerClasses: setSummerClasses,
        todos: setTodos, counseling: setCounseling,
        notices: setNotices, homework: setHomework, gallery: setGallery,
        contactRequests: setMessages,
      };
      if (setterMap[coll]) {
        const newItem = { ...data, id: Date.now().toString() };
        setterMap[coll](prev => [...prev, newItem]);
        return newItem;
      }
    } else {
      const docRef = await addDoc(getCollection(coll), data);
      return docRef;
    }
  };

  const handleUpdate = async (coll, data) => {
    if (isDemo) {
      const setterMap = {
        students: setStudents, teachers: setTeachers, classes: setClasses,
        summerClasses: setSummerClasses,
        todos: setTodos, payments: setPayments,
        notices: setNotices, homework: setHomework, gallery: setGallery,
        contactRequests: setMessages,
      };
      if (setterMap[coll]) {
        setterMap[coll](prev => prev.map(item => item.id === data.id ? data : item));
      }
    } else {
      const { id, ...rest } = data;
      await updateDoc(doc(getCollection(coll), id), rest);
    }
  };

  const handleDelete = async (coll, id) => {
    if (isDemo) {
      const setterMap = {
        students: setStudents, teachers: setTeachers, classes: setClasses, todos: setTodos,
        summerClasses: setSummerClasses,
        notices: setNotices, homework: setHomework, gallery: setGallery,
        contactRequests: setMessages,
      };
      if (setterMap[coll]) {
        setterMap[coll](prev => prev.filter(item => item.id !== id));
      }
    } else {
      await deleteDoc(doc(getCollection(coll), id));
    }
  };

  const handleUpdateAttendance = async (studentId, status, date) => {
    const existing = attendance.find(a => a.studentId === studentId && a.date === date);
    if (isDemo) {
      if (existing) {
        if (status === 'none') setAttendance(prev => prev.filter(a => a.id !== existing.id));
        else setAttendance(prev => prev.map(a => a.id === existing.id ? { ...a, status } : a));
      } else if (status !== 'none') {
        setAttendance(prev => [...prev, { id: Date.now().toString(), studentId, date, status, time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) }]);
      }
    } else {
      if (existing) {
        if (status === 'none') await deleteDoc(doc(getCollection('attendance'), existing.id));
        else await updateDoc(doc(getCollection('attendance'), existing.id), { status });
      } else if (status !== 'none') {
        await addDoc(getCollection('attendance'), { studentId, date, status, time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) });
      }
    }
  };

  const handleKioskCheck = async (student, type) => {
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    const record = { studentId: student.id, date: today, status: type === 'in' ? 'present' : 'out', time: now, type };
    if (isDemo) setAttendance(prev => [...prev, { ...record, id: Date.now().toString() }]);
    else await addDoc(getCollection('attendance'), record);
  };

  const handleDeleteAll = async (coll) => {
    if (isDemo) {
      const setterMap = { students: setStudents };
      if (setterMap[coll]) setterMap[coll]([]);
    } else {
      const q = query(getCollection(coll));
      const snapshot = await getDocs(q);
      const promises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(promises);
    }
  };

  const handleResetData = async () => {
    const collections = ['students', 'teachers', 'classes', 'payments', 'attendance', 'counseling', 'todos'];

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
        alert(`Error: ${e.message}`);
        return;
      }
    }

    const populate = async (coll, data) => {
      for (const item of data) {
        const { id, ...rest } = item;
        if (!isDemo) await addDoc(getCollection(coll), rest);
      }
    };

    if (isDemo) {
      startDemo();
    } else {
      await populate('students', INITIAL_STUDENTS);
      await populate('teachers', INITIAL_TEACHERS);
      await populate('classes', INITIAL_CLASSES);
      await populate('payments', INITIAL_PAYMENTS);
      await populate('attendance', INITIAL_ATTENDANCE);
      await populate('counseling', INITIAL_COUNSELING);
      await populate('todos', INITIAL_TODOS);
      window.location.reload();
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard
        students={students} attendance={attendance} payments={payments} classes={classes} teachers={teachers}
        summerClasses={summerClasses} summerConfig={summerConfig}
        todos={todos} onAddTodo={(todo) => handleAdd('todos', { ...todo, done: false, date: new Date().toISOString().slice(0, 10) })}
        onToggleTodo={(id) => {
          const todo = todos.find(t => t.id === id);
          if (todo) handleUpdate('todos', { ...todo, done: !todo.done });
        }}
        onDeleteTodo={(id) => handleDelete('todos', id)} t={t}
      />;

      case 'students': return <Students
        students={students} classes={classes} attendance={attendance} payments={payments} counseling={counseling}
        t={t} onAdd={(d) => handleAdd('students', d)} onUpdate={(d) => handleUpdate('students', d)} onDelete={(id) => handleDelete('students', id)}
        onDeleteAll={() => handleDeleteAll('students')}
      />;

      case 'teachers': return <Teachers
        teachers={teachers} classes={classes} t={t}
        onAdd={(d) => handleAdd('teachers', d)} onUpdate={(d) => handleUpdate('teachers', d)} onDelete={(id) => handleDelete('teachers', id)}
      />;

      case 'classes': return <Classes
        classes={classes} teachers={teachers} students={students} attendance={attendance} t={t} lang={lang}
        onAdd={(d) => handleAdd('classes', d)}
        onUpdate={(d) => handleUpdate('classes', d)}
        onDelete={(id) => handleDelete('classes', id)}
        onUpdateStudent={(d) => handleUpdate('students', d)}
      />;

      case 'summer': return <Summer
        summerClasses={summerClasses} summerConfig={summerConfig}
        teachers={teachers} students={students} t={t}
        onAdd={(d) => handleAdd('summerClasses', d)}
        onUpdate={(d) => handleUpdate('summerClasses', d)}
        onDelete={(id) => handleDelete('summerClasses', id)}
        onUpdateStudent={(d) => handleUpdate('students', d)}
        onSaveConfig={handleSaveSummerConfig}
      />;

      case 'attendance': return <Attendance
        students={students} attendance={attendance} classes={classes} payments={payments} counseling={counseling} t={t} lang={lang}
        minDate={getHistoryCutoffDate()}
        onUpdate={handleUpdateAttendance} onKioskCheck={handleKioskCheck}
      />;

      case 'payments': return <Payments
        payments={payments} students={students} classes={classes} attendance={attendance} t={t}
        onUpdate={(d) => handleUpdate('payments', d)}
        onAdd={(d) => handleAdd('payments', d)}
      />;

      case 'counseling': return <Counseling
        counseling={counseling} students={students} t={t}
        onAdd={(d) => handleAdd('counseling', d)}
      />;

      case 'today_classes': return <TodayClasses
        classes={classes} students={students} attendance={attendance} teachers={teachers} t={t}
        onUpdate={(d) => handleUpdate('students', d)}
        onUpdateAttendance={handleUpdateAttendance}
      />;

      case 'site_content': return <SiteContent
        siteContent={siteContent} onSave={handleSaveSiteContent} t={t}
      />;

      case 'manage_notices': return <ManageNotices
        notices={notices}
        onAdd={(d) => handleAdd('notices', d)}
        onUpdate={(d) => handleUpdate('notices', d)}
        onDelete={(id) => handleDelete('notices', id)}
      />;

      case 'manage_homework': return <ManageHomework
        homework={homework} classes={classes}
        onAdd={(d) => handleAdd('homework', d)}
        onUpdate={(d) => handleUpdate('homework', d)}
        onDelete={(id) => handleDelete('homework', id)}
      />;

      case 'manage_gallery': return <ManageGallery
        gallery={gallery}
        onAdd={(d) => handleAdd('gallery', d)}
        onUpdate={(d) => handleUpdate('gallery', d)}
        onDelete={(id) => handleDelete('gallery', id)}
      />;

      case 'manage_messages': return <ManageMessages
        messages={messages}
        onUpdate={(d) => handleUpdate('contactRequests', d)}
        onDelete={(id) => handleDelete('contactRequests', id)}
      />;

      case 'exam_generator': return <ExamGenerator />;

      case 'documents': return <Documents
        classes={classes} students={students} teachers={teachers} attendance={attendance}
        classLogs={classLogs} docSettings={docSettings} lang={lang}
        onUpdateClass={(d) => handleUpdate('classes', d)}
        onUpdateStudent={(d) => handleUpdate('students', d)}
        onSaveClassLog={handleSaveClassLog}
        onSaveSettings={handleSaveDocSettings}
      />;

      default: return <Dashboard students={students} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-600 selection:bg-purple-100 selection:text-purple-700">

      {!user && !isDemo && db ? (
        <Login t={t} />
      ) : (
        <>
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} t={t} onLogout={handleLogout} />

          <div className="flex-1 flex flex-col overflow-hidden relative">
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 flex-shrink-0">
              <div className="flex items-center">
                <button onClick={() => setSidebarOpen(true)} className="md:hidden mr-3 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors">
                  <Menu size={24} />
                </button>
                <div className="hidden md:flex items-center text-slate-400 text-sm font-medium">
                  <span className="mr-2 hover:text-slate-600 transition-colors cursor-default">{t.subtitle}</span>
                  <ChevronRight size={14} />
                  <span className="ml-2 capitalize text-slate-800 font-bold bg-slate-100 px-2 py-0.5 rounded-lg">{t[activeTab] || activeTab}</span>
                </div>
                <div className="md:hidden flex flex-col">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-extrabold leading-none text-green-500 tracking-tight">JOYHOME</span>
                    <span className="text-[8px] font-medium text-slate-400 font-mono">v1.2.7 · 260228</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-4">
                <div className="hidden md:flex items-center bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-500 shadow-sm">
                  <span className="text-pink-500 mr-2">{todayDate}</span>
                </div>

                {isDemo && (
                  <span className="bg-orange-100 text-orange-600 text-xs font-bold px-3 py-1.5 rounded-xl border border-orange-200 hidden md:block animate-pulse">
                    {t.demoModeAlert}
                  </span>
                )}
                <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                  <Globe size={16} className="text-slate-400 ml-2 mr-1" />
                  {['en', 'vi', 'ko'].map((l) => (
                    <button
                      key={l}
                      onClick={() => setLang(l)}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition-all uppercase ${lang === l ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                <button onClick={() => setSettingsOpen(true)} className="p-2 text-slate-400 hover:text-purple-500 hover:bg-purple-50 rounded-xl transition-all relative hidden md:block group">
                  <SettingsIcon size={20} className="group-hover:rotate-45 transition-transform" />
                </button>

                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 border border-white shadow-sm overflow-hidden flex items-center justify-center ring-2 ring-slate-50">
                  <User size={20} className="text-purple-400" />
                </div>
              </div>
            </header>

            <main className="flex-1 overflow-auto p-4 md:p-6 bg-slate-50 relative">
              <div className="max-w-7xl mx-auto min-h-full pb-10">
                {Object.keys(loadErrors).length > 0 && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-bold">
                    {Object.values(loadErrors).includes('permission-denied')
                      ? 'Firestore 권한이 거부되었습니다. firestore.rules 의 관리자 UID(또는 admin 커스텀 클레임) 설정을 확인하세요.'
                      : '일부 데이터를 불러오지 못했습니다.'}
                    <span className="block mt-1 font-mono text-xs font-normal text-red-500">
                      {Object.entries(loadErrors).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                    </span>
                  </div>
                )}
                {(!db && !isDemo) ? (
                  <div className="flex flex-col items-center justify-center h-[80vh] text-center">
                    <div className="bg-white p-10 rounded-3xl shadow-2xl max-w-md w-full border border-slate-100">
                      <div className="w-20 h-20 bg-purple-50 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <Database size={40} className="text-purple-500" />
                      </div>
                      <h3 className="text-2xl font-extrabold text-slate-800 mb-3">{t.dbRequiredTitle}</h3>
                      <p className="text-slate-500 mb-8 leading-relaxed font-medium">{t.dbRequiredDesc}</p>

                      <div className="space-y-4">
                        <button onClick={startDemo} className="w-full bg-green-500 text-white py-4 rounded-2xl font-bold shadow-xl shadow-green-100 hover:bg-green-600 hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 text-lg">
                          <PlayCircle size={24} /> {t.btnDemoMode}
                        </button>
                        <div className="relative flex py-2 items-center">
                          <div className="flex-grow border-t border-slate-100"></div>
                          <span className="flex-shrink-0 mx-4 text-slate-300 text-xs font-bold uppercase tracking-widest">OR</span>
                          <div className="flex-grow border-t border-slate-100"></div>
                        </div>
                        <button onClick={() => setSettingsOpen(true)} className="w-full bg-white border-2 border-slate-100 text-slate-600 py-3.5 rounded-2xl font-bold hover:bg-slate-50 hover:border-slate-200 transition-all flex items-center justify-center gap-2">
                          <SettingsIcon size={20} /> Configure DB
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

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} t={t} onStartDemo={startDemo} onResetData={handleResetData} />}
    </div>
  );
}
