// 신규 학기 등록: 기준 달의 반을 새 학기(시작 달)로 복사하고 재학생을 이월한다.
// 기존 반·출석·수납 기록은 건드리지 않고(원하면 기존 반만 '종료' 처리), 학생에게는 새 반 id 를 추가만 한다.
import React, { useMemo, useState } from 'react';
import { X, ArrowRight, Users, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { COURSES, COURSE_LIST } from '../../data/syllabus';
import { resolveSchedule, DAYS } from '../../utils/timetable';
import { normName } from '../../utils/hoso';

const TXT = {
    ko: {
        title: '신규 학기 등록', from: '기준 달 (지난 학기)', to: '새 학기 시작 달', next: '다음', back: '이전', run: '새 학기 등록 실행',
        step1: '1. 반 설정', step2: '2. 학생 이월', include: '포함', className: '새 반 이름', course: '과정', teacher: '강사', room: '교실', schedule: '요일·시간',
        students: '명', moveTo: '이월할 새 반', notMoved: '이월 안 함', bumpGrade: '이월하는 학생의 학년 +1', endOld: '기준 달의 반을 "종료" 처리',
        noCourse: '과정 미지정', dup: '새 학기 달에 같은 이름의 반이 이미 있습니다', confirm: '새 반 {n}개를 만들고 학생 {m}명을 이월합니다. 기존 기록은 그대로 남습니다. 진행할까요?',
        running: '등록 중…', done: '완료: 새 반 {n}개, 학생 {m}명 이월', close: '닫기', none: '이 달에 반이 없습니다.',
        lessonNote: '과정이 바뀐 반은 1차시부터, 같은 과정·같은 이름은 지난 진도에 이어서 계산됩니다.',
    },
    vi: {
        title: 'Đăng ký học kỳ mới', from: 'Tháng gốc (học kỳ trước)', to: 'Tháng bắt đầu học kỳ mới', next: 'Tiếp', back: 'Quay lại', run: 'Thực hiện đăng ký',
        step1: '1. Thiết lập lớp', step2: '2. Chuyển học viên', include: 'Chọn', className: 'Tên lớp mới', course: 'Chương trình', teacher: 'Giáo viên', room: 'Phòng', schedule: 'Lịch học',
        students: 'HV', moveTo: 'Chuyển sang lớp mới', notMoved: 'Không chuyển', bumpGrade: 'Tăng lớp (grade +1) cho học viên được chuyển', endOld: 'Kết thúc các lớp của tháng gốc',
        noCourse: 'Chưa chọn', dup: 'Tháng mới đã có lớp trùng tên', confirm: 'Tạo {n} lớp mới và chuyển {m} học viên. Dữ liệu cũ được giữ nguyên. Tiếp tục?',
        running: 'Đang xử lý…', done: 'Hoàn tất: {n} lớp mới, chuyển {m} học viên', close: 'Đóng', none: 'Tháng này chưa có lớp.',
        lessonNote: 'Lớp đổi chương trình sẽ bắt đầu từ tiết 1; cùng chương trình và cùng tên thì tiếp nối tiến độ cũ.',
    },
    en: {
        title: 'Register new term', from: 'Source month (last term)', to: 'New term start month', next: 'Next', back: 'Back', run: 'Register new term',
        step1: '1. Classes', step2: '2. Carry over students', include: 'Include', className: 'New class name', course: 'Course', teacher: 'Teacher', room: 'Room', schedule: 'Schedule',
        students: 'students', moveTo: 'Move to new class', notMoved: 'Do not carry over', bumpGrade: 'Grade +1 for carried-over students', endOld: 'Mark source-month classes as ended',
        noCourse: 'No course', dup: 'A class with this name already exists in the new month', confirm: 'Create {n} classes and carry over {m} students. Existing records are kept. Continue?',
        running: 'Working…', done: 'Done: {n} new classes, {m} students carried over', close: 'Close', none: 'No classes in this month.',
        lessonNote: 'Classes that change course start at lesson 1; same course and same name continue from last term.',
    },
};

const nextMonth = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const nextCourseId = (id) => {
    const i = COURSE_LIST.findIndex((c) => c.id === id);
    return i >= 0 && i < COURSE_LIST.length - 1 ? COURSE_LIST[i + 1].id : (id || '');
};

// 'YLE 3A' + yle3→yle4 => 'YLE 4A' 처럼 과정 번호가 이름에 들어 있으면 같이 올려 준다.
const suggestName = (name, fromId, toId) => {
    const a = COURSES[fromId]; const b = COURSES[toId];
    if (!a || !b || a.id === b.id) return name;
    const re = new RegExp(a.name.replace(/\s+/g, '\\s*'), 'i');
    return re.test(name) ? name.replace(re, b.name) : name;
};

export const bumpGrade = (g) => {
    if (g === undefined || g === null || g === '') return g;
    const m = String(g).match(/^(.*?)(\d+)(.*)$/);
    return m ? `${m[1]}${Number(m[2]) + 1}${m[3]}` : g;
};

const NewTermModal = ({ classes, students, teachers, lang = 'vi', onAdd, onUpdateClass, onUpdateStudent, onClose }) => {
    const T = TXT[lang] || TXT.vi;
    const months = useMemo(() => [...new Set(classes.map((c) => c.yearMonth).filter(Boolean))].sort().reverse(), [classes]);
    const [src, setSrc] = useState(months[0] || '');
    const [dst, setDst] = useState(months[0] ? nextMonth(months[0]) : '');
    const [step, setStep] = useState(1);
    const [rows, setRows] = useState({});
    const [assign, setAssign] = useState({});
    const [openRow, setOpenRow] = useState(null);
    const [optBump, setOptBump] = useState(false);
    const [optEnd, setOptEnd] = useState(true);
    const [status, setStatus] = useState(null); // null | 'running' | {n, m}

    const srcClasses = useMemo(
        () => classes.filter((c) => c.yearMonth === src).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi')),
        [classes, src]
    );
    const dstNames = useMemo(() => new Set(classes.filter((c) => c.yearMonth === dst).map((c) => normName(c.name))), [classes, dst]);

    const initFor = (list) => {
        const r = {}; const a = {};
        list.forEach((c) => {
            const courseId = c.courseId ? nextCourseId(c.courseId) : '';
            r[c.id] = {
                include: true,
                name: suggestName(c.name || '', c.courseId, courseId),
                courseId,
                teacherId: c.teacherId || '',
                room: c.room || '',
                schedule: JSON.parse(JSON.stringify(resolveSchedule(c))),
            };
            a[c.id] = {};
            students.filter((s) => (s.classIds || []).includes(c.id)).forEach((s) => {
                a[c.id][s.id] = s.status === 'active' ? c.id : '';
            });
        });
        setRows(r); setAssign(a);
    };

    const goStep2 = () => { setStep(2); };
    const goStep1 = (fresh) => { if (fresh) initFor(srcClasses); setStep(1); };

    // 기준 달이 바뀌면 초기화
    React.useEffect(() => { initFor(srcClasses); setDst(src ? nextMonth(src) : ''); }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

    const setRow = (id, patch) => setRows((p) => ({ ...p, [id]: { ...p[id], ...patch } }));
    const toggleDay = (id, day) => {
        const sch = { ...(rows[id]?.schedule || {}) };
        if (sch[day]) delete sch[day];
        else {
            const any = Object.values(sch)[0] || { start: '17:30', end: '19:00' };
            sch[day] = { ...any };
        }
        setRow(id, { schedule: sch });
    };
    const setDayTime = (id, day, field, v) => {
        const sch = { ...(rows[id]?.schedule || {}) };
        sch[day] = { ...sch[day], [field]: v };
        setRow(id, { schedule: sch });
    };

    const included = srcClasses.filter((c) => rows[c.id]?.include);
    const movingStudentIds = useMemo(() => {
        const ids = new Set();
        Object.values(assign).forEach((m) => Object.entries(m).forEach(([sid, to]) => { if (to && rows[to]?.include) ids.add(sid); }));
        return ids;
    }, [assign, rows]);

    const execute = async () => {
        const msg = T.confirm.replace('{n}', included.length).replace('{m}', movingStudentIds.size);
        if (!window.confirm(msg)) return;
        setStatus('running');
        try {
            const newIdBySrc = {};
            for (const c of included) {
                const r = rows[c.id];
                const days = DAYS.filter((d) => r.schedule[d]);
                const { id, ...rest } = c;
                const sameCourse = (r.courseId || '') === (c.courseId || '');
                const data = {
                    ...rest,
                    name: r.name.trim() || c.name,
                    yearMonth: dst,
                    status: 'active',
                    teacherId: r.teacherId,
                    room: r.room,
                    courseId: r.courseId,
                    schedule: r.schedule,
                    days,
                    startTime: days[0] ? r.schedule[days[0]].start : '',
                    endTime: days[0] ? r.schedule[days[0]].end : '',
                    // 과정이 바뀌면 1차시부터. 같은 과정이면 비워 두어 이름 기준 자동 이어짐.
                    lessonStart: sameCourse ? null : 1,
                    copiedFrom: id,
                };
                const created = await onAdd(data);
                newIdBySrc[c.id] = created?.id;
            }
            const additions = {};
            Object.values(assign).forEach((m) => Object.entries(m).forEach(([sid, to]) => {
                const nid = to && newIdBySrc[to];
                if (nid) (additions[sid] = additions[sid] || new Set()).add(nid);
            }));
            for (const [sid, set] of Object.entries(additions)) {
                const s = students.find((x) => x.id === sid);
                if (!s) continue;
                await onUpdateStudent({
                    ...s,
                    classIds: [...new Set([...(s.classIds || []), ...set])],
                    status: s.status === 'paused' || s.status === 'out' ? 'active' : s.status,
                    ...(optBump ? { grade: bumpGrade(s.grade) } : {}),
                });
            }
            if (optEnd) {
                for (const c of included) await onUpdateClass({ ...c, status: 'ended' });
            }
            setStatus({ n: included.length, m: Object.keys(additions).length });
        } catch (e) {
            console.error('[NewTerm] failed', e);
            alert(`Error: ${e.message}`);
            setStatus(null);
        }
    };

    const studentName = (id) => students.find((s) => s.id === id)?.name || id;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col nt-ui">
                <div className="flex justify-between items-center px-8 py-5 border-b border-slate-100">
                    <h3 className="text-2xl font-bold text-slate-800">{T.title}</h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                {status && status !== 'running' ? (
                    <div className="p-12 text-center space-y-4">
                        <CheckCircle2 size={48} className="mx-auto text-green-500" />
                        <p className="text-lg font-bold text-slate-700">{T.done.replace('{n}', status.n).replace('{m}', status.m)}</p>
                        <button onClick={onClose} className="px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold">{T.close}</button>
                    </div>
                ) : (
                    <>
                        <div className="px-8 pt-5 flex flex-wrap items-end gap-4">
                            <div>
                                <label className="label-text">{T.from}</label>
                                <select className="input-field" value={src} onChange={(e) => setSrc(e.target.value)} disabled={step === 2}>
                                    {months.map((m) => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                            <ArrowRight className="mb-3 text-slate-400" />
                            <div>
                                <label className="label-text">{T.to}</label>
                                <input type="month" className="input-field" value={dst} onChange={(e) => e.target.value && setDst(e.target.value)} disabled={step === 2} />
                            </div>
                            <div className="ml-auto flex gap-2 text-sm font-bold">
                                <span className={`px-3 py-1.5 rounded-lg ${step === 1 ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{T.step1}</span>
                                <span className={`px-3 py-1.5 rounded-lg ${step === 2 ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{T.step2}</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-8 py-5">
                            {srcClasses.length === 0 && <p className="text-slate-400 text-center py-10">{T.none}</p>}

                            {step === 1 && srcClasses.length > 0 && (
                                <>
                                    <p className="text-xs text-slate-500 mb-3">{T.lessonNote}</p>
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-xs text-slate-500 border-b">
                                                <th className="p-2 w-12">{T.include}</th><th className="p-2">{T.className}</th><th className="p-2">{T.course}</th>
                                                <th className="p-2">{T.teacher}</th><th className="p-2 w-20">{T.room}</th><th className="p-2">{T.schedule}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {srcClasses.map((c) => {
                                                const r = rows[c.id];
                                                if (!r) return null;
                                                const dup = r.include && dstNames.has(normName(r.name));
                                                const days = DAYS.filter((d) => r.schedule[d]);
                                                return (
                                                    <React.Fragment key={c.id}>
                                                        <tr className={`border-b border-slate-100 ${r.include ? '' : 'opacity-40'}`}>
                                                            <td className="p-2"><input type="checkbox" checked={r.include} onChange={(e) => setRow(c.id, { include: e.target.checked })} /></td>
                                                            <td className="p-2">
                                                                <div className="text-[11px] text-slate-400">{c.name}</div>
                                                                <input className="input-field !py-1" value={r.name} onChange={(e) => setRow(c.id, { name: e.target.value })} />
                                                                {dup && <div className="text-[11px] text-orange-600 flex items-center gap-1 mt-1"><AlertTriangle size={12} /> {T.dup}</div>}
                                                            </td>
                                                            <td className="p-2">
                                                                <div className="text-[11px] text-slate-400">{COURSES[c.courseId]?.name || '—'}</div>
                                                                <select className="input-field !py-1" value={r.courseId} onChange={(e) => setRow(c.id, { courseId: e.target.value })}>
                                                                    <option value="">{T.noCourse}</option>
                                                                    {COURSE_LIST.map((co) => <option key={co.id} value={co.id}>{co.name} — {co.book}</option>)}
                                                                </select>
                                                            </td>
                                                            <td className="p-2">
                                                                <select className="input-field !py-1" value={r.teacherId} onChange={(e) => setRow(c.id, { teacherId: e.target.value })}>
                                                                    <option value="">—</option>
                                                                    {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
                                                                </select>
                                                            </td>
                                                            <td className="p-2"><input className="input-field !py-1" value={r.room} onChange={(e) => setRow(c.id, { room: e.target.value })} /></td>
                                                            <td className="p-2">
                                                                <button className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-purple-600"
                                                                    onClick={() => setOpenRow(openRow === c.id ? null : c.id)}>
                                                                    {days.length ? days.map((d) => `${d} ${r.schedule[d].start}`).join(', ') : '—'}
                                                                    {openRow === c.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                                </button>
                                                            </td>
                                                        </tr>
                                                        {openRow === c.id && (
                                                            <tr className="bg-slate-50">
                                                                <td />
                                                                <td colSpan={5} className="p-3">
                                                                    <div className="flex flex-wrap gap-3">
                                                                        {DAYS.map((d) => (
                                                                            <div key={d} className={`rounded-lg border p-2 ${r.schedule[d] ? 'border-purple-300 bg-white' : 'border-slate-200'}`}>
                                                                                <label className="flex items-center gap-1 text-xs font-bold">
                                                                                    <input type="checkbox" checked={!!r.schedule[d]} onChange={() => toggleDay(c.id, d)} /> {d}
                                                                                </label>
                                                                                {r.schedule[d] && (
                                                                                    <div className="flex gap-1 mt-1">
                                                                                        <input type="time" className="text-xs border rounded px-1" value={r.schedule[d].start} onChange={(e) => setDayTime(c.id, d, 'start', e.target.value)} />
                                                                                        <input type="time" className="text-xs border rounded px-1" value={r.schedule[d].end} onChange={(e) => setDayTime(c.id, d, 'end', e.target.value)} />
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </>
                            )}

                            {step === 2 && (
                                <div className="space-y-5">
                                    {srcClasses.map((c) => {
                                        const list = Object.keys(assign[c.id] || {});
                                        if (list.length === 0) return null;
                                        return (
                                            <div key={c.id} className="border border-slate-200 rounded-xl p-4">
                                                <div className="font-bold text-slate-700 mb-2 flex items-center gap-2">
                                                    <Users size={16} /> {c.name} <span className="text-xs font-normal text-slate-400">({list.length} {T.students})</span>
                                                    {rows[c.id]?.include && <><ArrowRight size={14} className="text-slate-400" /> <span className="text-purple-700">{rows[c.id].name}</span></>}
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                    {list.map((sid) => {
                                                        const st = students.find((x) => x.id === sid);
                                                        return (
                                                            <div key={sid} className="flex items-center justify-between gap-2 text-sm bg-slate-50 rounded-lg px-3 py-1.5">
                                                                <span className="truncate">
                                                                    {studentName(sid)}
                                                                    {st && st.status !== 'active' && <span className="ml-1 text-[10px] text-orange-500">({st.status})</span>}
                                                                    {optBump && st?.grade && <span className="ml-1 text-[10px] text-slate-400">{st.grade} → {bumpGrade(st.grade)}</span>}
                                                                </span>
                                                                <select className="text-xs border border-slate-200 rounded px-1 py-1 max-w-[45%]" value={assign[c.id][sid]}
                                                                    onChange={(e) => setAssign((p) => ({ ...p, [c.id]: { ...p[c.id], [sid]: e.target.value } }))}>
                                                                    <option value="">{T.notMoved}</option>
                                                                    {included.map((ic) => <option key={ic.id} value={ic.id}>{rows[ic.id].name}</option>)}
                                                                </select>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div className="space-y-2 pt-2">
                                        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={optBump} onChange={(e) => setOptBump(e.target.checked)} /> {T.bumpGrade}</label>
                                        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={optEnd} onChange={(e) => setOptEnd(e.target.checked)} /> {T.endOld}</label>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="px-8 py-4 border-t border-slate-100 flex justify-between items-center">
                            <div className="text-sm text-slate-500">
                                {included.length} → {dst} · {movingStudentIds.size} {T.students}
                            </div>
                            <div className="flex gap-2">
                                {step === 2 && <button onClick={() => goStep1(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600">{T.back}</button>}
                                {step === 1 && (
                                    <button disabled={included.length === 0 || !dst} onClick={goStep2}
                                        className="px-5 py-2.5 rounded-xl bg-slate-800 text-white font-bold disabled:opacity-40">{T.next}</button>
                                )}
                                {step === 2 && (
                                    <button disabled={status === 'running'} onClick={execute}
                                        className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold disabled:opacity-50">
                                        {status === 'running' ? T.running : T.run}
                                    </button>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default NewTermModal;
