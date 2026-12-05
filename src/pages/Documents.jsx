// 운영서류 (Hồ sơ chuyên môn) — 당국 점검용 서류 5종을 사이트 데이터로 자동 작성·인쇄·Excel 출력한다.
//  1. Thời khóa biểu (월별 시간표)        2. Sổ đầu bài (수업일지, 주 단위)
//  3. Danh sách học viên (연간 학생명단)   4. Sổ điểm danh (월별 출석부)
//  5. Tổng hợp sĩ số (월별 인원 집계)
// 출력물은 항상 베트남어, 화면 안내 문구만 관리자 언어(ko/en/vi)를 따른다.
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, FileDown, Settings2, CalendarDays, BookOpenCheck, Users, ClipboardCheck, BarChart3 } from 'lucide-react';
import { COURSES, COURSE_LIST } from '../data/syllabus';
import { resolveSchedule } from '../utils/timetable';
import {
    DAY_ORDER, fmtDateVN, fmtDayMonth, fmtRangeVN, fmtBirth, viDayName, scheduleTextVN,
    buildLessonPlan, enrolledStudents, attendanceIndex, isPresentStatus, groupByWeek,
    normName, logId, todayISO, courseOf,
} from '../utils/hoso';

export const DEFAULT_DOC_SETTINGS = {
    department: 'SỞ GIÁO DỤC & ĐÀO TẠO PHÚ THỌ',
    centerName: 'TRUNG TÂM NGOẠI NGỮ JOYHOME',
    place: 'Phú Thọ',
    monitorName: '',
    directorName: '',
};

const UI = {
    ko: {
        title: '운영서류 (Hồ sơ chuyên môn)',
        subtitle: '당국 점검용 서류 5종을 사이트 데이터로 자동 작성합니다. 출력물은 베트남어입니다.',
        tabs: { setup: '기본 설정', tkb: '시간표', sdb: '수업일지', dshv: '학생명단', sdd: '출석부', thss: '인원 집계' },
        month: '월', year: '연도', cls: '반', allClasses: '전체 반', print: '인쇄 / PDF', excel: 'Excel', cover: '표지 포함',
        noClasses: '이 달에 등록된 반이 없습니다. 수업 관리에서 해당 월 반을 먼저 만드세요.',
        centerInfo: '센터 정보 (표지·서명란)', department: '상급 기관', centerName: '센터 이름', place: '지역 (표지 하단)',
        monitorName: '담당자 이름 (Cán bộ theo dõi)', directorName: '센터장 이름', save: '저장', saved: '저장됨',
        classSetup: '반별 교실·과정·시작 차시', room: '교실', course: '과정', lessonStart: '시작 차시', auto: '자동',
        classSetupHelp: '과정을 지정하면 수업일지에 진도표(014 문서) 수업명이 자동으로 들어갑니다. 시작 차시를 비워 두면 지난달 반에서 이어서 계산합니다.',
        sdbHelp: '날짜·시간은 반 시간표, 수업명은 진도표, 출석 인원은 출석 기록에서 자동으로 채워집니다. 강사 의견만 입력하세요. 휴강한 날은 "휴강"을 체크하면 진도가 밀립니다.',
        dshvHelp: '시험 점수(입학·중간·수료)를 입력하면 바로 저장됩니다.',
        cancelled: '휴강', lessonOverride: '수업명 직접 입력', comment: '강사 의견', teacher: '강사',
        noCourse: '과정 미지정', none: '없음',
    },
    en: {
        title: 'Records (Hồ sơ chuyên môn)',
        subtitle: 'Builds the 5 inspection records from site data. Printouts are in Vietnamese.',
        tabs: { setup: 'Setup', tkb: 'Timetable', sdb: 'Class log', dshv: 'Student list', sdd: 'Attendance', thss: 'Class summary' },
        month: 'Month', year: 'Year', cls: 'Class', allClasses: 'All classes', print: 'Print / PDF', excel: 'Excel', cover: 'Include cover',
        noClasses: 'No classes for this month. Create the month\'s classes in Classes first.',
        centerInfo: 'Center info (cover & signatures)', department: 'Authority', centerName: 'Center name', place: 'Place (cover footer)',
        monitorName: 'Staff in charge (Cán bộ theo dõi)', directorName: 'Director name', save: 'Save', saved: 'Saved',
        classSetup: 'Room, course and starting lesson per class', room: 'Room', course: 'Course', lessonStart: 'Start lesson', auto: 'auto',
        classSetupHelp: 'With a course set, lesson titles come from the syllabus (document 014). Leave the start lesson empty to continue from last month\'s class.',
        sdbHelp: 'Dates and times come from the class timetable, lesson titles from the syllabus and head counts from attendance. Only type the teacher\'s comment. Tick "Cancelled" for a day off and the syllabus shifts.',
        dshvHelp: 'Test scores (entry, mid-course, final) are saved as you type.',
        cancelled: 'Cancelled', lessonOverride: 'Custom lesson title', comment: 'Teacher comment', teacher: 'Teacher',
        noCourse: 'No course', none: 'None',
    },
    vi: {
        title: 'Hồ sơ chuyên môn',
        subtitle: 'Tự động lập 5 loại hồ sơ phục vụ kiểm tra từ dữ liệu của trung tâm.',
        tabs: { setup: 'Thiết lập', tkb: 'Thời khóa biểu', sdb: 'Sổ đầu bài', dshv: 'Danh sách học viên', sdd: 'Sổ điểm danh', thss: 'Tổng hợp sĩ số' },
        month: 'Tháng', year: 'Năm', cls: 'Lớp', allClasses: 'Tất cả các lớp', print: 'In / PDF', excel: 'Excel', cover: 'Kèm trang bìa',
        noClasses: 'Tháng này chưa có lớp. Hãy tạo lớp của tháng trong mục Quản lý lớp trước.',
        centerInfo: 'Thông tin trung tâm (bìa, chữ ký)', department: 'Cơ quan chủ quản', centerName: 'Tên trung tâm', place: 'Địa danh (cuối bìa)',
        monitorName: 'Cán bộ theo dõi', directorName: 'Giám đốc trung tâm', save: 'Lưu', saved: 'Đã lưu',
        classSetup: 'Phòng học, chương trình và tiết bắt đầu của từng lớp', room: 'Phòng', course: 'Chương trình', lessonStart: 'Tiết bắt đầu', auto: 'tự động',
        classSetupHelp: 'Chọn chương trình để Sổ đầu bài tự điền tên bài theo phân phối chương trình (văn bản 014). Để trống tiết bắt đầu thì hệ thống tự nối tiếp từ tháng trước.',
        sdbHelp: 'Ngày, giờ lấy từ thời khóa biểu; tên bài lấy từ phân phối chương trình; sĩ số lấy từ điểm danh. Chỉ cần nhập nhận xét của giáo viên. Đánh dấu "Nghỉ" cho buổi nghỉ, tiến độ sẽ tự lùi lại.',
        dshvHelp: 'Nhập điểm kiểm tra (đầu vào, giữa kỳ, cuối khóa), hệ thống tự lưu.',
        cancelled: 'Nghỉ', lessonOverride: 'Tên bài (nhập tay)', comment: 'Nhận xét của GV', teacher: 'Giáo viên',
        noCourse: 'Chưa chọn', none: 'Không có',
    },
};

