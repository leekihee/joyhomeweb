// 주간 시간표(요일 × 시간) 렌더링을 위한 공용 헬퍼.
// 관리자(Classes) 와 공개 사이트가 동일한 좌표 규칙을 쓰도록 한곳에 모은다.

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const getMinutes = (time) => {
    if (!time) return 0;
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
};

// 수업 객체를 { 요일: { start, end } } 형태로 정규화한다.
// 신형(schedule) 이 있으면 그대로, 없으면 구형(days + startTime/endTime) 을 변환.
export const resolveSchedule = (item) => {
    if (!item) return {};
    if (item.schedule && Object.keys(item.schedule).length > 0) return item.schedule;
    if (Array.isArray(item.days) && item.days.length > 0) {
        return item.days.reduce((acc, day) => {
            acc[day] = { start: item.startTime, end: item.endTime };
            return acc;
        }, {});
    }
    return {};
};

// 주어진 수업 목록에서 실제 사용되는 시간대를 계산해 그리드 높이를 자동으로 맞춘다.
// 데이터가 없으면 fallback 범위를 그대로 돌려준다.
export const computeHourRange = (items, fallback = [8, 22]) => {
    let min = 24 * 60;
    let max = 0;
    (items || []).forEach((item) => {
        const schedule = resolveSchedule(item);
        Object.values(schedule).forEach(({ start, end }) => {
            min = Math.min(min, getMinutes(start));
            max = Math.max(max, getMinutes(end));
        });
    });
    if (max === 0) return fallback;
    const startHour = Math.max(0, Math.floor(min / 60));
    const endHour = Math.min(24, Math.ceil(max / 60));
    return [startHour, endHour];
};

// 'HH:MM' → 'H:MM AM/PM'
export const formatTime12 = (timeStr) => {
    if (!timeStr) return '';
    let [h, m] = timeStr.split(':');
    h = parseInt(h, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
};
