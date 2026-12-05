// 운영서류(Hồ sơ chuyên môn) 계산용 순수 함수 모음.
// 반(classes)·학생·출석·수업일지(classLogs) 데이터에서 수업 날짜, 진도, 출석 인원을 만들어 낸다.
import { resolveSchedule } from './timetable';
import { COURSES } from '../data/syllabus';

const DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const VI_DAY_NAMES = { Mon: 'Thứ 2', Tue: 'Thứ 3', Wed: 'Thứ 4', Thu: 'Thứ 5', Fri: 'Thứ 6', Sat: 'Thứ 7', Sun: 'Chủ nhật' };
export const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const pad2 = (n) => String(n).padStart(2, '0');

// 'YYYY-MM-DD' → 'DD/MM/YYYY'
export const fmtDateVN = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '');
// 'YYYY-MM-DD' → 'DD/MM'
export const fmtDayMonth = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '');
// '16:00' → '16h00'
export const fmtTimeVN = (hhmm) => {
    if (!hhmm) return '';
    const [h, m] = hhmm.split(':');
    return `${parseInt(h, 10)}h${m || '00'}`;
};
export const fmtRangeVN = (start, end) => (start ? `${fmtTimeVN(start)}-${fmtTimeVN(end)}` : '');
export const viDayName = (day) => VI_DAY_NAMES[day] || day;

// 생년월일 문자열(YYYY-MM-DD 또는 그 외)을 DD/MM/YYYY 로. 알 수 없는 형식은 그대로 둔다.
export const fmtBirth = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? fmtDateVN(s) : (s || ''));

export const normName = (s) => (s || '').trim().replace(/\s+/g, ' ').toLowerCase();
export const logId = (classId, date) => `${classId}_${date}`;

export const isPresentStatus = (status) => status === 'present' || status === 'late';

// 반 시간표를 "Thứ 3, Thứ 5: 16h00-17h30" 형태로.
export const scheduleTextVN = (cls) => {
    const schedule = resolveSchedule(cls);
    const days = DAY_ORDER.filter((d) => schedule[d]);
    if (days.length === 0) return '';
    const groups = [];
    days.forEach((d) => {
        const range = fmtRangeVN(schedule[d].start, schedule[d].end);
        const g = groups.find((x) => x.range === range);
        if (g) g.days.push(d); else groups.push({ range, days: [d] });
    });
    return groups.map((g) => `${g.days.map(viDayName).join(', ')}: ${g.range}`).join('; ');
};

// 반 문서(yearMonth 기준 한 달)의 수업 날짜 목록.
export const classSessions = (cls) => {
    if (!cls || !/^\d{4}-\d{2}$/.test(cls.yearMonth || '')) return [];
    const schedule = resolveSchedule(cls);
    const [y, m] = cls.yearMonth.split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    const out = [];
    for (let d = 1; d <= last; d++) {
        const wd = new Date(y, m - 1, d).getDay();
        const day = Object.keys(DAY_INDEX).find((k) => DAY_INDEX[k] === wd);
        if (schedule[day]) {
            out.push({ date: `${cls.yearMonth}-${pad2(d)}`, day, start: schedule[day].start, end: schedule[day].end });
        }
    }
    return out;
};

export const courseOf = (cls) => (cls && COURSES[cls.courseId]) || null;

export const courseLessonTitle = (courseId, n) => {
    const c = COURSES[courseId];
    if (!c || !n) return '';
    if (n > c.lessons.length) return 'Ôn tập / Review';
    return c.lessons[n - 1];
};

// 모든 반 문서에 대해 수업별 진도 번호를 계산한다.
// 같은 이름의 반은 월별 문서로 이어지므로, 이전 달에 실제로 진행한 수업 수만큼 다음 달 시작 차시가 밀린다.
// cls.lessonStart 를 직접 넣으면 그 값이 우선이고, 과정(courseId)이 바뀌면 1차시부터 다시 시작한다.
export const buildLessonPlan = (classes, logsById) => {
    const groups = {};
    (classes || []).forEach((c) => {
        const k = normName(c.name);
        (groups[k] = groups[k] || []).push(c);
    });
    const plan = {};
    Object.values(groups).forEach((list) => {
        list.sort((a, b) => (a.yearMonth || '').localeCompare(b.yearMonth || ''));
        let running = 1;
        let prevCourse = null;
        list.forEach((cls) => {
            const explicit = Number(cls.lessonStart);
            if (prevCourse !== null && cls.courseId !== prevCourse) running = 1;
            const start = explicit > 0 ? explicit : running;
            let k = 0;
            const sessions = classSessions(cls).map((s) => {
                const log = logsById[logId(cls.id, s.date)] || {};
                if (log.cancelled) {
                    return { ...s, cancelled: true, lessonNo: null, title: '', comment: log.comment || '', log };
                }
                const lessonNo = start + k;
                k += 1;
                return {
                    ...s,
                    cancelled: false,
                    lessonNo,
                    title: log.lessonTitle || courseLessonTitle(cls.courseId, lessonNo),
                    comment: log.comment || '',
                    log,
                };
            });
            plan[cls.id] = { start, autoStart: running, sessions };
            running = start + k;
            prevCourse = cls.courseId ?? null;
        });
    });
    return plan;
};

export const enrolledStudents = (students, classIds) => {
    const ids = Array.isArray(classIds) ? classIds : [classIds];
    return (students || [])
        .filter((s) => (s.classIds || []).some((id) => ids.includes(id)))
        .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
};

export const attendanceIndex = (attendance) => {
    const map = {};
    (attendance || []).forEach((a) => {
        const key = `${a.studentId}_${a.date}`;
        // 같은 날 등원(present)과 하원(out) 기록이 같이 있으면 출석 쪽을 남긴다.
        if (!map[key] || isPresentStatus(a.status)) map[key] = a.status;
    });
    return map;
};

// 월요일 시작 주 단위로 묶는다.
export const groupByWeek = (sessions) => {
    const weeks = [];
    sessions.forEach((s) => {
        const d = new Date(`${s.date}T00:00:00`);
        const offset = (d.getDay() + 6) % 7;
        const monday = new Date(d);
        monday.setDate(d.getDate() - offset);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        const iso = (x) => `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
        const key = iso(monday);
        let w = weeks.find((x) => x.key === key);
        if (!w) {
            w = { key, from: iso(monday), to: iso(sunday), sessions: [] };
            weeks.push(w);
        }
        w.sessions.push(s);
    });
    return weeks;
};

export const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};