const thisMonth = () => todayISO().slice(0, 7);

// ── 출력용 공통 조각 ──────────────────────────────────────────────────────────

const Cover = ({ settings, title, lines, year }) => (
    <div className="hs-page hs-cover">
        <div className="hs-cover-frame">
            <div className="hs-center hs-bold">{settings.department}</div>
            <div className="hs-center hs-bold">{settings.centerName}</div>
            <div className="hs-cover-title">{title}</div>
            <div className="hs-cover-lines">
                {lines.map(([k, v]) => (
                    <div key={k}><span className="hs-bold">{k}:</span> {v || '…………………………………'}</div>
                ))}
            </div>
            <div className="hs-cover-footer">{settings.place}, năm {year}</div>
        </div>
    </div>
);

const Signatures = ({ left, right }) => (
    <table className="hs-sign">
        <tbody>
            <tr>
                <td>{left && <><div className="hs-bold">{left.title}</div><div className="hs-italic">(Ký, ghi rõ họ tên)</div><div className="hs-sign-name">{left.name}</div></>}</td>
                <td>{right && <><div className="hs-bold">{right.title}</div><div className="hs-italic">(Ký, ghi rõ họ tên)</div><div className="hs-sign-name">{right.name}</div></>}</td>
            </tr>
        </tbody>
    </table>
);

const PageHeader = ({ settings }) => (
    <div className="hs-page-header">
        <div className="hs-bold">{settings.centerName}</div>
    </div>
);

// ── 메인 컴포넌트 ─────────────────────────────────────────────────────────────

const Documents = ({
    classes = [], students = [], teachers = [], attendance = [], classLogs = [], docSettings,
    lang = 'vi', onUpdateClass, onUpdateStudent, onSaveClassLog, onSaveSettings,
}) => {
    const L = UI[lang] || UI.vi;
    const [tab, setTab] = useState('sdb');
    const [month, setMonth] = useState(thisMonth());
    const [year, setYear] = useState(thisMonth().slice(0, 4));
    const [classSel, setClassSel] = useState('all');
    const [withCover, setWithCover] = useState(true);
    const [printing, setPrinting] = useState(false);

    const settings = { ...DEFAULT_DOC_SETTINGS, ...(docSettings || {}) };
    const teacherName = (id) => teachers.find((x) => x.id === id)?.name || '';

    const logsById = useMemo(() => {
        const m = {};
        classLogs.forEach((l) => { m[l.id] = l; });
        return m;
    }, [classLogs]);
    const plan = useMemo(() => buildLessonPlan(classes, logsById), [classes, logsById]);
    const attIdx = useMemo(() => attendanceIndex(attendance), [attendance]);

    const monthClasses = useMemo(
        () => classes.filter((c) => c.yearMonth === month).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi')),
        [classes, month]
    );
    useEffect(() => {
        if (classSel !== 'all' && !monthClasses.some((c) => c.id === classSel)) setClassSel('all');
    }, [monthClasses, classSel]);
    const selectedClasses = classSel === 'all' ? monthClasses : monthClasses.filter((c) => c.id === classSel);

    const today = todayISO();
    const presentCount = (cls, date) => {
        if (date > today) return null;
        return enrolledStudents(students, cls.id).filter((s) => isPresentStatus(attIdx[`${s.id}_${date}`])).length;
    };

    // 인쇄: body 바로 아래 포털로 출력본을 그린 뒤 window.print(). 화면(#root)은 인쇄 CSS 로 숨긴다.
    useEffect(() => {
        if (!printing) return undefined;
        const done = () => setPrinting(false);
        document.body.classList.add('hs-printing');
        window.addEventListener('afterprint', done);
        const timer = setTimeout(() => window.print(), 150);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('afterprint', done);
            document.body.classList.remove('hs-printing');
        };
    }, [printing]);

    // ── 문서별 데이터 ──────────────────────────────────────────────────────────

    const yearGroups = useMemo(() => {
        // 연간 학생명단: 해당 연도의 반을 이름별로 묶고, 마지막 달 문서의 강사·과정을 쓴다.
        const groups = {};
        classes.filter((c) => (c.yearMonth || '').startsWith(year)).forEach((c) => {
            const k = normName(c.name);
            (groups[k] = groups[k] || []).push(c);
        });
        return Object.values(groups)
            .map((list) => {
                list.sort((a, b) => a.yearMonth.localeCompare(b.yearMonth));
                const latest = list[list.length - 1];
                return { name: latest.name, latest, ids: list.map((c) => c.id), students: enrolledStudents(students, list.map((c) => c.id)) };
            })
            .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }, [classes, students, year]);

    const courseLabel = (cls) => {
        const c = courseOf(cls);
        return c ? c.book : '';
    };

    const monthLabel = `${month.slice(5, 7)}/${month.slice(0, 4)}`;

    // ── 문서 렌더러 (editable=false 면 인쇄본) ─────────────────────────────────

    const renderTKB = () => (
        <>
            {withCover && <Cover settings={settings} title="THỜI KHÓA BIỂU" lines={[['Tháng', monthLabel]]} year={month.slice(0, 4)} />}
            <div className="hs-page hs-landscape">
                <PageHeader settings={settings} />
                <div className="hs-title">THỜI KHÓA BIỂU</div>
                <div className="hs-center hs-italic">Tháng {monthLabel}</div>
                <table className="hs-table">
                    <thead>
                        <tr>
                            <th>LỚP</th><th>PHÒNG</th><th>GIÁO VIÊN</th>
                            {DAY_ORDER.map((d) => <th key={d}>{viDayName(d).toUpperCase()}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {monthClasses.map((c) => {
                            const sch = resolveSchedule(c);
                            return (
                                <tr key={c.id}>
                                    <td className="hs-bold">{c.name}</td>
                                    <td className="hs-center">{c.room || ''}</td>
                                    <td>{teacherName(c.teacherId)}</td>
                                    {DAY_ORDER.map((d) => <td key={d} className="hs-center">{sch[d] ? fmtRangeVN(sch[d].start, sch[d].end) : ''}</td>)}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <Signatures left={{ title: 'Cán bộ theo dõi', name: settings.monitorName }} right={{ title: 'Giám đốc trung tâm', name: settings.directorName }} />
            </div>
        </>
    );

    const renderSDB = (editable) => selectedClasses.map((cls) => {
        const p = plan[cls.id] || { sessions: [] };
        const enrolled = enrolledStudents(students, cls.id).length;
        const weeks = groupByWeek(p.sessions);
        const first = `${month}-01`;
        const lastDay = `${month}-${String(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate()).padStart(2, '0')}`;
        // 2주씩 한 페이지
        const pages = [];
        for (let i = 0; i < weeks.length; i += 2) pages.push(weeks.slice(i, i + 2));
        return (
            <React.Fragment key={cls.id}>
                {withCover && (
                    <Cover settings={settings} title="SỔ ĐẦU BÀI" year={month.slice(0, 4)}
                        lines={[['Lớp', cls.name], ['Tên giáo viên', teacherName(cls.teacherId)], ['Chương trình học', courseLabel(cls)], ['Tháng', monthLabel]]} />
                )}
                {pages.length === 0 && (
                    <div className="hs-page"><div className="hs-title">SỔ ĐẦU BÀI — {cls.name}</div><p className="hs-center">({L.none})</p></div>
                )}
                {pages.map((pageWeeks, pi) => (
                    <div className="hs-page" key={pi}>
                        <PageHeader settings={settings} />
                        <div className="hs-title">SỔ ĐẦU BÀI</div>
                        <div className="hs-center">Lớp: <b>{cls.name}</b> &nbsp;·&nbsp; Chương trình: {courseLabel(cls)} &nbsp;·&nbsp; Phòng: {cls.room || '…'}</div>
                        {pageWeeks.map((w, wi) => (
                            <div key={w.key} className="hs-week">
                                <div className="hs-week-title">
                                    Tuần: {pi * 2 + wi + 1} &nbsp; từ {fmtDateVN(w.from < first ? first : w.from)} đến {fmtDateVN(w.to > lastDay ? lastDay : w.to)}
                                </div>
                                <table className="hs-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: '13%' }}>Ngày, tháng, năm</th>
                                            <th style={{ width: '12%' }}>Giờ học</th>
                                            <th style={{ width: '8%' }}>Sĩ số</th>
                                            <th>Tên bài dạy</th>
                                            <th style={{ width: '22%' }}>Nhận xét của giáo viên</th>
                                            <th style={{ width: '15%' }}>Họ tên và chữ kí của GV</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {w.sessions.map((s) => {
                                            const pc = presentCount(cls, s.date);
                                            const id = logId(cls.id, s.date);
                                            const save = (patch) => onSaveClassLog && onSaveClassLog(id, { classId: cls.id, date: s.date, ...patch });
                                            return (
                                                <tr key={s.date} className={s.cancelled ? 'hs-cancelled' : ''}>
                                                    <td className="hs-center">{viDayName(s.day)}<br />{fmtDateVN(s.date)}</td>
                                                    <td className="hs-center">{fmtRangeVN(s.start, s.end)}</td>
                                                    <td className="hs-center">{s.cancelled ? '' : (pc === null ? `…/${enrolled}` : `${pc}/${enrolled}`)}</td>
                                                    <td>
                                                        {s.cancelled ? <i>Nghỉ</i> : (
                                                            <>
                                                                {s.lessonNo && <b>Tiết {s.lessonNo}: </b>}
                                                                {editable ? (
                                                                    <input className="hs-input" key={`lt-${id}-${s.log.lessonTitle || ''}`} defaultValue={s.log.lessonTitle || ''} placeholder={s.title || L.lessonOverride}
                                                                        onBlur={(e) => { if ((e.target.value || '') !== (s.log.lessonTitle || '')) save({ lessonTitle: e.target.value }); }} />
                                                                ) : s.title}
                                                            </>
                                                        )}
                                                        {editable && (
                                                            <label className="hs-check">
                                                                <input type="checkbox" checked={!!s.cancelled} onChange={(e) => save({ cancelled: e.target.checked })} /> {L.cancelled}
                                                            </label>
                                                        )}
                                                    </td>
                                                    <td>
                                                        {editable ? (
                                                            <textarea className="hs-input" rows={2} key={`cm-${id}-${s.comment}`} defaultValue={s.comment} placeholder={L.comment}
                                                                onBlur={(e) => { if (e.target.value !== s.comment) save({ comment: e.target.value }); }} />
                                                        ) : s.comment}
                                                    </td>
                                                    <td className="hs-center">{teacherName(cls.teacherId)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                        <Signatures right={{ title: 'Cán bộ theo dõi', name: settings.monitorName }} />
                    </div>
                ))}
            </React.Fragment>
        );
    });

    const renderDSHV = (editable) => (
        <>
            {yearGroups.map((g) => {
                const course = courseOf(g.latest);
                return (
                    <div className="hs-page hs-landscape" key={g.name}>
                        <PageHeader settings={settings} />
                        <div className="hs-title">DANH SÁCH HỌC VIÊN</div>
                        <div className="hs-center hs-italic">Năm: {year} &nbsp;·&nbsp; Lớp: {g.name}</div>
                        <table className="hs-table">
                            <thead>
                                <tr>
                                    <th rowSpan={2}>STT</th><th rowSpan={2}>Họ và tên</th><th rowSpan={2}>Năm sinh</th><th rowSpan={2}>Lớp</th>
                                    <th rowSpan={2}>Chương trình học</th><th rowSpan={2}>ĐT liên lạc</th><th colSpan={3}>Điểm kiểm tra</th>
                                </tr>
                                <tr><th>Đầu vào</th><th>Giữa kỳ</th><th>Cuối khóa</th></tr>
                            </thead>
                            <tbody>
                                {g.students.map((s, i) => {
                                    const key = g.latest.courseId || '_';
                                    const sc = (s.scores && s.scores[key]) || {};
                                    const setScore = (field, value) => {
                                        if ((sc[field] || '') === value) return;
                                        onUpdateStudent && onUpdateStudent({ ...s, scores: { ...(s.scores || {}), [key]: { ...sc, [field]: value } } });
                                    };
                                    return (
                                        <tr key={s.id}>
                                            <td className="hs-center">{i + 1}</td>
                                            <td>{s.name}</td>
                                            <td className="hs-center">{fmtBirth(s.birthDate)}</td>
                                            <td className="hs-center">{g.name}</td>
                                            <td>{course ? course.book : ''}</td>
                                            <td className="hs-center">{s.parentPhone || s.phone || ''}</td>
                                            {['entry', 'mid', 'final'].map((f) => (
                                                <td key={f} className="hs-center">
                                                    {editable ? (
                                                        <input className="hs-input hs-score" key={`${s.id}-${f}-${sc[f] || ''}`} defaultValue={sc[f] || ''} onBlur={(e) => setScore(f, e.target.value.trim())} />
                                                    ) : (sc[f] || '')}
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <Signatures left={{ title: 'Cán bộ theo dõi', name: settings.monitorName }} right={{ title: 'Xác nhận của giám đốc trung tâm', name: settings.directorName }} />
                    </div>
                );
            })}
        </>
    );

    const attMark = (status) => {
        if (status === 'present') return 'x';
        if (status === 'late') return 'M';
        if (status === 'absent') return 'V';
        return '';
    };

    const renderSDD = () => selectedClasses.map((cls) => {
        const p = plan[cls.id] || { sessions: [] };
        const sessions = p.sessions.filter((s) => !s.cancelled);
        const list = enrolledStudents(students, cls.id);
        return (
            <React.Fragment key={cls.id}>
                {withCover && <Cover settings={settings} title="SỔ ĐIỂM DANH" year={month.slice(0, 4)} lines={[['Lớp', cls.name], ['Tháng', monthLabel]]} />}
                <div className="hs-page hs-landscape">
                    <PageHeader settings={settings} />
                    <div className="hs-title">DANH SÁCH ĐIỂM DANH THÁNG {monthLabel}</div>
                    <div className="hs-info">
                        <div>Lớp: <b>{cls.name}</b> &nbsp;·&nbsp; Chương trình: {courseLabel(cls)}</div>
                        <div>Giáo viên: {teacherName(cls.teacherId)}</div>
                        <div>Thời gian học: {scheduleTextVN(cls)}</div>
                    </div>
                    <table className="hs-table hs-small">
                        <thead>
                            <tr>
                                <th rowSpan={2}>STT</th><th rowSpan={2}>Họ và tên</th><th rowSpan={2}>Ngày sinh</th><th rowSpan={2}>PH</th><th rowSpan={2}>SĐT</th>
                                <th colSpan={Math.max(sessions.length, 1)}>Số buổi - Ngày học</th><th rowSpan={2}>Tổng</th><th rowSpan={2}>Ghi chú</th>
                            </tr>
                            <tr>{sessions.length ? sessions.map((s, i) => <th key={s.date}>{i + 1}<br />{fmtDayMonth(s.date)}</th>) : <th />}</tr>
                        </thead>
                        <tbody>
                            {list.map((st, i) => {
                                const marks = sessions.map((s) => attIdx[`${st.id}_${s.date}`]);
                                return (
                                    <tr key={st.id}>
                                        <td className="hs-center">{i + 1}</td>
                                        <td>{st.name}</td>
                                        <td className="hs-center">{fmtBirth(st.birthDate)}</td>
                                        <td>{st.parentName || ''}</td>
                                        <td className="hs-center">{st.parentPhone || st.phone || ''}</td>
                                        {sessions.length ? marks.map((m, j) => <td key={j} className="hs-center">{attMark(m)}</td>) : <td />}
                                        <td className="hs-center">{marks.filter(isPresentStatus).length}</td>
                                        <td />
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <div className="hs-italic hs-note">Ghi chú: x = có mặt, M = đi muộn, V = vắng</div>
                    <Signatures left={{ title: 'Giáo viên', name: teacherName(cls.teacherId) }} right={{ title: 'Cán bộ theo dõi', name: settings.monitorName }} />
                </div>
            </React.Fragment>
        );
    });

    const renderTHSS = () => (
        <div className="hs-page">
            <PageHeader settings={settings} />
            <div className="hs-title">BẢNG TỔNG HỢP SĨ SỐ HỌC SINH</div>
            <div className="hs-center hs-italic">Tháng {month.slice(5, 7)} Năm {month.slice(0, 4)}</div>
            <table className="hs-table">
                <thead>
                    <tr><th>STT</th><th>Lớp</th><th>Chương trình học</th><th>Sĩ số</th><th>Thời gian học</th><th>Giáo viên giảng dạy</th></tr>
                </thead>
                <tbody>
                    {monthClasses.map((c, i) => {
                        const ss = (plan[c.id]?.sessions || []).filter((s) => !s.cancelled);
                        return (
                            <tr key={c.id}>
                                <td className="hs-center">{i + 1}</td>
                                <td>{c.name}</td>
                                <td>{courseLabel(c)}</td>
                                <td className="hs-center">{enrolledStudents(students, c.id).length}</td>
                                <td className="hs-center">{ss.length ? `${fmtDateVN(ss[0].date)} - ${fmtDateVN(ss[ss.length - 1].date)}` : ''}</td>
                                <td>{teacherName(c.teacherId)}</td>
                            </tr>
                        );
                    })}
                    <tr>
                        <td colSpan={3} className="hs-center hs-bold">Tổng cộng</td>
                        <td className="hs-center hs-bold">{monthClasses.reduce((n, c) => n + enrolledStudents(students, c.id).length, 0)}</td>
                        <td colSpan={2} />
                    </tr>
                </tbody>
            </table>
            <Signatures left={{ title: 'Cán bộ theo dõi', name: settings.monitorName }} right={{ title: 'Xác nhận của Giám đốc trung tâm', name: settings.directorName }} />
        </div>
    );

    const renderDoc = (editable) => {
        switch (tab) {
            case 'tkb': return renderTKB();
            case 'sdb': return renderSDB(editable);
            case 'dshv': return renderDSHV(editable);
            case 'sdd': return renderSDD();
            case 'thss': return renderTHSS();
            default: return null;
        }
    };

    // ── Excel ─────────────────────────────────────────────────────────────────

    const buildSheets = () => {
        const sheets = [];
        if (tab === 'tkb') {
            sheets.push({
                name: `TKB ${month}`,
                rows: [
                    [settings.centerName], [`THỜI KHÓA BIỂU - Tháng ${monthLabel}`], [],
                    ['LỚP', 'PHÒNG', 'GIÁO VIÊN', ...DAY_ORDER.map((d) => viDayName(d).toUpperCase())],
                    ...monthClasses.map((c) => {
                        const sch = resolveSchedule(c);
                        return [c.name, c.room || '', teacherName(c.teacherId), ...DAY_ORDER.map((d) => (sch[d] ? fmtRangeVN(sch[d].start, sch[d].end) : ''))];
                    }),
                ],
            });
        } else if (tab === 'sdb') {
            selectedClasses.forEach((cls) => {
                const enrolled = enrolledStudents(students, cls.id).length;
                const rows = [[settings.centerName], [`SỔ ĐẦU BÀI - Lớp ${cls.name} - Tháng ${monthLabel}`], [`Chương trình: ${courseLabel(cls)}`], []];
                groupByWeek(plan[cls.id]?.sessions || []).forEach((w, i) => {
                    rows.push([`Tuần: ${i + 1} từ ${fmtDateVN(w.from)} đến ${fmtDateVN(w.to)}`]);
                    rows.push(['Ngày, tháng, năm', 'Giờ học', 'Sĩ số', 'Tên bài dạy', 'Nhận xét của giáo viên', 'Họ tên và chữ kí của GV']);
                    w.sessions.forEach((s) => {
                        const pc = presentCount(cls, s.date);
                        rows.push([
                            `${viDayName(s.day)} ${fmtDateVN(s.date)}`, fmtRangeVN(s.start, s.end),
                            s.cancelled ? '' : (pc === null ? `…/${enrolled}` : `${pc}/${enrolled}`),
                            s.cancelled ? 'Nghỉ' : `${s.lessonNo ? `Tiết ${s.lessonNo}: ` : ''}${s.title}`,
                            s.comment, teacherName(cls.teacherId),
                        ]);
                    });
                    rows.push([]);
                });
                sheets.push({ name: cls.name, rows });
            });
        } else if (tab === 'dshv') {
            yearGroups.forEach((g) => {
                const key = g.latest.courseId || '_';
                const course = courseOf(g.latest);
                sheets.push({
                    name: g.name,
                    rows: [
                        [settings.centerName], [`DANH SÁCH HỌC VIÊN - Năm ${year}`], [],
                        ['STT', 'Họ và tên', 'Năm sinh', 'Lớp', 'Chương trình học', 'ĐT liên lạc', 'Đầu vào', 'Giữa kỳ', 'Cuối khóa'],
                        ...g.students.map((s, i) => {
                            const sc = (s.scores && s.scores[key]) || {};
                            return [i + 1, s.name, fmtBirth(s.birthDate), g.name, course ? course.book : '', s.parentPhone || s.phone || '', sc.entry || '', sc.mid || '', sc.final || ''];
                        }),
                    ],
                });
            });
        } else if (tab === 'sdd') {
            selectedClasses.forEach((cls) => {
                const sessions = (plan[cls.id]?.sessions || []).filter((s) => !s.cancelled);
                sheets.push({
                    name: cls.name,
                    rows: [
                        [settings.centerName], [`DANH SÁCH ĐIỂM DANH THÁNG ${monthLabel}`],
                        [`Lớp: ${cls.name}`], [`Giáo viên: ${teacherName(cls.teacherId)}`], [`Thời gian học: ${scheduleTextVN(cls)}`], [],
                        ['STT', 'Họ và tên', 'Ngày sinh', 'PH', 'SĐT', ...sessions.map((s, i) => `${i + 1} (${fmtDayMonth(s.date)})`), 'Tổng', 'Ghi chú'],
                        ...enrolledStudents(students, cls.id).map((st, i) => {
                            const marks = sessions.map((s) => attIdx[`${st.id}_${s.date}`]);
                            return [i + 1, st.name, fmtBirth(st.birthDate), st.parentName || '', st.parentPhone || st.phone || '', ...marks.map(attMark), marks.filter(isPresentStatus).length, ''];
                        }),
                    ],
                });
            });
        } else if (tab === 'thss') {
            sheets.push({
                name: `Si so ${month}`,
                rows: [
                    [settings.centerName], [`BẢNG TỔNG HỢP SĨ SỐ HỌC SINH - Tháng ${monthLabel}`], [],
                    ['STT', 'Lớp', 'Chương trình học', 'Sĩ số', 'Thời gian học', 'Giáo viên giảng dạy'],
                    ...monthClasses.map((c, i) => {
                        const ss = (plan[c.id]?.sessions || []).filter((s) => !s.cancelled);
                        return [i + 1, c.name, courseLabel(c), enrolledStudents(students, c.id).length, ss.length ? `${fmtDateVN(ss[0].date)} - ${fmtDateVN(ss[ss.length - 1].date)}` : '', teacherName(c.teacherId)];
                    }),
                ],
            });
        }
        return sheets;
    };

    const exportExcel = async () => {
        const XLSX = await import('xlsx');
        const wb = XLSX.utils.book_new();
        const used = new Set();
        buildSheets().forEach((sh) => {
            // 시트 이름: 31자 제한, 금지문자 제거, 중복 방지
            let name = (sh.name || 'Sheet').replace(/[\\/?*[\]:]/g, ' ').slice(0, 28) || 'Sheet';
            let n = 2;
            while (used.has(name)) name = `${name.slice(0, 26)}_${n++}`;
            used.add(name);
            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sh.rows), name);
        });
        if (wb.SheetNames.length === 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[L.none]]), 'Sheet1');
        const label = { tkb: 'Thoi_khoa_bieu', sdb: 'So_dau_bai', dshv: 'Danh_sach_hoc_vien', sdd: 'So_diem_danh', thss: 'Tong_hop_si_so' }[tab];
        XLSX.writeFile(wb, `${label}_${tab === 'dshv' ? year : month}.xlsx`);
    };

    // ── 기본 설정 탭 ───────────────────────────────────────────────────────────

    const [form, setForm] = useState(settings);
    const [savedMsg, setSavedMsg] = useState(false);
    useEffect(() => { setForm({ ...DEFAULT_DOC_SETTINGS, ...(docSettings || {}) }); }, [docSettings]);

    const renderSetup = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4">{L.centerInfo}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['department', 'centerName', 'place', 'monitorName', 'directorName'].map((k) => (
                        <div key={k}>
                            <label className="label-text block">{L[k]}</label>
                            <input className="input-field" value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex items-center gap-3">
                    <button className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-sm hover:bg-purple-700"
                        onClick={async () => { await onSaveSettings(form); setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2000); }}>
                        {L.save}
                    </button>
                    {savedMsg && <span className="text-sm text-green-600 font-bold">{L.saved}</span>}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-1">{L.classSetup} — {monthLabel}</h3>
                <p className="text-xs text-slate-500 mb-4">{L.classSetupHelp}</p>
                {monthClasses.length === 0 ? <p className="text-sm text-slate-400">{L.noClasses}</p> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs text-slate-500 border-b">
                                    <th className="p-2">{L.cls}</th><th className="p-2">{L.teacher}</th><th className="p-2 w-24">{L.room}</th>
                                    <th className="p-2">{L.course}</th><th className="p-2 w-32">{L.lessonStart}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {monthClasses.map((c) => (
                                    <tr key={c.id} className="border-b border-slate-100">
                                        <td className="p-2 font-bold text-slate-700">{c.name}</td>
                                        <td className="p-2">{teacherName(c.teacherId)}</td>
                                        <td className="p-2">
                                            <input className="input-field !py-1" defaultValue={c.room || ''} key={`room-${c.id}-${c.room || ''}`}
                                                onBlur={(e) => { if (e.target.value !== (c.room || '')) onUpdateClass({ ...c, room: e.target.value }); }} />
                                        </td>
                                        <td className="p-2">
                                            <select className="input-field !py-1" value={c.courseId || ''} onChange={(e) => onUpdateClass({ ...c, courseId: e.target.value })}>
                                                <option value="">{L.noCourse}</option>
                                                {COURSE_LIST.map((co) => <option key={co.id} value={co.id}>{co.name} — {co.book}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-2">
                                            <input type="number" min="1" className="input-field !py-1" key={`ls-${c.id}-${c.lessonStart || ''}`}
                                                defaultValue={c.lessonStart || ''} placeholder={`${L.auto}: ${plan[c.id]?.autoStart || 1}`}
                                                onBlur={(e) => {
                                                    const v = e.target.value ? Number(e.target.value) : null;
                                                    if (v !== (c.lessonStart || null)) onUpdateClass({ ...c, lessonStart: v });
                                                }} />
                                            {c.courseId && COURSES[c.courseId] && (
                                                <div className="text-[10px] text-slate-400 mt-1">/ {COURSES[c.courseId].totalPeriods}</div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );

    // ── 화면 ──────────────────────────────────────────────────────────────────

    const TABS = [
        { id: 'setup', icon: Settings2 }, { id: 'tkb', icon: CalendarDays }, { id: 'sdb', icon: BookOpenCheck },
        { id: 'dshv', icon: Users }, { id: 'sdd', icon: ClipboardCheck }, { id: 'thss', icon: BarChart3 },
    ];
    const needsMonth = ['setup', 'tkb', 'sdb', 'sdd', 'thss'].includes(tab);
    const needsClass = ['sdb', 'sdd'].includes(tab);
    const hasCover = ['tkb', 'sdb', 'sdd'].includes(tab);

    return (
        <div className="space-y-6 hs-ui">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">{L.title}</h2>
                <p className="text-sm text-slate-500 mt-1">{L.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
                {TABS.map(({ id, icon: Icon }) => (
                    <button key={id} onClick={() => setTab(id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${tab === id ? 'bg-purple-600 text-white border-purple-600 shadow' : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300'}`}>
                        <Icon size={16} /> {L.tabs[id]}
                    </button>
                ))}
            </div>

            <div className="flex flex-wrap items-end gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                {needsMonth && (
                    <div>
                        <label className="label-text block">{L.month}</label>
                        <input type="month" className="input-field" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
                    </div>
                )}
                {tab === 'dshv' && (
                    <div>
                        <label className="label-text block">{L.year}</label>
                        <input type="number" className="input-field w-28" value={year} onChange={(e) => setYear(e.target.value)} />
                    </div>
                )}
                {needsClass && (
                    <div>
                        <label className="label-text block">{L.cls}</label>
                        <select className="input-field" value={classSel} onChange={(e) => setClassSel(e.target.value)}>
                            <option value="all">{L.allClasses}</option>
                            {monthClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                )}
                {hasCover && (
                    <label className="flex items-center gap-2 text-sm text-slate-600 pb-3">
                        <input type="checkbox" checked={withCover} onChange={(e) => setWithCover(e.target.checked)} /> {L.cover}
                    </label>
                )}
                {tab !== 'setup' && (
                    <div className="flex gap-2 ml-auto">
                        <button onClick={() => setPrinting(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700">
                            <Printer size={16} /> {L.print}
                        </button>
                        <button onClick={exportExcel} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700">
                            <FileDown size={16} /> {L.excel}
                        </button>
                    </div>
                )}
            </div>

            {tab === 'sdb' && <p className="text-xs text-slate-500 -mt-2">{L.sdbHelp}</p>}
            {tab === 'dshv' && <p className="text-xs text-slate-500 -mt-2">{L.dshvHelp}</p>}

            {tab === 'setup' ? renderSetup() : (
                (tab !== 'dshv' && monthClasses.length === 0)
                    ? <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">{L.noClasses}</div>
                    : <div className="hs-preview">{renderDoc(true)}</div>
            )}

            {printing && createPortal(<div className="print-root">{renderDoc(false)}</div>, document.body)}
        </div>
    );
};

export default Documents;
